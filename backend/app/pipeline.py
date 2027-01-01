"""End-to-end processing pipeline for uploaded contracts."""
from datetime import date
from pathlib import Path
from sqlalchemy.orm import Session

from .models import (
    Alert,
    AuditLog,
    Clause,
    ContractFamily,
    Document,
    KeyFact,
    Obligation,
    ReviewFlag,
)
from .services.alerts import build_alerts_for_obligation
from .services.extract import extract_contract_data
from .services.parse import parse_document


def _guess_counterparty(facts: list[dict], fallback: str = "Unknown Counterparty") -> str:
    for f in facts:
        if f.get("field") == "parties" and f.get("value"):
            val = str(f["value"])
            if " and " in val:
                part = val.split(" and ", 1)[1].split("(", 1)[0].strip().rstrip(",.")
                if len(part) >= 3:
                    return part[:120]
    return fallback


def process_document(db: Session, doc: Document, today: date | None = None) -> Document:
    today = today or date.today()
    file_path = Path(doc.file_path)

    try:
        doc.status = "parsing"
        doc.processing_step = "Reading document and splitting into clauses"
        db.commit()

        parsed = parse_document(file_path)
        doc.raw_text = parsed.raw_text
        doc.page_count = parsed.page_count
        db.commit()

        # Clear any previous extraction records on retry
        db.query(ReviewFlag).filter(ReviewFlag.document_id == doc.id).delete()
        db.query(Obligation).filter(Obligation.document_id == doc.id).delete()
        db.query(KeyFact).filter(KeyFact.document_id == doc.id).delete()
        db.query(Clause).filter(Clause.document_id == doc.id).delete()
        db.commit()

        clause_records: dict[str, Clause] = {}
        for pc in parsed.clauses:
            c = Clause(
                document_id=doc.id,
                number=pc.number,
                heading=pc.heading,
                text=pc.text,
                page=pc.page,
                position=pc.position,
            )
            db.add(c)
            db.flush()
            clause_records[pc.number] = c

        if parsed.low_text_warning:
            db.add(ReviewFlag(
                document_id=doc.id,
                clause_id=None,
                category="missing",
                severity="high",
                reason="Very little text extracted. If this is a scanned PDF, enable OCR or upload a text-based PDF/DOCX.",
            ))

        doc.status = "extracting"
        doc.processing_step = "Extracting key facts, obligations, and review flags"
        db.commit()

        extracted = extract_contract_data(parsed.clauses, parsed.raw_text)
        doc.extraction_mode = extracted["extraction_mode"]

        doc.status = "verifying"
        doc.processing_step = "Verifying source quotes and calculating dates"
        db.commit()

        # Save facts
        for f in extracted["facts"]:
            c_rec = clause_records.get(f.get("clause") or "")
            db.add(KeyFact(
                document_id=doc.id,
                clause_id=c_rec.id if c_rec else None,
                field=f["field"],
                value=f.get("value"),
                source_quote=f.get("source_quote"),
                verified=bool(f.get("verified")),
                confirmed=False,
                extraction_source=f.get("extraction_source", doc.extraction_mode),
            ))

        # Update family counterparty if still default
        family = db.query(ContractFamily).filter(ContractFamily.id == doc.family_id).first()
        if family and family.counterparty in ("Unknown", "Unknown Counterparty", ""):
            family.counterparty = _guess_counterparty(extracted["facts"], family.counterparty)

        # Save obligations + alerts (only for verified obligations!)
        for ob in extracted["obligations"]:
            c_rec = clause_records.get(ob.get("clause") or "")
            ob_row = Obligation(
                document_id=doc.id,
                clause_id=c_rec.id if c_rec else None,
                party=ob["party"],
                team=ob["team"],
                owner=None,
                action=ob["action"],
                due_rule_json=ob.get("due_rule_json"),
                due_date=ob.get("due_date"),
                last_safe_date=ob.get("last_safe_date"),
                consequence=ob.get("consequence"),
                source_quote=ob.get("source_quote"),
                verified=bool(ob.get("verified")),
                status="open",
                amount_inr=ob.get("amount_inr"),
            )
            db.add(ob_row)
            db.flush()

            # Unverified items are left out of alerts until confirmed
            if ob_row.verified and ob_row.due_date is not None:
                for a in build_alerts_for_obligation(ob_row.due_date, ob_row.action, today):
                    db.add(Alert(
                        obligation_id=ob_row.id,
                        send_on=a["send_on"],
                        days_before=a["days_before"],
                        message=a["message"],
                        acknowledged=False,
                    ))

        # Save review flags
        for fl in extracted["flags"]:
            c_rec = clause_records.get(fl.get("clause") or "")
            db.add(ReviewFlag(
                document_id=doc.id,
                clause_id=c_rec.id if c_rec else None,
                category=fl.get("category", "review"),
                severity=fl.get("severity", "medium"),
                reason=fl.get("reason", "Requires human review"),
                resolved=False,
            ))

        db.add(AuditLog(
            actor="system",
            action="document_processed",
            target=f"document:{doc.id}",
            details=f"mode={doc.extraction_mode}, clauses={len(parsed.clauses)}, facts={len(extracted['facts'])}, obligations={len(extracted['obligations'])}, flags={len(extracted['flags'])}",
        ))

        doc.status = "done"
        doc.processing_step = "Complete"
        doc.error_message = None
        db.commit()
        db.refresh(doc)
        return doc

    except Exception as exc:
        db.rollback()
        doc.status = "error"
        doc.processing_step = "Failed"
        doc.error_message = str(exc)
        db.commit()
        db.refresh(doc)
        return doc
