"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Check, FileSignature, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DraftModal } from "@/components/DraftModal";
import { API_URL, api, formatFieldLabel } from "@/lib/api";
import type { DocumentDetail, DraftResponse } from "@/lib/types";

type Tab = "facts" | "obligations" | "flags" | "clauses" | "summary";

const RIGHT_TABS: { id: Tab; label: string; color: string; text: string }[] = [
  { id: "facts", label: "Facts", color: "#A61C34", text: "#EFECE4" },
  { id: "obligations", label: "Obligations", color: "#1C34A6", text: "#EFECE4" },
  { id: "flags", label: "Flags", color: "#5B28A6", text: "#EFECE4" },
  { id: "clauses", label: "Clauses", color: "#C26B91", text: "#1A1918" },
  { id: "summary", label: "Summary", color: "#F2CE47", text: "#1A1918" },
];

export default function ContractDetailPage() {
  const params = useParams<{ id: string }>();
  const docId = Number(params.id);

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("facts");
  const [activeClauseId, setActiveClauseId] = useState<number | null>(null);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftResponse | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setDoc(await api.getContract(docId));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (docId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId]);

  const jumpToClause = (clauseId: number | null, quote: string | null) => {
    setActiveClauseId(clauseId);
    setActiveQuote(quote);
    setTab("clauses");
    if (clauseId) {
      setTimeout(() => {
        document.getElementById(`clause-${clauseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    }
  };

  const renderHighlighted = (text: string, isActive: boolean) => {
    if (!isActive || !activeQuote) return text;
    const idx = text.toLowerCase().indexOf(activeQuote.toLowerCase().slice(0, 60));
    if (idx === -1) return <mark className="source-highlight">{text}</mark>;
    const end = Math.min(text.length, idx + activeQuote.length);
    return (
      <>
        {text.slice(0, idx)}
        <mark className="source-highlight">{text.slice(idx, end)}</mark>
        {text.slice(end)}
      </>
    );
  };

  const handleDraft = async (obligationId: number, actionText: string) => {
    const type = actionText.toLowerCase().includes("non-renewal")
      ? "non_renewal"
      : actionText.toLowerCase().includes("terminat")
      ? "termination"
      : actionText.toLowerCase().includes("credit")
      ? "credit_claim"
      : "general";
    setDraft(await api.draftNotice(obligationId, type));
  };

  if (loading || !doc) {
    return (
      <AppShell dark>
        <div className="py-24 text-center text-xs text-cream/60 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-mustard" /> Opening binder File #{String(docId).padStart(3, "0")}...
        </div>
      </AppShell>
    );
  }

  const openFlags = doc.flags.filter((f) => !f.resolved);
  const expFact = doc.facts.find((f) => f.field === "expiration_date");
  const effFact = doc.facts.find((f) => f.field === "effective_date");
  const renewalFact = doc.facts.find((f) => f.field === "renewal_terms");
  const nextOb = doc.obligations.find((o) => o.due_date);

  return (
    <AppShell dark>
      <div className="max-w-6xl mx-auto px-5 py-8 space-y-6">
        {/* Exact Fragments Breadcrumb + Giant File Header (frame 00:12) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] text-cream/45">
              <Link href="/contracts" className="hover:text-cream">Unindexed Materials</Link> /{" "}
              <Link href="/contracts" className="hover:text-cream">Contracts</Link> /{" "}
              File #{String(doc.id).padStart(3, "0")}
            </div>
            <h1 className="font-doc text-5xl sm:text-6xl font-normal tracking-tight text-cream">
              File #{String(doc.id).padStart(3, "0")}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-cream/70">
            <a href={`${API_URL}/contracts/${doc.id}/file`} target="_blank" rel="noreferrer" className="hover:text-mustard">
              Original file
            </a>
            <span>·</span>
            <Link href={`/contracts/${doc.id}/compare`} className="hover:text-mustard">Compare</Link>
            <span>·</span>
            <Link href={`/contracts/${doc.id}/ask`} className="hover:text-mustard">Ask</Link>
            <span>·</span>
            <Link href={`/handover/${doc.id}`} className="hover:text-mustard">Handover card</Link>
          </div>
        </div>

        {/* EXACT OPEN BINDER COMPOSITION (fragments-animation.mp4 00:06 - 00:12) */}
        <div className="relative flex items-stretch">
          <div className="flex-1 grid lg:grid-cols-2 rounded-sm overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)] border border-white/10">
            {/* LEFT PAGE: Deep Cobalt Binder with Mauve "Excerpt A" Card + Tilted Mustard "RECEIPT" Slip + Circular Stamp */}
            <div className="relative bg-cobalt p-6 sm:p-8 flex flex-col justify-between min-h-[620px] border-r-2 border-cream/75 overflow-hidden">
              {/* Mauve Excerpt Card (exact inspo!) */}
              <div className="relative z-10 bg-mauve text-ink p-6 shadow-xl rounded-[1px] rotate-[-1.2deg] max-w-[92%]">
                <div className="text-[10px] font-mono uppercase tracking-widest opacity-70 mb-2">
                  {doc.title} · {doc.doc_type.toUpperCase()}
                </div>
                <h2 className="font-doc italic text-4xl font-normal mb-4 leading-none">
                  Excerpt A
                </h2>
                <p className="font-doc text-[13px] leading-relaxed text-ink/90">
                  {renewalFact?.source_quote || doc.clauses[0]?.text || "No excerpt extracted."}
                </p>
              </div>

              {/* Tilted Mustard Receipt Slip pinned with subtle paperclip (exact inspo!) */}
              <div className="relative z-20 self-end mt-6 bg-mustard text-ink p-5 shadow-2xl w-[260px] rotate-[2deg] border border-ink/20">
                {/* Tiny paperclip svg */}
                <svg viewBox="0 0 24 44" className="w-5 h-9 absolute -top-4 right-8 text-ink/60" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 12v22a6 6 0 1 1-12 0V10a4 4 0 1 1 8 0v22a2 2 0 1 1-4 0V14" />
                </svg>
                <div className="text-center border-b border-dashed border-ink/40 pb-2 mb-3">
                  <div className="font-mono font-bold text-lg tracking-widest">RECEIPT</div>
                  <div className="font-mono text-[9px] uppercase opacity-70">Calculated in Python · No LLM math</div>
                </div>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span>Effective:</span>
                    <strong>{effFact?.value || "Not found"}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Expiry:</span>
                    <strong>{expFact?.value || "Not found"}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Next deadline:</span>
                    <strong>{nextOb?.due_date || "None"}</strong>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-ink/35 pt-1.5">
                    <span>Open flags:</span>
                    <strong>{openFlags.length}</strong>
                  </div>
                </div>
              </div>

              {/* Circular rubber stamp badge at bottom-right (exact inspo!) */}
              <div className="relative z-10 flex items-center justify-between pt-4">
                <span className="font-mono text-[10px] text-cream/70">mode: {doc.extraction_mode}</span>
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-ink/60 text-ink/80 font-mono font-bold text-[10px] uppercase tracking-wider rotate-[-12deg] bg-mustard/80">
                  {openFlags.length > 0 ? "Review" : "Verified"}
                </span>
              </div>
            </div>

            {/* RIGHT PAGE: Punched Archival Cream Sheet (EXACT binder holes down left margin!) */}
            <div className="relative bg-cream text-ink flex min-h-[620px]">
              {/* Punched holes strip */}
              <div className="w-10 shrink-0 binder-holes bg-[#E5E0D5] border-r border-ink/10" />

              <div className="flex-1 min-w-0 p-6 sm:p-8 flex flex-col">
                {/* Top-right boxed File stamp */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <h2 className="font-doc italic text-4xl sm:text-5xl font-normal text-ink leading-none">
                    {tab === "flags"
                      ? openFlags.length > 0 ? "Unverified" : "Cleared"
                      : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </h2>
                  <span className="font-mono text-[10px] uppercase border border-ink/40 px-2 py-0.5 shrink-0">
                    File #{String(doc.id).padStart(3, "0")}
                  </span>
                </div>

                {/* Inline tab strip for smaller screens */}
                <div className="flex xl:hidden flex-wrap gap-1.5 pb-4 mb-4 border-b border-ink/15">
                  {RIGHT_TABS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`px-2.5 py-1 text-xs font-doc ${tab === t.id ? "font-bold underline" : "opacity-65"}`}
                      style={{ backgroundColor: t.color, color: t.text }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto max-h-[500px] pr-1 space-y-4 font-doc text-sm leading-relaxed">
                  {tab === "facts" &&
                    doc.facts.map((f) => (
                      <div key={f.id} className="pb-3.5 border-b border-ink/15 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 font-ui">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-ink/60">
                            {formatFieldLabel(f.field)}
                          </span>
                          <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 ${f.value === null ? "bg-mist text-ink/55" : f.verified ? "bg-mustard text-ink" : "bg-crimson text-cream"}`}>
                            {f.value === null ? "Not found" : f.verified ? "Verified" : "Unverified"}
                          </span>
                        </div>
                        <p className="text-ink font-medium">{f.value || "This contract doesn't state this field."}</p>
                        <div className="flex items-center gap-3 font-ui text-[11px]">
                          {f.source_quote && (
                            <button
                              onClick={() => jumpToClause(f.clause_id, f.source_quote)}
                              className="text-cobalt font-semibold hover:underline"
                            >
                              Show source (§{f.clause_number})
                            </button>
                          )}
                          {f.value && (
                            <button
                              onClick={async () => {
                                await api.patchFact(f.id, { confirmed: !f.confirmed });
                                await load();
                              }}
                              className="inline-flex items-center gap-1 text-ink/70 hover:text-ink"
                            >
                              <Check className="h-3 w-3" /> {f.confirmed ? "Confirmed" : "Confirm"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                  {tab === "obligations" &&
                    doc.obligations.map((ob) => (
                      <div key={ob.id} className="pb-3.5 border-b border-ink/15 space-y-1.5">
                        <div className="flex items-center justify-between font-ui text-[10px]">
                          <span className="uppercase font-bold text-cobalt">
                            {ob.party === "us" ? "We owe" : "They owe"} · {ob.team}
                          </span>
                          {ob.due_date && (
                            <span className={`font-mono px-1.5 py-0.5 ${ob.urgency === "overdue" ? "bg-crimson text-cream" : "bg-mustard text-ink"}`}>
                              {ob.due_date}
                            </span>
                          )}
                        </div>
                        <p className="text-ink font-medium">{ob.action}</p>
                        {ob.consequence && <p className="text-xs text-ink/70 font-ui">If missed: {ob.consequence}</p>}
                        <div className="flex items-center justify-between font-ui text-[11px] pt-1">
                          {ob.clause_id ? (
                            <button onClick={() => jumpToClause(ob.clause_id, ob.source_quote)} className="text-cobalt font-semibold hover:underline">
                              Highlight §{ob.clause_number}
                            </button>
                          ) : <span />}
                          <button
                            onClick={() => handleDraft(ob.id, ob.action)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-cobalt text-cream font-semibold hover:bg-cobalt/90"
                          >
                            <FileSignature className="h-3 w-3" /> Draft notice
                          </button>
                        </div>
                      </div>
                    ))}

                  {tab === "flags" &&
                    (doc.flags.length === 0 ? (
                      <p className="italic text-ink/55">No review flags detected.</p>
                    ) : (
                      doc.flags.map((fl) => (
                        <div key={fl.id} className={`pb-3.5 border-b border-ink/15 space-y-1 ${fl.resolved ? "opacity-50" : ""}`}>
                          <div className="flex items-center justify-between font-ui text-[10px]">
                            <span className="uppercase font-bold text-crimson">{fl.category} · {fl.severity}</span>
                            <button
                              onClick={async () => {
                                await api.patchFlag(fl.id, !fl.resolved);
                                await load();
                              }}
                              className="underline text-ink/70"
                            >
                              {fl.resolved ? "Reopen" : "Resolve"}
                            </button>
                          </div>
                          <p className="text-ink">{fl.reason}</p>
                          {fl.clause_id && (
                            <button onClick={() => jumpToClause(fl.clause_id, null)} className="font-ui text-[11px] text-cobalt font-semibold hover:underline">
                              Jump to §{fl.clause_number}
                            </button>
                          )}
                        </div>
                      ))
                    ))}

                  {tab === "clauses" &&
                    doc.clauses.map((c) => {
                      const active = activeClauseId === c.id;
                      return (
                        <div
                          key={c.id}
                          id={`clause-${c.id}`}
                          className={`p-2.5 border-b border-ink/10 ${active ? "bg-mustard/25" : ""}`}
                        >
                          <div className="font-ui text-[10px] uppercase tracking-wider text-ink/55 mb-1">
                            Clause {c.number}{c.heading ? ` — ${c.heading}` : ""} · p.{c.page}
                          </div>
                          <p className="text-ink/90">{renderHighlighted(c.text, active)}</p>
                        </div>
                      );
                    })}

                  {tab === "summary" && (
                    <div className="space-y-3">
                      <p className="text-ink/85">
                        Family: <strong>{doc.family_name}</strong> ({doc.family_documents.length} linked documents).
                      </p>
                      <div className="space-y-2 font-ui text-xs">
                        {doc.family_documents.map((fd) => (
                          <Link
                            key={fd.id}
                            href={`/contracts/${fd.id}`}
                            className={`flex items-center justify-between p-2.5 border ${fd.id === doc.id ? "border-ink bg-mustard/30 font-semibold" : "border-ink/15 hover:bg-ink/5"}`}
                          >
                            <span>{fd.title}</span>
                            <span className="font-mono uppercase text-[10px]">{fd.doc_type} v{fd.version}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* EXACT VERTICAL COLORED RIGHT-EDGE BINDER INDEX TABS (fragments-animation.mp4 00:06 - 00:12) */}
          <div className="hidden xl:flex flex-col pt-10 shrink-0">
            {RIGHT_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-10 py-6 font-doc text-sm tracking-wide rounded-r-sm transition-transform ${
                  tab === t.id ? "translate-x-1 shadow-xl font-semibold" : "opacity-85 hover:opacity-100"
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
