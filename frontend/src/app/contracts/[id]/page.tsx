"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  AlertTriangle,
  FileSignature,
  GitCompare,
  MessageSquare,
  Printer,
  Download,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { DraftModal } from "@/components/DraftModal";
import { API_URL, api, formatFieldLabel } from "@/lib/api";
import type { DocumentDetail, DraftResponse } from "@/lib/types";

type Tab = "facts" | "obligations" | "flags" | "summary";

export default function ContractDetailPage() {
  const params = useParams<{ id: string }>();
  const docId = Number(params.id);

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("facts");
  const [activeClauseId, setActiveClauseId] = useState<number | null>(null);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftResponse | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getContract(docId);
      setDoc(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contract.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (docId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId]);

  const jumpToSource = (clauseId: number | null, quote: string | null) => {
    setActiveClauseId(clauseId);
    setActiveQuote(quote);
    if (clauseId) {
      setTimeout(() => {
        document.getElementById(`clause-${clauseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
    }
  };

  const renderClauseText = (text: string, isActive: boolean) => {
    if (!isActive || !activeQuote) return text;
    const idx = text.toLowerCase().indexOf(activeQuote.toLowerCase().slice(0, 60));
    if (idx === -1) {
      return <mark className="source-highlight">{text}</mark>;
    }
    const end = Math.min(text.length, idx + activeQuote.length);
    return (
      <>
        {text.slice(0, idx)}
        <mark className="source-highlight">{text.slice(idx, end)}</mark>
        {text.slice(end)}
      </>
    );
  };

  const handleConfirmFact = async (factId: number, confirmed: boolean) => {
    await api.patchFact(factId, { confirmed });
    await load();
  };

  const handleResolveFlag = async (flagId: number, resolved: boolean) => {
    await api.patchFlag(flagId, resolved);
    await load();
  };

  const handleDraft = async (obligationId: number, actionText: string) => {
    const type = actionText.toLowerCase().includes("non-renewal")
      ? "non_renewal"
      : actionText.toLowerCase().includes("terminat")
      ? "termination"
      : actionText.toLowerCase().includes("sla") || actionText.toLowerCase().includes("credit")
      ? "credit_claim"
      : "general";
    const res = await api.draftNotice(obligationId, type);
    setDraft(res);
  };

  if (loading) {
    return (
      <AppShell>
        <div className="py-20 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading contract details...
        </div>
      </AppShell>
    );
  }

  if (error || !doc) {
    return (
      <AppShell>
        <div className="p-6 rounded-lg bg-[#FEE4E2] border border-[#FECDCA] text-overdue text-sm">
          {error || "Contract not found."}
        </div>
      </AppShell>
    );
  }

  const openFlags = doc.flags.filter((f) => !f.resolved);

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Top bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-mist">
          <div className="space-y-1">
            <Link href="/contracts" className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-ink">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Library
            </Link>
            <h1 className="font-doc text-2xl font-semibold text-ink">{doc.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink/65">
              <span>{doc.counterparty}</span>
              <span>·</span>
              <StatusBadge label={doc.doc_type.toUpperCase()} tone="neutral" />
              <StatusBadge label={`mode: ${doc.extraction_mode}`} tone="action" />
              <span>{doc.page_count} page(s) · {doc.clauses.length} clauses</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`${API_URL}/contracts/${doc.id}/file`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-ink/20 hover:bg-mist"
            >
              <Download className="h-3.5 w-3.5" /> Original file
            </a>
            <Link
              href={`/contracts/${doc.id}/compare`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-ink/20 hover:bg-mist"
            >
              <GitCompare className="h-3.5 w-3.5" /> Compare
            </Link>
            <Link
              href={`/contracts/${doc.id}/ask`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-ink/20 hover:bg-mist"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Ask
            </Link>
            <Link
              href={`/handover/${doc.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-ink text-paper hover:bg-ink/90"
            >
              <Printer className="h-3.5 w-3.5" /> Handover card
            </Link>
          </div>
        </div>

        {/* Split view: Document clauses LEFT, Facts/Obligations/Flags RIGHT */}
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Source Document Reader */}
          <section className="lg:col-span-6 rounded-lg border border-ink/15 bg-paper overflow-hidden lg:sticky lg:top-20">
            <div className="px-4 py-2.5 bg-mist/80 border-b border-ink/10 flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">Source Document · {doc.filename}</span>
              <span className="text-ink/60">Yellow = verified source</span>
            </div>
            <div className="p-5 max-h-[72vh] overflow-y-auto space-y-4 font-doc text-sm leading-relaxed">
              {doc.clauses.length === 0 ? (
                <p className="text-ink/55 italic font-ui">No readable clauses extracted from this file.</p>
              ) : (
                doc.clauses.map((c) => {
                  const isActive = activeClauseId === c.id;
                  return (
                    <div
                      key={c.id}
                      id={`clause-${c.id}`}
                      onClick={() => {
                        setActiveClauseId(c.id);
                        setActiveQuote(null);
                      }}
                      className={`p-3 rounded-md border transition-colors cursor-pointer ${
                        isActive ? "border-[#E5C93C] bg-source/15" : "border-transparent hover:bg-mist/40"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-ui text-ink/55 mb-1">
                        <span className="font-semibold text-ink/80">
                          Clause {c.number}{c.heading ? ` — ${c.heading}` : ""}
                        </span>
                        <span>Page {c.page}</span>
                      </div>
                      <p className="text-ink/90">{renderClauseText(c.text, isActive)}</p>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* RIGHT: Tabs */}
          <section className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-1 border-b border-mist" role="tablist">
              {[
                { id: "facts" as Tab, label: `Facts (${doc.facts.length})` },
                { id: "obligations" as Tab, label: `Obligations (${doc.obligations.length})` },
                { id: "flags" as Tab, label: `Flags (${openFlags.length})` },
                { id: "summary" as Tab, label: "Summary" },
              ].map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                    tab === t.id ? "border-action text-action" : "border-transparent text-ink/60 hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "facts" && (
              <div className="space-y-3">
                {doc.facts.map((f) => (
                  <div key={f.id} className="rounded-lg border border-ink/10 p-4 bg-paper space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-ink/65">
                        {formatFieldLabel(f.field)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {f.value === null ? (
                          <StatusBadge label="Not found" tone="neutral" />
                        ) : f.verified ? (
                          <StatusBadge label="Verified source" tone="source" />
                        ) : (
                          <StatusBadge label="Needs review" tone="overdue" />
                        )}
                        {f.confirmed && <StatusBadge label="Confirmed" tone="ok" />}
                      </div>
                    </div>
                    <div className="text-sm text-ink font-medium">
                      {f.value || <span className="italic text-ink/50 font-normal">This contract doesn&apos;t state a {formatFieldLabel(f.field).toLowerCase()}.</span>}
                    </div>
                    {f.source_quote && (
                      <button
                        onClick={() => jumpToSource(f.clause_id, f.source_quote)}
                        className="text-left block w-full text-xs text-ink/70 bg-mist/50 hover:bg-source/25 border border-mist rounded p-2 transition-colors"
                      >
                        <span className="font-semibold text-action mr-1">
                          Show source{f.clause_number ? ` (Clause ${f.clause_number}, p.${f.clause_page || 1})` : ""}:
                        </span>
                        <span className="font-doc">&ldquo;{f.source_quote.slice(0, 160)}{f.source_quote.length > 160 ? "…" : ""}&rdquo;</span>
                      </button>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-ink/45">Source: {f.extraction_source}</span>
                      {f.value && (
                        <button
                          onClick={() => handleConfirmFact(f.id, !f.confirmed)}
                          className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded border ${
                            f.confirmed ? "border-ink/15 text-ink/60 hover:bg-mist" : "border-action text-action hover:bg-[#EEF2FF]"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {f.confirmed ? "Confirmed" : "Confirm"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "obligations" && (
              <div className="space-y-3">
                {doc.obligations.length === 0 ? (
                  <p className="text-sm text-ink/60 py-6 text-center">No obligations extracted from this document.</p>
                ) : (
                  doc.obligations.map((ob) => (
                    <div key={ob.id} className="rounded-lg border border-ink/10 p-4 bg-paper space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge label={ob.party === "us" ? "We owe" : "They owe"} tone={ob.party === "us" ? "action" : "neutral"} />
                          <StatusBadge label={ob.team} tone="neutral" />
                          {!ob.verified && <StatusBadge label="Unverified" tone="overdue" />}
                        </div>
                        {ob.due_date ? (
                          <StatusBadge
                            label={`Due ${ob.due_date}`}
                            tone={ob.urgency === "overdue" ? "overdue" : ob.urgency === "due_soon" ? "source" : "neutral"}
                          />
                        ) : (
                          <span className="text-xs text-ink/45">Ongoing / event-based</span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-ink">{ob.action}</p>
                      {ob.consequence && (
                        <p className="text-xs text-ink/70"><strong>Consequence:</strong> {ob.consequence}</p>
                      )}
                      <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                        {ob.clause_id ? (
                          <button
                            onClick={() => jumpToSource(ob.clause_id, ob.source_quote)}
                            className="text-xs font-medium text-action hover:underline"
                          >
                            Highlight Clause {ob.clause_number} (p.{ob.clause_page || 1})
                          </button>
                        ) : <span />}
                        <button
                          onClick={() => handleDraft(ob.id, ob.action)}
                          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded bg-action text-paper hover:bg-action/90"
                        >
                          <FileSignature className="h-3.5 w-3.5" /> Draft notice
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "flags" && (
              <div className="space-y-3">
                {doc.flags.length === 0 ? (
                  <p className="text-sm text-ink/60 py-6 text-center">No review flags detected.</p>
                ) : (
                  doc.flags.map((fl) => (
                    <div
                      key={fl.id}
                      className={`rounded-lg border p-4 space-y-2 ${
                        fl.resolved ? "border-mist bg-mist/30 opacity-70" : fl.category === "security" ? "border-overdue bg-[#FEE4E2]/40" : "border-[#FECDCA] bg-paper"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {fl.category === "security" ? (
                            <ShieldAlert className="h-4 w-4 text-overdue" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-overdue" />
                          )}
                          <StatusBadge label={fl.category.toUpperCase()} tone="overdue" />
                          <StatusBadge label={`severity: ${fl.severity}`} tone="neutral" />
                        </div>
                        <button
                          onClick={() => handleResolveFlag(fl.id, !fl.resolved)}
                          className="text-xs font-medium px-2.5 py-1 rounded border border-ink/20 hover:bg-mist"
                        >
                          {fl.resolved ? "Reopen" : "Mark resolved"}
                        </button>
                      </div>
                      <p className="text-sm text-ink">{fl.reason}</p>
                      {fl.clause_id && (
                        <button
                          onClick={() => jumpToSource(fl.clause_id, null)}
                          className="text-xs font-medium text-action hover:underline"
                        >
                          Jump to Clause {fl.clause_number} (p.{fl.clause_page || 1})
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "summary" && (
              <div className="rounded-lg border border-ink/10 p-5 bg-paper space-y-4">
                <h2 className="font-doc text-xl font-semibold">Contract Family</h2>
                <div className="space-y-2">
                  {doc.family_documents.map((fd) => (
                    <Link
                      key={fd.id}
                      href={`/contracts/${fd.id}`}
                      className={`flex items-center justify-between p-3 rounded-md border text-sm ${
                        fd.id === doc.id ? "border-action bg-[#EEF2FF]/50" : "border-mist hover:bg-mist/40"
                      }`}
                    >
                      <div>
                        <div className="font-medium text-ink">{fd.title}</div>
                        <div className="text-xs text-ink/55">{fd.filename}</div>
                      </div>
                      <StatusBadge label={`${fd.doc_type} · v${fd.version}`} tone={fd.id === doc.id ? "action" : "neutral"} />
                    </Link>
                  ))}
                </div>
                <div className="pt-2 border-t border-mist text-xs text-ink/65 space-y-1">
                  <p><strong>Extraction mode:</strong> {doc.extraction_mode} (configure <code>LLM_API_KEY</code> in <code>backend/.env</code> for LLM-powered extraction).</p>
                  <p><strong>Verification rule:</strong> Every displayed non-null fact quote was matched verbatim against the document text.</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {draft && <DraftModal draft={draft} onClose={() => setDraft(null)} />}
    </AppShell>
  );
}
