from datetime import date
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Clause, Document
from ..schemas import AskOut, AskRequest, CompareRequest
from ..services.dates import early_termination_cost, format_inr, parse_inr_amount
from ..services.diff import compare_documents
from ..services.qa import answer_question

router = APIRouter(tags=["compare-ask"])


def _doc_to_diff_dict(db: Session, doc: Document) -> dict:
    clauses = db.query(Clause).filter(Clause.document_id == doc.id).order_by(Clause.position.asc()).all()
    return {
        "id": doc.id,
        "title": doc.title,
        "doc_type": doc.doc_type,
        "version": doc.version,
        "clauses": [{"number": c.number, "heading": c.heading, "text": c.text} for c in clauses],
    }


@router.post("/contracts/{doc_id}/compare")
def compare_contract(doc_id: int, body: CompareRequest, db: Session = Depends(get_db)):
    base_id = body.base_document_id or doc_id
    base_doc = db.query(Document).filter(Document.id == base_id).first()
    target_doc = db.query(Document).filter(Document.id == body.target_document_id).first()
    if not base_doc or not target_doc:
        raise HTTPException(status_code=404, detail="One or both documents not found.")
    return compare_documents(_doc_to_diff_dict(db, base_doc), _doc_to_diff_dict(db, target_doc))


@router.post("/contracts/{doc_id}/ask", response_model=AskOut)
def ask_contract(doc_id: int, body: AskRequest, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    # Search across the entire contract family!
    fam_docs = db.query(Document).filter(Document.family_id == doc.family_id).order_by(Document.version.asc()).all()
    clauses_payload = []
    for d in fam_docs:
        cls = db.query(Clause).filter(Clause.document_id == d.id).order_by(Clause.position.asc()).all()
        for c in cls:
            clauses_payload.append({
                "document_id": d.id,
                "document_title": d.title,
                "id": c.id,
                "number": c.number,
                "heading": c.heading,
                "page": c.page,
                "text": c.text,
            })
    result = answer_question(body.question, clauses_payload)
    return AskOut(**result)


class WhatIfRequest(BaseModel):
    termination_date: date


@router.post("/contracts/{doc_id}/what-if")
def what_if_terminate(doc_id: int, body: WhatIfRequest, db: Session = Depends(get_db)):
    """Deterministic Python what-if calculator: estimate cost if terminating on a given date."""
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Contract not found.")
    fam_docs = db.query(Document).filter(Document.family_id == doc.family_id).order_by(Document.version.asc()).all()
    monthly_fee = None
    penalty_months = None
    fee_source = None
    term_source = None
    for d in fam_docs:
        for c in db.query(Clause).filter(Clause.document_id == d.id).all():
            tl = c.text.lower()
            if "monthly platform fee" in tl:
                amt = parse_inr_amount(c.text)
                if amt:
                    monthly_fee = amt
                    fee_source = f"{d.title} Clause {c.number}"
            if "for convenience" in tl:
                mm = re.search(r"(\d+)\s+months?\s+of\s+the\s+prevailing", c.text, re.IGNORECASE)
                if mm:
                    penalty_months = int(mm.group(1))
                    term_source = f"{d.title} Clause {c.number}"

    if monthly_fee is None or penalty_months is None:
        return {
            "termination_date": body.termination_date.isoformat(),
            "computable": False,
            "message": "Could not find both monthly fee and early termination multiplier in this contract family.",
        }

    penalty = early_termination_cost(monthly_fee, penalty_months)
    return {
        "termination_date": body.termination_date.isoformat(),
        "computable": True,
        "monthly_fee_inr": monthly_fee,
        "monthly_fee_formatted": format_inr(monthly_fee),
        "penalty_months": penalty_months,
        "early_termination_fee_inr": penalty,
        "early_termination_fee_formatted": format_inr(penalty),
        "sources": [fee_source, term_source],
        "note": "Calculated deterministically in Python from prevailing fee × penalty multiplier.",
    }
