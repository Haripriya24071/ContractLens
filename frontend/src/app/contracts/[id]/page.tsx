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

const BINDER_TABS: { id: Tab; label: string; color: string; text: string }[] = [
  { id: "facts", label: "Facts", color: "#A61C34", text: "#EFECE4" },
  { id: "obligations", label: "Obligations", color: "#1C34A6", text: "#EFECE4" },
  { id: "flags", label: "Flags", color: "#5B28A6", text: "#EFECE4" },
  { id: "summary", label: "Summary", color: "#F2CE47", text: "#1A1918" },
];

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
      <AppShell dark>
        <div className="py-20 text-center text-sm text-cream/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-mustard" /> Opening binder dossier...
        </div>
      </AppShell>
    );
  }

  if (error || !doc) {
    return (
      <AppShell dark>
        <div className="p-6 rounded border border-crimson bg-crimson/25 text-cream text-sm">
          {error || "Contract not found."}
        </div>
      </AppShell>
    );
  }

  const openFlags = doc.flags.filter((f) => !f.resolved);

  return (
    <AppShell dark>
      <div className="space-y-4">
        {/* Top dossier breadcrumb + action bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3 border-b border-white/10">
          <div className="space-y-1">
            <Link href="/contracts" className="inline-flex items-center gap-1 text-xs text-cream/60 hover:text-mustard">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Fragments Archive
            </Link>
            <h1 className="font-doc text-3xl sm:text-4xl font-normal text-cream tracking-tight">
              File #{String(doc.id).padStart(3, "0")} · {doc.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-cream/65">
              <span>{doc.counterparty}</span>
              <span>·</span>
              <span className="uppercase font-mono">{doc.doc_type} v{doc.version}</span>
              <span>·</span>
              <span className="px-2 py-0.5 rounded bg-mustard text-ink font-semibold">mode: {doc.extraction_mode}</span>
              <span>{doc.page_count} page(s) · {doc.clauses.length} clauses</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`${API_URL}/contracts/${doc.id}/file`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-white/20 text-cream hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" /> Original
            </a>
            <Link
              href={`/contracts/${doc.id}/compare`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-white/20 text-cream hover:bg-white/10"
            >
              <GitCompare className="h-3.5 w-3.5" /> Compare
            </Link>
            <Link
              href={`/contracts/${doc.id}/ask`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium border border-white/20 text-cream hover:bg-white/10"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Ask
            </Link>
            <Link
              href={`/handover/${doc.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-mustard text-ink hover:bg-mustard/90"
            >
              <Printer className="h-3.5 w-3.5" /> Handover
            </Link>
          </div>
        </div>

        {/* OPEN BINDER: Cobalt backing + Cream punched left page + Mauve/Mustard right dossier + Vertical colored right index tabs! */}
        <div className="relative flex rounded-lg bg-cobalt p-2 sm:p-3 shadow-2xl">
          <div className="grid lg:grid-cols-12 gap-3 flex-1 min-w-0">
            {/* LEFT: Punched Archival Cream Sheet (Source Document) */}
            <section className="lg:col-span-6 rounded-sm bg-cream text-ink shadow-xl overflow-hidden flex">
              {/* Binder holes strip */}
              <div className="hidden sm:block w-9 shrink-0 binder-holes bg-[#E5E0D5] border-r border-ink/10" />
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="px-5 py-3 border-b border-ink/15 flex items-center justify-between gap-2 bg-[#E9E4D9]">
                  <span className="font-doc text-base font-semibold truncate">{doc.filename}</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 border border-ink/30 bg-pure/60">
                    File #{String(doc.id).padStart(3, "0")}
                  </span>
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
                          className={`p-3 rounded-sm border transition-colors cursor-pointer ${
                            isActive ? "border-ink/40 bg-mustard/25" : "border-transparent hover:bg-ink/[0.04]"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-ui uppercase tracking-wider text-ink/55 mb-1">
                            <span className="font-semibold text-ink/80">
                              Clause {c.number}{c.heading ? ` — ${c.heading}` : ""}
                            </span>
                            <span>p.{c.page}</span>
                          </div>
                          <p className="text-ink/90">{renderClauseText(c.text, isActive)}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>

            {/* RIGHT: Active Binder Dossier Sheet (Mauve Excerpt / Mustard Receipt styling!) */}
            <section className="lg:col-span-6 rounded-sm bg-cream text-ink shadow-xl overflow-hidden flex flex-col">
              {/* Mobile/desktop quick tab strip */}
              <div className="px-4 py-2.5 bg-[#E9E4D9] border-b border-ink/15 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {BINDER_TABS.map((t) => {
                    const count =
                      t.id === "facts"
                        ? doc.facts.length
                        : t.id === "obligations"
                        ? doc.obligations.length
                        : t.id === "flags"
                        ? openFlags.length
                        : doc.family_documents.length;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`px-2.5 py-1 rounded-sm text-xs font-semibold transition-all ${
                          tab === t.id ? "shadow-sm ring-1 ring-ink/30" : "opacity-65 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: t.color, color: t.text }}
                      >
                        {t.label} ({count})
                      </button>
                    );
                  })}
                </div>
                {openFlags.length > 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-crimson border border-crimson px-1.5 py-0.5 rotate-[-2deg]">
                    {openFlags.length} Needs Review
                  </span>
                )}
              </div>

              <div className="p-4 max-h-[72vh] overflow-y-auto space-y-3">
                {tab === "facts" && (
                  <div className="space-y-3">
                    {doc.facts.map((f, idx) => (
                      <div
                        key={f.id}
                        className="rounded-sm border border-ink/15 p-4 space-y-2 shadow-sm"
                        style={{
                          backgroundColor:
                            f.value === null
                              ? "#E5E0D5"
                              : idx % 3 === 0
                              ? "#F6E7EE" // soft mauve tint
                              : idx % 3 === 1
                              ? "#FCF5D4" // soft receipt yellow tint
                              : "#FFFFFF",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-ink/75">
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
                        <div className="text-sm text-ink font-doc font-medium leading-relaxed">
                          {f.value || (
                            <span className="italic text-ink/55 font-ui text-xs font-normal">
                              This contract doesn&apos;t state a {formatFieldLabel(f.field).toLowerCase()}.
                            </span>
                          )}
                        </div>
                        {f.source_quote && (
                          <button
                            onClick={() => jumpToSource(f.clause_id, f.source_quote)}
                            className="text-left block w-full text-xs text-ink/80 bg-pure/70 hover:bg-mustard/40 border border-ink/15 rounded-sm p-2 transition-colors"
                          >
                            <span className="font-semibold text-cobalt mr-1">
                              Highlight source{f.clause_number ? ` (§${f.clause_number}, p.${f.clause_page || 1})` : ""}:
                            </span>
                            <span className="font-doc">&ldquo;{f.source_quote.slice(0, 140)}{f.source_quote.length > 140 ? "…" : ""}&rdquo;</span>
                          </button>
                        )}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] font-mono text-ink/50">src: {f.extraction_source}</span>
                          {f.value && (
                            <button
                              onClick={() => handleConfirmFact(f.id, !f.confirmed)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm border ${
                                f.confirmed ? "border-ink/20 text-ink/60 hover:bg-ink/5" : "border-cobalt text-cobalt hover:bg-cobalt hover:text-cream"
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
                      <p className="text-sm text-ink/60 py-8 text-center">No obligations extracted from this dossier.</p>
                    ) : (
                      doc.obligations.map((ob) => (
                        <div key={ob.id} className="rounded-sm border border-ink/15 p-4 bg-pure space-y-2 shadow-sm">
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
                              <span className="text-[11px] text-ink/45 font-mono">Ongoing</span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-ink">{ob.action}</p>
                          {ob.consequence && (
                            <p className="text-xs text-ink/70"><strong>Consequence:</strong> {ob.consequence}</p>
                          )}
                          <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
                            {ob.clause_id ? (
                              <button
                                onClick={() => jumpToSource(ob.clause_id, ob.source_quote)}
                                className="text-xs font-semibold text-cobalt hover:underline"
                              >
                                Highlight §{ob.clause_number} (p.{ob.clause_page || 1})
                              </button>
                            ) : <span />}
                            <button
                              onClick={() => handleDraft(ob.id, ob.action)}
                              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-cobalt text-cream hover:bg-cobalt/90"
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
                      <p className="text-sm text-ink/60 py-8 text-center">No review flags detected.</p>
                    ) : (
                      doc.flags.map((fl) => (
                        <div
                          key={fl.id}
                          className={`rounded-sm border p-4 space-y-2 ${
                            fl.resolved ? "border-ink/10 bg-mist/60 opacity-65" : fl.category === "security" ? "border-crimson bg-crimson/10" : "border-crimson/50 bg-pure"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {fl.category === "security" ? (
                                <ShieldAlert className="h-4 w-4 text-crimson" />
                              ) : (
                                <AlertTriangle className="h-4 w-4 text-crimson" />
                              )}
                              <StatusBadge label={fl.category.toUpperCase()} tone="overdue" />
                              <StatusBadge label={`severity: ${fl.severity}`} tone="neutral" />
                            </div>
                            <button
                              onClick={() => handleResolveFlag(fl.id, !fl.resolved)}
                              className="text-xs font-semibold px-2.5 py-1 rounded-sm border border-ink/20 hover:bg-ink/5"
                            >
                              {fl.resolved ? "Reopen" : "Resolve"}
                            </button>
                          </div>
                          <p className="text-sm text-ink">{fl.reason}</p>
                          {fl.clause_id && (
                            <button
                              onClick={() => jumpToSource(fl.clause_id, null)}
                              className="text-xs font-semibold text-cobalt hover:underline"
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
                  <div className="space-y-4">
                    <div className="p-4 rounded-sm bg-mauve/35 border border-ink/15 space-y-2">
                      <h2 className="font-doc text-xl font-semibold text-ink">Linked Family: {doc.family_name}</h2>
                      <div className="space-y-2">
                        {doc.family_documents.map((fd) => (
                          <Link
                            key={fd.id}
                            href={`/contracts/${fd.id}`}
                            className={`flex items-center justify-between p-2.5 rounded-sm border text-sm ${
                              fd.id === doc.id ? "border-ink bg-pure font-semibold" : "border-ink/15 bg-pure/60 hover:bg-pure"
                            }`}
                          >
                            <div>
                              <div className="text-ink">{fd.title}</div>
                              <div className="text-[11px] font-mono text-ink/55">{fd.filename}</div>
                            </div>
                            <StatusBadge label={`${fd.doc_type} · v${fd.version}`} tone={fd.id === doc.id ? "action" : "neutral"} />
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-sm bg-mustard/60 border border-ink/20 text-xs space-y-1">
                      <div className="font-bold uppercase tracking-wider mb-1">Archival Receipt</div>
                      <p><strong>Extraction mode:</strong> {doc.extraction_mode}</p>
                      <p><strong>Verification rule:</strong> Every displayed non-null fact quote was matched verbatim against the document text.</p>
                      <p><strong>Dates &amp; money:</strong> Calculated strictly in Python.</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Vertical colored right-edge binder index tabs matching Fragments video! */}
          <div className="hidden xl:flex flex-col gap-2 pl-2 pt-8 shrink-0">
            {BINDER_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-9 py-4 rounded-r-md font-doc text-xs font-semibold tracking-wider transition-transform ${
                  tab === t.id ? "translate-x-1 shadow-lg" : "opacity-80 hover:opacity-100"
                }`}
                style={{
                  backgroundColor: t.color,
                  color: t.text,
                  writingMode: "vertical-rl",
                  textOrientation: "mixed",
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {draft && <DraftModal draft={draft} onClose={() => setDraft(null)} />}
    </AppShell>
  );
}
