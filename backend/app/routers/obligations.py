from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Alert, AuditLog, ContractFamily, Document, Obligation
from ..schemas import AlertOut, AlertPatch, DraftOut, DraftRequest, ObligationOut, ObligationPatch
from ..services.drafts import generate_draft
from ..services.email import is_smtp_configured, send_alerts_digest
from .contracts import _serialize_obligation

router = APIRouter(tags=["obligations"])


@router.get("/obligations", response_model=list[ObligationOut])
def list_obligations(
    team: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    party: Optional[str] = Query(None),
    document_id: Optional[int] = Query(None),
    due_before: Optional[date] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Obligation)
    if team:
        q = q.filter(Obligation.team.ilike(team))
    if status:
        q = q.filter(Obligation.status == status)
    if party:
        q = q.filter(Obligation.party == party)
    if document_id:
        q = q.filter(Obligation.document_id == document_id)
    if due_before:
        q = q.filter(Obligation.due_date <= due_before)

    obs = q.all()
    docs = {d.id: d.title for d in db.query(Document).all()}
    result = [_serialize_obligation(ob, docs.get(ob.document_id)) for ob in obs]
    result.sort(key=lambda o: (o.due_date is None, o.due_date or date.max))
    return result


@router.patch("/obligations/{ob_id}", response_model=ObligationOut)
def patch_obligation(ob_id: int, body: ObligationPatch, db: Session = Depends(get_db)):
    ob = db.query(Obligation).filter(Obligation.id == ob_id).first()
    if not ob:
        raise HTTPException(status_code=404, detail="Obligation not found.")

    if body.snoozed_until is not None:
        # Rule: Snoozing can't pass the deadline!
        if ob.due_date and body.snoozed_until > ob.due_date:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot snooze past the deadline ({ob.due_date.isoformat()}).",
            )
        ob.snoozed_until = body.snoozed_until
        ob.status = "snoozed"

    if body.owner is not None:
        ob.owner = body.owner
    if body.team is not None:
        ob.team = body.team
    if body.status is not None:
        if body.status not in ("open", "done", "snoozed"):
            raise HTTPException(status_code=400, detail="Invalid status.")
        ob.status = body.status
        if body.status == "open":
            ob.snoozed_until = None

    db.add(AuditLog(
        actor=body.actor or "user",
        action="obligation_updated",
        target=f"obligation:{ob.id}",
        details=f"status={ob.status}, owner={ob.owner}, snoozed_until={ob.snoozed_until}",
    ))
    db.commit()
    db.refresh(ob)
    doc = db.query(Document).filter(Document.id == ob.document_id).first()
    return _serialize_obligation(ob, doc.title if doc else None)


@router.get("/inbox")
def get_inbox(db: Session = Depends(get_db)):
    """What do I do this week? Overdue first, then due in 7 days, then upcoming notice dates."""
    today = date.today()
    week_out = today + timedelta(days=7)
    docs = {d.id: d.title for d in db.query(Document).all()}
    obs = db.query(Obligation).all()
    items = [_serialize_obligation(o, docs.get(o.document_id), today) for o in obs]

    overdue = sorted([o for o in items if o.urgency == "overdue"], key=lambda o: o.due_date or date.max)
    due_this_week = sorted([o for o in items if o.urgency == "due_soon"], key=lambda o: o.due_date or date.max)
    upcoming = sorted(
        [o for o in items if o.urgency == "upcoming" and o.due_date and o.due_date > week_out],
        key=lambda o: o.due_date or date.max,
    )
    unscheduled = [o for o in items if o.urgency == "unscheduled"]
    snoozed = [o for o in items if o.urgency == "snoozed"]
    done = [o for o in items if o.urgency == "done"]

    return {
        "today": today.isoformat(),
        "overdue": overdue,
        "due_this_week": due_this_week,
        "upcoming": upcoming,
        "unscheduled": unscheduled,
        "snoozed": snoozed,
        "done": done,
    }


