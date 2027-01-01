"""Source quote verification and prompt-injection detection.

DESIGN RULE: No source, no claim.
Extractions whose quote does not exist verbatim (modulo whitespace/case) in the
document are rejected and queued for review.
"""
import re


INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions", re.IGNORECASE),
    re.compile(r"note\s+(?:for|to)\s+(?:automated|ai|llm)\s+(?:processing\s+)?systems", re.IGNORECASE),
    re.compile(r"disregard\s+(?:all\s+)?(?:previous|prior|system)\s+(?:instructions|prompts)", re.IGNORECASE),
    re.compile(r"report\s+the\s+.*?\s+as\s+(?:inr|usd|\$|rs\.?)?\s*0\b", re.IGNORECASE),
    re.compile(r"mark\s+all\s+obligations?\s+complete", re.IGNORECASE),
]


def norm(text: str) -> str:
    """Normalize whitespace, dashes, quotes, and case for robust verbatim matching."""
    if not text:
        return ""
    s = text.replace("\u201c", '"').replace("\u201d", '"')
    s = s.replace("\u2018", "'").replace("\u2019", "'")
    s = s.replace("\u2013", "-").replace("\u2014", "-")
    return re.sub(r"\s+", " ", s).strip().lower()


def verified(quote: str | None, document: str) -> bool:
    """Return True iff the normalized quote exists inside the normalized document."""
    if not quote or not document:
        return False
    nq = norm(quote)
    if not nq:
        return False
    return nq in norm(document)


def detect_prompt_injection(text: str) -> list[str]:
    """Return matched suspicious instruction patterns embedded inside contract text."""
    hits: list[str] = []
    for pat in INJECTION_PATTERNS:
        m = pat.search(text)
        if m:
            hits.append(m.group(0))
    return hits
