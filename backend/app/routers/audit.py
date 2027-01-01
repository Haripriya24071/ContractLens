import csv
from datetime import datetime
import io
import json
from typing import Optional

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AuditLog, User
from ..services.auth import require_roles

router = APIRouter(prefix="/audit", tags=["audit"])


class AuditLogOut(BaseModel):
    id: int
    actor: str
    action: str
    target: str
    details: Optional[str] = None
    created_at: datetime


@router.get("", response_model=list[AuditLogOut])
def list_audit_logs(
    action: Optional[str] = Query(None),
    actor: Optional[str] = Query(None),
    limit: int = Query(200, ge=1, le=2000),
    _user: User = Depends(require_roles("admin", "editor")),
    db: Session = Depends(get_db),
):
    q = db.query(AuditLog).order_by(AuditLog.created_at.desc())
    if action:
        q = q.filter(AuditLog.action.ilike(f"%{action}%"))
    if actor:
        q = q.filter(AuditLog.actor.ilike(f"%{actor}%"))
    rows = q.limit(limit).all()
    return [
        AuditLogOut(
            id=r.id,
            actor=r.actor,
            action=r.action,
            target=r.target,
            details=r.details,
            created_at=r.created_at,
        )
        for r in rows
    ]


@router.get("/export")
def export_audit_logs(
    format: str = Query("csv", pattern="^(csv|json)$"),
    user: User = Depends(require_roles("admin", "editor")),
    db: Session = Depends(get_db),
):
    rows = db.query(AuditLog).order_by(AuditLog.created_at.desc()).all()
    db.add(AuditLog(
        actor=user.email,
        action="audit_exported",
        target="audit_log",
        details=f"format={format}, count={len(rows)}",
    ))
    db.commit()

    if format == "json":
        payload = [
            {
                "id": r.id,
                "actor": r.actor,
                "action": r.action,
                "target": r.target,
                "details": r.details,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]
        return Response(
            content=json.dumps(payload, indent=2),
            media_type="application/json",
            headers={"Content-Disposition": 'attachment; filename="contractlens_audit_log.json"'},
        )

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["id", "created_at", "actor", "action", "target", "details"])
    for r in rows:
        writer.writerow([
            r.id,
            r.created_at.isoformat() if r.created_at else "",
            r.actor,
            r.action,
            r.target,
            r.details or "",
        ])
    return Response(
        content=buf.getvalue(),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="contractlens_audit_log.csv"'},
    )