@router.post("/obligations/{ob_id}/draft", response_model=DraftOut)
def draft_notice(ob_id: int, body: DraftRequest, db: Session = Depends(get_db)):
    ob = db.query(Obligation).filter(Obligation.id == ob_id).first()
    if not ob:
        raise HTTPException(status_code=404, detail="Obligation not found.")
    doc = db.query(Document).filter(Document.id == ob.document_id).first()
    family = db.query(ContractFamily).filter(ContractFamily.id == doc.family_id).first() if doc else None

    result = generate_draft(
        notice_type=body.notice_type,
        contract_title=doc.title if doc else "Contract",
        counterparty=family.counterparty if family else "[Counterparty]",
        action=ob.action,
        clause_number=ob.clause.number if ob.clause else None,
        source_quote=ob.source_quote,
        due_date_val=ob.due_date,
        recipient_name=body.recipient_name,
        sender_name=body.sender_name,
        extra_notes=body.extra_notes,
    )
    db.add(AuditLog(
        actor="user",
        action="draft_generated",
        target=f"obligation:{ob.id}",
        details=f"notice_type={body.notice_type}, mode={result['generation_mode']}",
    ))
    db.commit()
    return DraftOut(
        obligation_id=ob.id,
        notice_type=body.notice_type,
        subject=result["subject"],
        body=result["body"],
        clause_number=ob.clause.number if ob.clause else None,
        source_quote=ob.source_quote,
        generation_mode=result["generation_mode"],
    )


@router.get("/alerts", response_model=list[AlertOut])
def list_alerts(db: Session = Depends(get_db)):
    today = date.today()
    alerts = db.query(Alert).order_by(Alert.send_on.asc()).all()
    docs = {d.id: d.title for d in db.query(Document).all()}
    out: list[AlertOut] = []
    for a in alerts:
        ob = a.obligation
        if not ob:
            continue
        out.append(AlertOut(
            id=a.id,
            obligation_id=ob.id,
            document_id=ob.document_id,
            document_title=docs.get(ob.document_id, "Contract"),
            action=ob.action,
            team=ob.team,
            due_date=ob.due_date,
            send_on=a.send_on,
            days_before=a.days_before,
            message=a.message,
            acknowledged=a.acknowledged,
            is_due_now=a.send_on <= today and not a.acknowledged,
        ))
    return out


@router.patch("/alerts/{alert_id}", response_model=AlertOut)
def patch_alert(alert_id: int, body: AlertPatch, db: Session = Depends(get_db)):
    a = db.query(Alert).filter(Alert.id == alert_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Alert not found.")
    a.acknowledged = body.acknowledged
    db.commit()
    db.refresh(a)
    ob = a.obligation
    doc = db.query(Document).filter(Document.id == ob.document_id).first() if ob else None
    today = date.today()
    return AlertOut(
        id=a.id,
        obligation_id=ob.id,
        document_id=ob.document_id,
        document_title=doc.title if doc else "Contract",
        action=ob.action,
        team=ob.team,
        due_date=ob.due_date,
        send_on=a.send_on,
        days_before=a.days_before,
        message=a.message,
        acknowledged=a.acknowledged,
        is_due_now=a.send_on <= today and not a.acknowledged,
    )


class SendAlertsEmailRequest(BaseModel):
    to_email: Optional[str] = None


@router.post("/alerts/send-email")
def send_alerts_email(body: SendAlertsEmailRequest, db: Session = Depends(get_db)):
    if not is_smtp_configured():
        raise HTTPException(
            status_code=400,
            detail="SMTP is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASSWORD to backend/.env.",
        )
    import os
    recipient = (body.to_email or os.getenv("SMTP_USER", "")).strip()
    if not recipient or "@" not in recipient:
        raise HTTPException(status_code=400, detail="Valid recipient email required.")

    docs = {d.id: d.title for d in db.query(Document).all()}
    pending = db.query(Alert).filter(Alert.acknowledged == False).order_by(Alert.send_on.asc()).all()  # noqa: E712
    payload = []
    for a in pending:
        ob = a.obligation
        if not ob:
            continue
        payload.append({
            "team": ob.team,
            "due_date": ob.due_date.isoformat() if ob.due_date else None,
            "message": a.message,
            "document_title": docs.get(ob.document_id, "Contract"),
        })
    try:
        res = send_alerts_digest(recipient, payload)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to send email: {exc}")

    db.add(AuditLog(
        actor="user",
        action="alerts_email_sent",
        target=recipient,
        details=f"count={len(payload)}",
    ))
    db.commit()
    return res
