from datetime import date, datetime
from typing import Any, Optional
from pydantic import BaseModel, ConfigDict


class ClauseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    number: str
    heading: Optional[str] = None
    text: str
    page: int
    position: int


class KeyFactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    document_id: int
    clause_id: Optional[int] = None
    clause_number: Optional[str] = None
    clause_page: Optional[int] = None
    field: str
    value: Optional[str] = None
    source_quote: Optional[str] = None
    verified: bool
    confirmed: bool
    extraction_source: str


class KeyFactPatch(BaseModel):
    value: Optional[str] = None
    confirmed: Optional[bool] = None
    actor: Optional[str] = "user"


class ObligationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    document_id: int
    document_title: Optional[str] = None
    clause_id: Optional[int] = None
    clause_number: Optional[str] = None
    clause_page: Optional[int] = None
    party: str
    team: str
    owner: Optional[str] = None
    action: str
    due_rule: Optional[dict[str, Any]] = None
    due_date: Optional[date] = None
    last_safe_date: Optional[date] = None
    consequence: Optional[str] = None
    source_quote: Optional[str] = None
    verified: bool
    status: str
    snoozed_until: Optional[date] = None
    amount_inr: Optional[int] = None
    urgency: Optional[str] = None  # overdue | due_soon | upcoming | done | snoozed | unscheduled


class ObligationPatch(BaseModel):
    owner: Optional[str] = None
    team: Optional[str] = None
    status: Optional[str] = None
    snoozed_until: Optional[date] = None
    actor: Optional[str] = "user"


class ReviewFlagOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    document_id: int
    clause_id: Optional[int] = None
    clause_number: Optional[str] = None
    clause_page: Optional[int] = None
    category: str
    severity: str
    reason: str
    resolved: bool


class ReviewFlagPatch(BaseModel):
    resolved: bool
    actor: Optional[str] = "user"


class DocumentSummaryOut(BaseModel):
    id: int
    family_id: int
    family_name: str
    counterparty: str
    filename: str
    title: str
    doc_type: str
    version: int
    page_count: int
    status: str
    processing_step: str
    extraction_mode: str
    error_message: Optional[str] = None
    next_deadline: Optional[date] = None
    flag_count: int
    unverified_count: int
    created_at: datetime


class DocumentDetailOut(DocumentSummaryOut):
    raw_text: str
    clauses: list[ClauseOut]
    facts: list[KeyFactOut]
    obligations: list[ObligationOut]
    flags: list[ReviewFlagOut]
    family_documents: list[dict[str, Any]]


class StatusOut(BaseModel):
    id: int
    status: str
    processing_step: str
    extraction_mode: str
    error_message: Optional[str] = None


class DraftRequest(BaseModel):
    notice_type: str = "non_renewal"  # non_renewal | termination | credit_claim | general
    recipient_name: Optional[str] = None
    sender_name: Optional[str] = None
    extra_notes: Optional[str] = None


class DraftOut(BaseModel):
    obligation_id: int
    notice_type: str
    subject: str
    body: str
    clause_number: Optional[str] = None
    source_quote: Optional[str] = None
    generation_mode: str  # llm | template


class CompareRequest(BaseModel):
    base_document_id: Optional[int] = None
    target_document_id: int


class AskRequest(BaseModel):
    question: str


class AskCitation(BaseModel):
    document_id: int
    document_title: str
    clause_id: int
    clause_number: str
    page: int
    quote: str


class AskOut(BaseModel):
    question: str
    answer: str
    citations: list[AskCitation]
    answer_mode: str  # llm | excerpt_fallback
    found: bool


class AlertOut(BaseModel):
    id: int
    obligation_id: int
    document_id: int
    document_title: str
    action: str
    team: str
    due_date: Optional[date] = None
    send_on: date
    days_before: int
    message: str
    acknowledged: bool
    is_due_now: bool


class AlertPatch(BaseModel):
    acknowledged: bool
