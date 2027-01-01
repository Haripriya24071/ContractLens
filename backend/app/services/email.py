"""SMTP email alert sender using Python stdlib smtplib (zero extra deps)."""
from email.message import EmailMessage
import os
import smtplib
from typing import Optional


def is_smtp_configured() -> bool:
    return bool(
        os.getenv("SMTP_HOST", "").strip()
        and os.getenv("SMTP_USER", "").strip()
        and os.getenv("SMTP_PASSWORD", "").strip()
    )


def send_email(to_email: str, subject: str, body: str) -> dict:
    """Send a plain-text email via configured SMTP server (e.g. Gmail TLS on 587)."""
    host = os.getenv("SMTP_HOST", "").strip()
    port = int(os.getenv("SMTP_PORT", "587").strip() or "587")
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip().replace(" ", "")
    sender = os.getenv("SMTP_FROM", "").strip() or user

    if not (host and user and password):
        raise RuntimeError("SMTP is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASSWORD in backend/.env.")

    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    with smtplib.SMTP(host, port, timeout=20) as server:
        server.starttls()
        server.login(user, password)
        server.send_message(msg)

    return {"sent": True, "to": to_email, "subject": subject, "from": sender}


def send_alerts_digest(to_email: str, alerts: list[dict]) -> dict:
    """Send a concise digest email summarizing due/upcoming contract alerts."""
    if not alerts:
        return {"sent": False, "reason": "No unacknowledged alerts to send."}

    lines = [
        "ContractLens — Contract Deadline Alerts",
        "=" * 44,
        "",
    ]
    for a in alerts:
        due = a.get("due_date") or "TBD"
        lines.append(f"- [{a.get('team', 'Team')}] Due {due}: {a.get('message', '')}")
        if a.get("document_title"):
            lines.append(f"  Contract: {a['document_title']}")
        lines.append("")

    lines.append("Sign in to ContractLens to mark done, snooze, or draft a notice.")
    lines.append("Note: ContractLens assists review and does not provide legal advice.")

    subject = f"ContractLens: {len(alerts)} pending deadline alert(s)"
    return send_email(to_email, subject, "\n".join(lines))
