from datetime import date
import json
import os
from pathlib import Path
import shutil
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import (
    AuditLog,
    Clause,
    ContractFamily,
    Document,
    KeyFact,
    Obligation,
    ReviewFlag,
)
from ..pipeline import process_document
from ..schemas import (
    ClauseOut,
    DocumentDetailOut,
    DocumentSummaryOut,
    KeyFactOut,
    KeyFactPatch,
    ObligationOut,
    ReviewFlagOut,
    ReviewFlagPatch,
    StatusOut,
)
from ..services.alerts import compute_urgency
from ..services.dates import format_inr, parse_inr_amount

router = APIRouter(tags=["contracts"])

BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
STORAGE_DIR = Path(os.getenv("STORAGE_DIR", str(BACKEND_DIR / "storage")))
SAMPLES_DIR = BACKEND_DIR.parent / "samples"
ALLOWED_EXTS = {".pdf", ".docx", ".doc", ".txt"}


def _serialize_fact(f: KeyFact) -> KeyFactOut:
    return KeyFactOut(
        id=f.id,
        document_id=f.document_id,
        clause_id=f.clause_id,
        clause_number=f.clause.number if f.clause else None,
        clause_page=f.clause.page if f.clause else None,
        field=f.field,
        value=f.value,
        source_quote=f.source_quote,
        verified=f.verified,
        confirmed=f.confirmed,
        extraction_source=f.extraction_source,
    )


def _serialize_obligation(ob: Obligation, doc_title: str | None = None, today: date | None = None) -> ObligationOut:
    today = today or date.today()
    rule = None
    if ob.due_rule_json:
        try:
            rule = json.loads(ob.due_rule_json)
        except Exception:
            rule = None
    return ObligationOut(
        id=ob.id,
        document_id=ob.document_id,
        document_title=doc_title,
        clause_id=ob.clause_id,
        clause_number=ob.clause.number if ob.clause else None,
        clause_page=ob.clause.page if ob.clause else None,
        party=ob.party,
        team=ob.team,
        owner=ob.owner,
        action=ob.action,
        due_rule=rule,
        due_date=ob.due_date,
        last_safe_date=ob.last_safe_date,
        consequence=ob.consequence,
        source_quote=ob.source_quote,
        verified=ob.verified,
        status=ob.status,
        snoozed_until=ob.snoozed_until,
        amount_inr=ob.amount_inr,
        urgency=compute_urgency(ob.due_date, ob.status, ob.snoozed_until, today),
    )


def _serialize_flag(fl: ReviewFlag) -> ReviewFlagOut:
    return ReviewFlagOut(
        id=fl.id,
        document_id=fl.document_id,
        clause_id=fl.clause_id,
        clause_number=fl.clause.number if fl.clause else None,
        clause_page=fl.clause.page if fl.clause else None,
        category=fl.category,
        severity=fl.severity,
        reason=fl.reason,
        resolved=fl.resolved,
    )


def _summarize_doc(db: Session, doc: Document) -> DocumentSummaryOut:
    family = doc.family
    open_deadlines = [
        ob.due_date
        for ob in db.query(Obligation)
        .filter(Obligation.document_id == doc.id, Obligation.status != "done", Obligation.due_date.isnot(None))
        .all()
    ]
    next_deadline = min(open_deadlines) if open_deadlines else None
    flag_count = db.query(ReviewFlag).filter(ReviewFlag.document_id == doc.id, ReviewFlag.resolved == False).count()  # noqa: E712
    unverified_count = db.query(KeyFact).filter(KeyFact.document_id == doc.id, KeyFact.value.isnot(None), KeyFact.verified == False).count()  # noqa: E712
    return DocumentSummaryOut(
        id=doc.id,
        family_id=doc.family_id,
        family_name=family.name if family else "Contracts",
        counterparty=family.counterparty if family else "Unknown",
        filename=doc.filename,
        title=doc.title,
        doc_type=doc.doc_type,
        version=doc.version,
        page_count=doc.page_count,
        status=doc.status,
        processing_step=doc.processing_step,
        extraction_mode=doc.extraction_mode,
        error_message=doc.error_message,
        next_deadline=next_deadline,
        flag_count=flag_count,
        unverified_count=unverified_count,
        created_at=doc.created_at,
    )


