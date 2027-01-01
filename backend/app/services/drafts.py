"""One-click notice and claim draft generator.

Leaves unknown details as [placeholders] and cites the source clause.
Nothing is ever sent automatically — users edit and approve.
"""
from datetime import date
from typing import Optional
from .llm import call_llm, is_llm_configured


def generate_draft(
    notice_type: str,
    contract_title: str,
    counterparty: str,
    action: str,
    clause_number: Optional[str],
    source_quote: Optional[str],
    due_date_val: Optional[date],
    recipient_name: Optional[str] = None,
    sender_name: Optional[str] = None,
    extra_notes: Optional[str] = None,
) -> dict[str, str]:
    recipient = recipient_name or "[Counterparty Authorised Signatory]"
    sender = sender_name or "[Your Name, Title]"
    clause_ref = f"Section {clause_number}" if clause_number else "[Clause Reference]"
    due_str = due_date_val.isoformat() if due_date_val else "[Deadline Date]"

    if is_llm_configured():
        prompt = (
            f"Draft a formal business notice of type '{notice_type}'.\n"
            f"Contract: {contract_title}\nCounterparty: {counterparty}\n"
            f"Clause reference: {clause_ref}\nClause quote: {source_quote or 'Not provided'}\n"
            f"Obligation/action: {action}\nDeadline: {due_str}\n"
            f"Recipient: {recipient}\nSender: {sender}\n"
            f"Extra notes: {extra_notes or 'None'}\n"
            "Rules: Use only the supplied facts and clause. Leave unknown details as [placeholders]. "
            "Do not invent dates, fees, or addresses."
        )
        try:
            body = call_llm(
                "You are a contract operations assistant drafting formal notices for human review.",
                prompt,
            )
            if body:
                return {
                    "subject": f"{notice_type.replace('_', ' ').title()} Notice — {contract_title} ({clause_ref})",
                    "body": body.strip(),
                    "generation_mode": "llm",
                }
        except Exception:
            pass

    # Deterministic template using only verified contract facts + [placeholders]
    subject_map = {
        "non_renewal": f"Notice of Non-Renewal — {contract_title} ({clause_ref})",
        "termination": f"Notice of Termination — {contract_title} ({clause_ref})",
        "credit_claim": f"SLA Service Credit Claim — {contract_title} ({clause_ref})",
        "general": f"Contract Notice — {contract_title} ({clause_ref})",
    }
    subject = subject_map.get(notice_type, subject_map["general"])

    intro_map = {
        "non_renewal": (
            f"Pursuant to {clause_ref} of {contract_title}, we hereby provide formal written notice "
            f"that we do not intend to renew the Agreement upon its current Expiration Date. "
            f"The contractual notice deadline is {due_str}."
        ),
        "termination": (
            f"Pursuant to {clause_ref} of {contract_title}, we hereby provide formal written notice "
            f"of termination, effective [Effective Termination Date]. "
            f"Please confirm receipt and provide the required transition/data export schedule."
        ),
        "credit_claim": (
            f"Pursuant to {clause_ref} of {contract_title}, we hereby submit a service credit claim "
            f"for [Month/Period] due to service availability falling below the agreed target "
            f"(actual uptime: [Actual Uptime %]). Please apply the applicable credit to the next invoice."
        ),
        "general": (
            f"Pursuant to {clause_ref} of {contract_title}, we are writing regarding the following obligation: {action}."
        ),
    }

    quote_block = f'\nReferenced clause ({clause_ref}):\n"{source_quote}"\n' if source_quote else ""
    notes_block = f"\nAdditional details:\n{extra_notes}\n" if extra_notes else ""

    body = (
        f"Date: [Date of Notice]\n"
        f"To: {recipient}, {counterparty}\n"
        f"Email: [legal@counterparty.example]\n"
        f"Subject: {subject}\n\n"
        f"Dear {recipient},\n\n"
        f"{intro_map.get(notice_type, intro_map['general'])}\n"
        f"{quote_block}{notes_block}\n"
        f"Please acknowledge written receipt of this notice at your earliest convenience.\n\n"
        f"Regards,\n"
        f"{sender}\n"
        f"[Company Name]\n"
        f"[Contact Email / Phone]"
    )

    return {
        "subject": subject,
        "body": body,
        "generation_mode": "template",
    }
