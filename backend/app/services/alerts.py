"""Alert schedule and inbox urgency helpers."""
from datetime import date, timedelta
from typing import Optional
from .dates import DEFAULT_ALERT_DAYS


def compute_urgency(due: Optional[date], status: str, snoozed_until: Optional[date], today: date) -> str:
    if status == "done":
        return "done"
    if status == "snoozed" and snoozed_until and snoozed_until >= today:
        return "snoozed"
    if due is None:
        return "unscheduled"
    if due < today:
        return "overdue"
    if due <= today + timedelta(days=7):
        return "due_soon"
    return "upcoming"


def build_alerts_for_obligation(due: date, action: str, today: date) -> list[dict]:
    """Generate alert records (30, 14, 7, 1 days before due date).

    If a deadline is already closer than some alert days, create an immediate alert
    so nothing is silently missed.
    """
    alerts = []
    any_future = False
    for d in DEFAULT_ALERT_DAYS:
        send_on = due - timedelta(days=d)
        if send_on >= today:
            any_future = True
            alerts.append({
                "send_on": send_on,
                "days_before": d,
                "message": f"Due in {d} day(s) ({due.isoformat()}): {action}",
            })
    if not any_future and due >= today:
        days_left = (due - today).days
        alerts.append({
            "send_on": today,
            "days_before": days_left,
            "message": f"Immediate alert — due in {days_left} day(s) ({due.isoformat()}): {action}",
        })
    elif due < today:
        days_over = (today - due).days
        alerts.append({
            "send_on": today,
            "days_before": -days_over,
            "message": f"OVERDUE by {days_over} day(s) (was {due.isoformat()}): {action}",
        })
    return alerts