@router.post("/contracts", response_model=DocumentDetailOut)
async def upload_contract(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    doc_type: str = Form("agreement"),
    family_id: Optional[int] = Form(None),
    family_name: Optional[str] = Form(None),
    counterparty: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename.")
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type '{ext}'. Allowed: PDF, DOCX, TXT.")

    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}{ext}"
    dest = STORAGE_DIR / safe_name

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 25 MB limit.")
    dest.write_bytes(content)

    # Resolve or create contract family
    if family_id:
        family = db.query(ContractFamily).filter(ContractFamily.id == family_id).first()
        if not family:
            raise HTTPException(status_code=404, detail="Contract family not found.")
        version = db.query(Document).filter(Document.family_id == family.id).count() + 1
    else:
        clean_title = (title or Path(file.filename).stem).replace("_", " ").replace("-", " ").strip()
        family = ContractFamily(
            name=family_name or clean_title,
            counterparty=counterparty or "Unknown",
        )
        db.add(family)
        db.flush()
        version = 1

    doc = Document(
        family_id=family.id,
        filename=file.filename,
        title=title or Path(file.filename).stem.replace("_", " ").strip(),
        doc_type=doc_type,
        version=version,
        file_path=str(dest),
        status="uploaded",
        processing_step="Uploaded",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    process_document(db, doc)
    return get_contract_detail(doc.id, db)


@router.post("/contracts/load-samples", response_model=list[DocumentSummaryOut])
def load_sample_contracts(db: Session = Depends(get_db)):
    """Process the real sample PDF/DOCX contracts through the genuine pipeline."""
    samples = [
        ("northstar_msa_2026.pdf", "Northstar Master Services Agreement (2026)", "agreement", 1),
        ("northstar_amendment_1.pdf", "Amendment No. 1 to Northstar MSA", "amendment", 2),
        ("northstar_sow_2_conflict.docx", "SOW #2 — Analytics Migration", "sow", 3),
    ]
    missing = [s[0] for s in samples if not (SAMPLES_DIR / s[0]).exists()]
    if missing:
        raise HTTPException(status_code=404, detail=f"Sample files missing: {', '.join(missing)}. Run samples/generate_samples.py first.")

    # Reuse existing sample family if already loaded
    existing = db.query(ContractFamily).filter(ContractFamily.name == "Northstar Cloud Services").first()
    if existing and existing.documents:
        return [_summarize_doc(db, d) for d in existing.documents]

    family = existing or ContractFamily(name="Northstar Cloud Services", counterparty="Northstar Cloud Services Pvt. Ltd.")
    if not existing:
        db.add(family)
        db.flush()

    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    created: list[Document] = []
    for fname, title, dtype, version in samples:
        src = SAMPLES_DIR / fname
        dest = STORAGE_DIR / f"sample_{uuid.uuid4().hex}_{fname}"
        shutil.copyfile(src, dest)
        doc = Document(
            family_id=family.id,
            filename=fname,
            title=title,
            doc_type=dtype,
            version=version,
            file_path=str(dest),
            status="uploaded",
            processing_step="Uploaded",
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)
        process_document(db, doc)
        created.append(doc)

    return [_summarize_doc(db, d) for d in created]


@router.get("/contracts", response_model=list[DocumentSummaryOut])
def list_contracts(
    search: Optional[str] = Query(None),
    doc_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Document).order_by(Document.created_at.desc())
    if doc_type:
        q = q.filter(Document.doc_type == doc_type)
    docs = q.all()
    summaries = [_summarize_doc(db, d) for d in docs]
    if search:
        s = search.lower().strip()
        summaries = [
            d for d in summaries
            if s in d.title.lower() or s in d.counterparty.lower() or s in d.family_name.lower() or s in d.filename.lower()
        ]
    return summaries


@router.get("/contracts/{doc_id}", response_model=DocumentDetailOut)
def get_contract_detail(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    summary = _summarize_doc(db, doc)
    clauses = db.query(Clause).filter(Clause.document_id == doc.id).order_by(Clause.position.asc()).all()
    facts = db.query(KeyFact).filter(KeyFact.document_id == doc.id).all()
    obligations = db.query(Obligation).filter(Obligation.document_id == doc.id).all()
    flags = db.query(ReviewFlag).filter(ReviewFlag.document_id == doc.id).all()
    fam_docs = (
        db.query(Document)
        .filter(Document.family_id == doc.family_id)
        .order_by(Document.version.asc())
        .all()
    )
    return DocumentDetailOut(
        **summary.model_dump(),
        raw_text=doc.raw_text,
        clauses=[ClauseOut.model_validate(c) for c in clauses],
        facts=[_serialize_fact(f) for f in facts],
        obligations=[_serialize_obligation(ob, doc.title) for ob in obligations],
        flags=[_serialize_flag(fl) for fl in flags],
        family_documents=[
            {"id": d.id, "title": d.title, "doc_type": d.doc_type, "version": d.version, "filename": d.filename}
            for d in fam_docs
        ],
    )


@router.get("/contracts/{doc_id}/status", response_model=StatusOut)
def get_contract_status(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    return StatusOut(
        id=doc.id,
        status=doc.status,
        processing_step=doc.processing_step,
        extraction_mode=doc.extraction_mode,
        error_message=doc.error_message,
    )


@router.get("/contracts/{doc_id}/file")
def get_contract_file(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    path = Path(doc.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Original file not found on disk.")
    return FileResponse(path, filename=doc.filename)


@router.patch("/facts/{fact_id}", response_model=KeyFactOut)
def patch_fact(fact_id: int, body: KeyFactPatch, db: Session = Depends(get_db)):
    fact = db.query(KeyFact).filter(KeyFact.id == fact_id).first()
    if not fact:
        raise HTTPException(status_code=404, detail="Fact not found.")
    if body.value is not None:
        fact.value = body.value
        fact.extraction_source = "manual"
    if body.confirmed is not None:
        fact.confirmed = body.confirmed
    db.add(AuditLog(
        actor=body.actor or "user",
        action="fact_updated",
        target=f"fact:{fact.id}",
        details=f"field={fact.field}, confirmed={fact.confirmed}",
    ))
    db.commit()
    db.refresh(fact)
    return _serialize_fact(fact)


@router.patch("/flags/{flag_id}", response_model=ReviewFlagOut)
def patch_flag(flag_id: int, body: ReviewFlagPatch, db: Session = Depends(get_db)):
    fl = db.query(ReviewFlag).filter(ReviewFlag.id == flag_id).first()
    if not fl:
        raise HTTPException(status_code=404, detail="Review flag not found.")
    fl.resolved = body.resolved
    db.add(AuditLog(
        actor=body.actor or "user",
        action="flag_updated",
        target=f"flag:{fl.id}",
        details=f"resolved={fl.resolved}",
    ))
    db.commit()
    db.refresh(fl)
    return _serialize_flag(fl)


@router.get("/handover/{doc_id}")
def get_handover_card(
    doc_id: int,
    team: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    family = doc.family
    fam_docs = db.query(Document).filter(Document.family_id == doc.family_id).all()
    doc_titles = {d.id: d.title for d in fam_docs}
    doc_ids = list(doc_titles.keys())

    obs_q = db.query(Obligation).filter(Obligation.document_id.in_(doc_ids))
    if team and team.lower() != "all":
        obs_q = obs_q.filter(Obligation.team.ilike(team))
    obs = obs_q.all()

    we_owe = [_serialize_obligation(o, doc_titles.get(o.document_id)) for o in obs if o.party == "us"]
    they_owe = [_serialize_obligation(o, doc_titles.get(o.document_id)) for o in obs if o.party == "them"]

    # Collect key dates and money facts
    facts = db.query(KeyFact).filter(KeyFact.document_id == doc.id).all()
    key_dates = [
        {"field": f.field, "value": f.value, "verified": f.verified}
        for f in facts
        if f.field in ("effective_date", "expiration_date", "renewal_terms") and f.value
    ]
    for o in obs:
        if o.due_date:
            key_dates.append({
                "field": o.action[:80],
                "value": o.due_date.isoformat(),
                "verified": o.verified,
            })

    money_items = []
    for f in facts:
        if f.field == "payment_terms" and f.value:
            amt = parse_inr_amount(f.value)
            money_items.append({
                "label": "Payment terms",
                "summary": f.value,
                "amount_formatted": format_inr(amt) if amt else None,
            })
    for o in obs:
        if o.amount_inr:
            money_items.append({
                "label": o.action[:60],
                "summary": o.consequence or "Contractual amount",
                "amount_formatted": format_inr(o.amount_inr),
            })

    teams = sorted({o.team for o in db.query(Obligation).filter(Obligation.document_id.in_(doc_ids)).all()})
    flags_open = db.query(ReviewFlag).filter(ReviewFlag.document_id.in_(doc_ids), ReviewFlag.resolved == False).count()  # noqa: E712

    return {
        "document_id": doc.id,
        "title": doc.title,
        "family_name": family.name if family else doc.title,
        "counterparty": family.counterparty if family else "Unknown",
        "selected_team": team or "All",
        "available_teams": teams,
        "we_owe": we_owe,
        "they_owe": they_owe,
        "money": money_items,
        "key_dates": key_dates,
        "open_flag_count": flags_open,
    }
