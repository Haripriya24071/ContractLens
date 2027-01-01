export interface Clause {
  id: number;
  number: string;
  heading: string | null;
  text: string;
  page: number;
  position: number;
}

export interface KeyFact {
  id: number;
  document_id: number;
  clause_id: number | null;
  clause_number: string | null;
  clause_page: number | null;
  field: string;
  value: string | null;
  source_quote: string | null;
  verified: boolean;
  confirmed: boolean;
  extraction_source: string;
}

export interface Obligation {
  id: number;
  document_id: number;
  document_title: string | null;
  clause_id: number | null;
  clause_number: string | null;
  clause_page: number | null;
  party: "us" | "them";
  team: string;
  owner: string | null;
  action: string;
  due_rule: Record<string, unknown> | null;
  due_date: string | null;
  last_safe_date: string | null;
  consequence: string | null;
  source_quote: string | null;
  verified: boolean;
  status: "open" | "done" | "snoozed";
  snoozed_until: string | null;
  amount_inr: number | null;
  urgency: "overdue" | "due_soon" | "upcoming" | "done" | "snoozed" | "unscheduled" | null;
}

export interface ReviewFlag {
  id: number;
  document_id: number;
  clause_id: number | null;
  clause_number: string | null;
  clause_page: number | null;
  category: string;
  severity: "low" | "medium" | "high";
  reason: string;
  resolved: boolean;
}

export interface DocumentSummary {
  id: number;
  family_id: number;
  family_name: string;
  counterparty: string;
  filename: string;
  title: string;
  doc_type: string;
  version: number;
  page_count: number;
  status: string;
  processing_step: string;
  extraction_mode: string;
  error_message: string | null;
  next_deadline: string | null;
  flag_count: number;
  unverified_count: number;
  created_at: string;
}

export interface DocumentDetail extends DocumentSummary {
  raw_text: string;
  clauses: Clause[];
  facts: KeyFact[];
  obligations: Obligation[];
  flags: ReviewFlag[];
  family_documents: { id: number; title: string; doc_type: string; version: number; filename: string }[];
}

export interface InboxData {
  today: string;
  overdue: Obligation[];
  due_this_week: Obligation[];
  upcoming: Obligation[];
  unscheduled: Obligation[];
  snoozed: Obligation[];
  done: Obligation[];
}

export interface DraftResponse {
  obligation_id: number;
  notice_type: string;
  subject: string;
  body: string;
  clause_number: string | null;
  source_quote: string | null;
  generation_mode: string;
}

export interface CompareConflict {
  topic: string;
  severity: "low" | "medium" | "high";
  base_clause: string;
  base_excerpt: string;
  target_clause: string;
  target_excerpt: string;
  business_effect: string;
}

export interface CompareChange {
  change_type: "added" | "modified";
  clause_number: string;
  heading: string | null;
  base_text: string | null;
  target_text: string;
  business_effect: string;
}

export interface CompareResult {
  base_document: { id: number; title: string; doc_type: string; version: number };
  target_document: { id: number; title: string; doc_type: string; version: number };
  summary: string;
  summary_mode: string;
  conflicts: CompareConflict[];
  changes: CompareChange[];
}

export interface AskCitation {
  document_id: number;
  document_title: string;
  clause_id: number;
  clause_number: string;
  page: number;
  quote: string;
}

export interface AskResult {
  question: string;
  answer: string;
  citations: AskCitation[];
  answer_mode: string;
  found: boolean;
}

export interface HandoverData {
  document_id: number;
  title: string;
  family_name: string;
  counterparty: string;
  selected_team: string;
  available_teams: string[];
  we_owe: Obligation[];
  they_owe: Obligation[];
  money: { label: string; summary: string; amount_formatted: string | null }[];
  key_dates: { field: string; value: string; verified: boolean }[];
  open_flag_count: number;
}

export interface AlertItem {
  id: number;
  obligation_id: number;
  document_id: number;
  document_title: string;
  action: string;
  team: string;
  due_date: string | null;
  send_on: string;
  days_before: number;
  message: string;
  acknowledged: boolean;
  is_due_now: boolean;
}

export interface UserAccount {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "editor" | "viewer";
  is_active: boolean;
  created_at: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: UserAccount;
}

export interface AuditLogEntry {
  id: number;
  actor: string;
  action: string;
  target: string;
  details: string | null;
  created_at: string;
}
