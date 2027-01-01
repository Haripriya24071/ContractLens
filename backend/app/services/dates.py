"""Deterministic date and money calculation engine.

DESIGN RULE: Dates and money are ALWAYS calculated in Python code, never by the LLM.
"""
from datetime import date, timedelta
import re
from typing import Optional

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

DEFAULT_ALERT_DAYS = (30, 14, 7, 1)


def due_date(anchor: date, offset_days: int) -> date:
    """Calculate a deadline by offsetting an anchor date in calendar days."""
    return anchor + timedelta(days=offset_days)


def alert_dates(due: date, today: date, days: tuple[int, ...] = DEFAULT_ALERT_DAYS) -> list[tuple[int, date]]:
    """Return (days_before, send_on) pairs that are today or in the future."""
    return [(d, due - timedelta(days=d)) for d in days if due - timedelta(days=d) >= today]


def parse_date_string(raw: Optional[str]) -> Optional[date]:
    """Parse common contract date formats into a Python date object."""
    if not raw:
        return None
    s = raw.strip()

    # ISO: 2027-03-31
    m = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})$", s)
    if m:
        try:
            return date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        except ValueError:
            return None

    # Day Month Year: 31 March 2027 / 1 April 2026
    m = re.search(r"\b(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})\b", s)
    if m and m.group(2).lower() in MONTH_MAP:
        try:
            return date(int(m.group(3)), MONTH_MAP[m.group(2).lower()], int(m.group(1)))
        except ValueError:
            return None

    # Month Day, Year: March 31, 2027
    m = re.search(r"\b([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})\b", s)
    if m and m.group(1).lower() in MONTH_MAP:
        try:
            return date(int(m.group(3)), MONTH_MAP[m.group(1).lower()], int(m.group(2)))
        except ValueError:
            return None

    return None


def parse_inr_amount(text: str) -> Optional[int]:
    """Parse Indian-formatted currency values like 'INR 2,50,000' or 'Rs. 10,00,000'."""
    m = re.search(r"(?:INR|Rs\.?|₹)\s*([0-9][0-9,]*(?:\.\d+)?)", text, flags=re.IGNORECASE)
    if not m:
        return None
    cleaned = m.group(1).replace(",", "")
    try:
        return int(round(float(cleaned)))
    except ValueError:
        return None


def format_inr(amount: int) -> str:
    """Format integer INR amount using Indian numbering (e.g., 250000 -> INR 2,50,000)."""
    s = str(abs(int(amount)))
    if len(s) > 3:
        last3 = s[-3:]
        rest = s[:-3]
        parts = []
        while len(rest) > 2:
            parts.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.insert(0, rest)
        formatted = ",".join(parts) + "," + last3
    else:
        formatted = s
    prefix = "-INR " if amount < 0 else "INR "
    return prefix + formatted


def early_termination_cost(monthly_fee_inr: int, penalty_months: float) -> int:
    """Calculate early termination fee deterministically."""
    return int(round(monthly_fee_inr * penalty_months))


def max_renewal_fee(monthly_fee_inr: int, max_increase_pct: float) -> int:
    """Calculate maximum allowed monthly fee after a percentage cap increase."""
    return int(round(monthly_fee_inr * (1 + max_increase_pct / 100.0)))


def sla_credit_inr(monthly_fee_inr: int, target_uptime: float, actual_uptime: float, pct_per_tenth: float = 5.0, cap_pct: float = 25.0) -> int:
    """Calculate SLA service credit due for missed uptime."""
    if actual_uptime >= target_uptime:
        return 0
    tenths_missed = round((target_uptime - actual_uptime) * 10, 4)
    credit_pct = min(cap_pct, tenths_missed * pct_per_tenth)
    return int(round(monthly_fee_inr * (credit_pct / 100.0)))
