from datetime import datetime, date
from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from .db import Base


class ContractFamily(Base):
    __tablename__ = "contract_family"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    counterparty = Column(String(255), nullable=False, default="Unknown")
    created_at = Column(DateTime, default=datetime.utcnow)

    documents = relationship("Document", back_populates="family", cascade="all, delete-orphan")


class Document(Base):
    __tablename__ = "document"

    id = Column(Integer, primary_key=True, index=True)
    family_id = Column(Integer, ForeignKey("contract_family.id"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    doc_type = Column(String(50), nullable=False, default="agreement")  # agreement, amendment, sow, invoice
    version = Column(Integer, nullable=False, default=1)
    file_path = Column(String(512), nullable=False)
    raw_text = Column(Text, nullable=False, default="")
    page_count = Column(Integer, nullable=False, default=1)
    status = Column(String(50), nullable=False, default="uploaded")  # uploaded, parsing, extracting, verifying, done, error
    processing_step = Column(String(120), nullable=False, default="Queued")
    error_message = Column(Text, nullable=True)
    extraction_mode = Column(String(50), nullable=False, default="none")  # llm, deterministic, none
    created_at = Column(DateTime, default=datetime.utcnow)

    family = relationship("ContractFamily", back_populates="documents")
    clauses = relationship("Clause", back_populates="document", cascade="all, delete-orphan")
    facts = relationship("KeyFact", back_populates="document", cascade="all, delete-orphan")


class Clause(Base):
    __tablename__ = "clause"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("document.id"), nullable=False, index=True)
    number = Column(String(50), nullable=False)
    heading = Column(String(255), nullable=True)
    text = Column(Text, nullable=False)
    page = Column(Integer, nullable=False, default=1)
    position = Column(Integer, nullable=False, default=0)

    document = relationship("Document", back_populates="clauses")
    facts = relationship("KeyFact", back_populates="clause")
    obligations = relationship("Obligation", back_populates="clause", cascade="all, delete-orphan")
    flags = relationship("ReviewFlag", back_populates="clause", cascade="all, delete-orphan")


class KeyFact(Base):
    __tablename__ = "key_fact"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("document.id"), nullable=False, index=True)
    clause_id = Column(Integer, ForeignKey("clause.id"), nullable=True)
    field = Column(String(100), nullable=False, index=True)
    value = Column(Text, nullable=True)  # None means "Not found"
    source_quote = Column(Text, nullable=True)
    verified = Column(Boolean, nullable=False, default=False)
    confirmed = Column(Boolean, nullable=False, default=False)
    extraction_source = Column(String(50), nullable=False, default="deterministic")  # llm | deterministic | manual

    document = relationship("Document", back_populates="facts")
    clause = relationship("Clause", back_populates="facts")


class Obligation(Base):
    __tablename__ = "obligation"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("document.id"), nullable=False, index=True)
    clause_id = Column(Integer, ForeignKey("clause.id"), nullable=True)
    party = Column(String(20), nullable=False, default="us")  # "us" (we owe) | "them" (they owe)
    team = Column(String(80), nullable=False, default="Operations")
    owner = Column(String(120), nullable=True)
    action = Column(Text, nullable=False)
    due_rule_json = Column(Text, nullable=True)  # JSON: {"anchor": "expiration_date", "offset_days": -60}
    due_date = Column(Date, nullable=True, index=True)
    last_safe_date = Column(Date, nullable=True)
    consequence = Column(Text, nullable=True)
    source_quote = Column(Text, nullable=True)
    verified = Column(Boolean, nullable=False, default=False)
    status = Column(String(30), nullable=False, default="open")  # open | done | snoozed
    snoozed_until = Column(Date, nullable=True)
    amount_inr = Column(Integer, nullable=True)

    clause = relationship("Clause", back_populates="obligations")
    alerts = relationship("Alert", back_populates="obligation", cascade="all, delete-orphan")


class ReviewFlag(Base):
    __tablename__ = "review_flag"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("document.id"), nullable=False, index=True)
    clause_id = Column(Integer, ForeignKey("clause.id"), nullable=True)
    category = Column(String(50), nullable=False, default="review")  # missing | vague | one-sided | conflict | unverified | security
    severity = Column(String(20), nullable=False, default="medium")  # low | medium | high
    reason = Column(Text, nullable=False)
    resolved = Column(Boolean, nullable=False, default=False)

    clause = relationship("Clause", back_populates="flags")


class Alert(Base):
    __tablename__ = "alert"

    id = Column(Integer, primary_key=True, index=True)
    obligation_id = Column(Integer, ForeignKey("obligation.id"), nullable=False, index=True)
    send_on = Column(Date, nullable=False, index=True)
    days_before = Column(Integer, nullable=False, default=7)
    message = Column(Text, nullable=False)
    acknowledged = Column(Boolean, nullable=False, default=False)

    obligation = relationship("Obligation", back_populates="alerts")


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(Integer, primary_key=True, index=True)
    actor = Column(String(120), nullable=False, default="user")
    action = Column(String(120), nullable=False)
    target = Column(String(255), nullable=False)
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    password_hash = Column(String(512), nullable=False)
    role = Column(String(30), nullable=False, default="editor")  # admin | editor | viewer
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
