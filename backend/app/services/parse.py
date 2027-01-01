"""Document parser for PDF and DOCX files with page tracking and clause splitting."""
from dataclasses import dataclass
from pathlib import Path
import re
from pypdf import PdfReader
from docx import Document as DocxDocument


@dataclass
class ParsedClause:
    number: str
    heading: str | None
    text: str
    page: int
    position: int


@dataclass
class ParsedDocument:
    raw_text: str
    page_count: int
    clauses: list[ParsedClause]
    low_text_warning: bool = False


def extract_pages_from_pdf(file_path: Path) -> list[tuple[int, str]]:
    reader = PdfReader(str(file_path))
    pages: list[tuple[int, str]] = []
    for idx, page in enumerate(reader.pages, start=1):
        txt = page.extract_text() or ""
        pages.append((idx, txt))
    return pages


def extract_pages_from_docx(file_path: Path) -> list[tuple[int, str]]:
    doc = DocxDocument(str(file_path))
    lines = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
    # DOCX doesn't encode rendered page breaks reliably without LibreOffice;
    # treat as 1 logical flow (or split by explicit page breaks if present).
    return [(1, "\n".join(lines))]


SECTION_HEADING_RE = re.compile(r"^(\d{1,2})\.\s+([A-Z][A-Z0-9\s&/,()-]{2,80})$")
SUBCLAUSE_RE = re.compile(r"^(\d{1,2}\.\d{1,2})\s+(.+)$")


def split_into_clauses(pages: list[tuple[int, str]]) -> list[ParsedClause]:
    clauses: list[ParsedClause] = []
    current_heading: str | None = None
    current_number: str | None = None
    current_page: int = 1
    current_lines: list[str] = []
    pos = 0

    def flush():
        nonlocal pos, current_number, current_lines, current_heading, current_page
        if current_number and current_lines:
            text = " ".join(line.strip() for line in current_lines if line.strip())
            if text:
                clauses.append(
                    ParsedClause(
                        number=current_number,
                        heading=current_heading,
                        text=text,
                        page=current_page,
                        position=pos,
                    )
                )
                pos += 1
        current_number = None
        current_lines = []

    preamble_lines: list[str] = []
    preamble_page = pages[0][0] if pages else 1

    for page_num, page_text in pages:
        for raw_line in page_text.splitlines():
            line = raw_line.strip()
            if not line:
                continue

            sec_m = SECTION_HEADING_RE.match(line)
            if sec_m:
                flush()
                if preamble_lines and not clauses:
                    clauses.append(
                        ParsedClause(
                            number="0",
                            heading="PREAMBLE",
                            text=" ".join(preamble_lines),
                            page=preamble_page,
                            position=pos,
                        )
                    )
                    pos += 1
                    preamble_lines = []
                current_heading = sec_m.group(2).strip().title()
                continue

            sub_m = SUBCLAUSE_RE.match(line)
            if sub_m:
                flush()
                if preamble_lines and not clauses:
                    clauses.append(
                        ParsedClause(
                            number="0",
                            heading="PREAMBLE",
                            text=" ".join(preamble_lines),
                            page=preamble_page,
                            position=pos,
                        )
                    )
                    pos += 1
                    preamble_lines = []
                current_number = sub_m.group(1)
                current_page = page_num
                current_lines = [sub_m.group(2)]
                continue

            if current_number:
                current_lines.append(line)
            else:
                preamble_lines.append(line)

    flush()

    # Fallback if document had no numbered clauses
    if not clauses and preamble_lines:
        chunk_size = 5
        for i in range(0, len(preamble_lines), chunk_size):
            chunk = " ".join(preamble_lines[i : i + chunk_size])
            clauses.append(
                ParsedClause(
                    number=str(i // chunk_size + 1),
                    heading="Section",
                    text=chunk,
                    page=preamble_page,
                    position=pos,
                )
            )
            pos += 1

    return clauses


def parse_document(file_path: Path) -> ParsedDocument:
    suffix = file_path.suffix.lower()
    if suffix == ".pdf":
        pages = extract_pages_from_pdf(file_path)
    elif suffix in (".docx", ".doc"):
        pages = extract_pages_from_docx(file_path)
    elif suffix == ".txt":
        pages = [(1, file_path.read_text(encoding="utf-8", errors="replace"))]
    else:
        raise ValueError(f"Unsupported file type: {suffix}. Upload a PDF, DOCX, or TXT file.")

    raw_text = "\n\n".join(txt for _, txt in pages).strip()
    low_text = len(raw_text) < 40
    clauses = split_into_clauses(pages) if raw_text else []
    return ParsedDocument(
        raw_text=raw_text,
        page_count=max(1, len(pages)),
        clauses=clauses,
        low_text_warning=low_text,
    )
