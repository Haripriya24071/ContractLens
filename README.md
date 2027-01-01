# ContractLens

Upload business contracts (PDF, DOCX, or TXT) and get obligations, deadlines, review flags, and next actions — each linked to its exact source clause.

> **Disclaimer:** ContractLens assists business contract review. It does not provide legal advice.

---

## What is built & working

### End-to-end core flow
1. **Upload** agreements, amendments, and SOWs into contract families (`POST /contracts`), or click **Load samples** to run the real sample PDF/DOCX files through the pipeline.
2. **Parsing & clause splitting** (`pypdf` for PDFs with page numbers, `python-docx` for DOCX, numbered clause splitter).
3. **Extraction** (strict JSON schema via LLM when `LLM_API_KEY` is configured in `backend/.env`, plus a transparent deterministic rule-based extractor when no key is set — every response explicitly reports `extraction_mode`).
4. **Source quote verification** (`verify.py`): normalizes whitespace/case and rejects any extracted fact whose quote does not appear verbatim in the document text. Embedded prompt-injection instructions inside contract clauses are flagged (`category: security`) and ignored.
5. **Deterministic date & money calculations** (`dates.py`): notice deadlines, renewal caps, early termination fees, and SLA credits are calculated strictly in Python — never by the LLM.
6. **Weekly inbox** (`/inbox`): overdue first, then due in 7 days, upcoming notice dates, snoozed, ongoing, and completed. Actions: mark done, snooze (enforces deadline cap — cannot snooze past `due_date`), reassign owner, and draft notice.
7. **One-click draft notices**: generates non-renewal, termination, SLA credit claim, or general notices citing the source clause with `[placeholders]` for unknown details. Nothing is sent automatically.

### Additional built features
- **Obligation & renewal timeline** (`/timeline`): grouped by month, filterable by team, showing last safe dates to act.
- **Version comparison & conflict detection** (`/contracts/[id]/compare`): compares MSA vs Amendment vs conflicting SOW with business effect summaries and side-by-side excerpts.
- **Cited Q&A & What-If Termination Simulator** (`/contracts/[id]/ask`): answers from the contract family with exact clause citations, explicitly replies `"The contract does not say."` when absent, and includes a Python-based early termination fee calculator.
- **Printable one-page handover card** (`/handover/[id]`): per-team view of We owe, They owe, Money, Key Dates, and Open Flags with `Print / Save PDF`.
- **Alerts** (`/alerts`): schedules reminders at 30, 14, 7, and 1 days before each verified deadline (with immediate alerts when closer than 30 days). Unverified items are excluded until confirmed.

### Not built yet / limitations
- **OCR (Tesseract)** for scanned image-only PDFs (low-text PDFs raise a review flag instead).
- **Email/SMTP delivery & APScheduler background cron** (alerts are stored and shown in-app; SMTP env vars are ready for future wiring).
- **FAISS vector embeddings** (Q&A currently uses keyword + synonym clause retrieval).
- **In-browser PDF canvas overlay** (source viewer currently renders extracted clauses with page numbers and yellow `<mark>` highlights, plus a link to download the original file).
- **User auth / roles / PostgreSQL** (SQLite for hackathon demo).
- **Invoice vs contract check, money owed tracker, scope creep catcher** (planned stretch items).
- **Pinterest UI reference matching**: the two Pinterest links could not be fetched directly in this build environment, so the UI follows the specification's design tokens (`--ink: #1B2430`, `--paper: #FFFFFF`, `--mist: #EEF1F4`, `--source: #FFE45C`, `--action: #2347C5`, `--overdue: #B42318`, `Source Serif 4`, `IBM Plex Sans`).

---

## Sample contracts & answer key

Located in `samples/`:
- `northstar_msa_2026.pdf` — Master Services Agreement (includes a missing/deferred liability cap in §9.3, vague data deletion in §10.2, and a prompt-injection test clause in §7.2)
- `northstar_amendment_1.pdf` — Amendment No. 1 (changes renewal notice from 60 → 45 days, monthly fee from INR 2,50,000 → INR 2,85,000, adds SOC 2 report deadline)
- `northstar_sow_2_conflict.docx` — Conflicting SOW #2 (Net 15 vs Net 30, 15-day termination, INR 10,00,000 liability cap, Vendor IP ownership)
- `answer_key.json` — hand-written expected facts, calculated dates, money checks, conflicts, flags, and Q&A test cases
- `generate_samples.py` — regenerates the PDF and DOCX files

---

## Environment variables

Copy the example files (never commit real `.env` files):

- `backend/.env` (from `backend/.env.example`):
```env
LLM_PROVIDER=openai
LLM_API_KEY=
LLM_MODEL=gpt-4o-mini
LLM_BASE_URL=
DATABASE_URL=sqlite:///./contractlens.db
STORAGE_DIR=./storage
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
```
> Without `LLM_API_KEY`, ContractLens runs in transparent `deterministic` / `excerpt_fallback` / `template` mode using only verified text from the uploaded documents.

- `frontend/.env.local` (from `frontend/.env.local.example`):
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Run locally

### Backend (FastAPI, Python 3.11+)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend (Next.js, Node.js 20+)
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000, go to **Contracts**, and click **Load samples** or upload your own PDF/DOCX.

---

## Tests

```bash
cd backend
.venv\Scripts\python.exe -m pytest tests -v
```
