"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, GitCompare, AlertTriangle, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { CompareResult, DocumentDetail } from "@/lib/types";

export default function ComparePage() {
  const params = useParams<{ id: string }>();
  const docId = Number(params.id);

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    api
      .getContract(docId)
      .then((d) => {
        setDoc(d);
        const other = d.family_documents.find((fd) => fd.id !== d.id);
        if (other) setTargetId(other.id);
      })
      .finally(() => setLoading(false));
  }, [docId]);

  const runCompare = async (tId: number) => {
    setComparing(true);
    try {
      const res = await api.compareContracts(docId, tId);
      setResult(res);
    } finally {
      setComparing(false);
    }
  };

  useEffect(() => {
    if (doc && targetId) runCompare(targetId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, doc?.id]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href={`/contracts/${docId}`} className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-ink mb-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Contract
          </Link>
          <h1 className="font-doc text-3xl font-semibold text-ink">Compare Versions &amp; Detect Conflicts</h1>
          <p className="text-sm text-ink/65 mt-1">
            Clause-level diff and business impact between agreements, amendments, and SOWs.
          </p>
        </div>

        {loading || !doc ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading family documents...
          </div>
        ) : doc.family_documents.length < 2 ? (
          <div className="rounded-lg border border-dashed border-ink/25 p-10 text-center text-sm text-ink/65">
            Upload an amendment or SOW linked to <strong>{doc.family_name}</strong> to compare versions.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 p-4 rounded-lg bg-mist/50 border border-mist">
              <div className="text-sm">
                <span className="text-ink/60 mr-1.5">Base:</span>
                <strong>{doc.title}</strong>
              </div>
              <GitCompare className="h-4 w-4 text-ink/40" />
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink/60">Compare with:</span>
                <select
                  value={targetId || ""}
                  onChange={(e) => setTargetId(Number(e.target.value))}
                  className="px-3 py-1.5 rounded border border-ink/20 bg-paper text-sm"
                >
                  {doc.family_documents
                    .filter((fd) => fd.id !== doc.id)
                    .map((fd) => (
                      <option key={fd.id} value={fd.id}>
                        {fd.title} ({fd.doc_type})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {comparing ? (
              <div className="py-12 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Comparing clauses...
              </div>
            ) : result ? (
              <div className="space-y-6">
                <div className="p-4 rounded-lg border border-action/30 bg-[#EEF2FF]/60 text-sm text-ink">
                  <div className="text-xs font-semibold text-action uppercase mb-1">Summary ({result.summary_mode})</div>
                  {result.summary}
                </div>

                {/* Conflicts */}
                <section className="space-y-3">
                  <h2 className="font-doc text-xl font-semibold flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-overdue" />
                    Business Conflicts &amp; Changes ({result.conflicts.length})
                  </h2>
                  {result.conflicts.length === 0 ? (
                    <p className="text-sm text-ink/60">No major topic conflicts detected.</p>
                  ) : (
                    result.conflicts.map((c, idx) => (
                      <div key={idx} className="rounded-lg border border-[#FECDCA] bg-paper overflow-hidden">
                        <div className="px-4 py-2.5 bg-[#FEE4E2]/40 border-b border-[#FECDCA] flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-ink">{c.topic}</span>
                          <StatusBadge label={`severity: ${c.severity}`} tone="overdue" />
                        </div>
                        <div className="p-4 space-y-3">
                          <p className="text-sm font-medium text-action">{c.business_effect}</p>
                          <div className="grid md:grid-cols-2 gap-3 text-xs font-doc">
                            <div className="p-3 rounded bg-mist/40 border border-mist">
                              <div className="font-ui font-semibold text-ink/65 mb-1">
                                {result.base_document.title} · Clause {c.base_clause}
                              </div>
                              <p>{c.base_excerpt}</p>
                            </div>
                            <div className="p-3 rounded bg-source/20 border border-[#E5C93C]">
                              <div className="font-ui font-semibold text-ink mb-1">
                                {result.target_document.title} · Clause {c.target_clause}
                              </div>
                              <p>{c.target_excerpt}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </section>

                {/* Raw clause diff */}
                <section className="space-y-3">
                  <h2 className="font-doc text-xl font-semibold">Clause-level Differences ({result.changes.length})</h2>
                  <div className="space-y-3">
                    {result.changes.map((ch, idx) => (
                      <div key={idx} className="rounded-lg border border-ink/10 p-4 bg-paper space-y-2">
                        <div className="flex items-center gap-2">
                          <StatusBadge label={ch.change_type.toUpperCase()} tone={ch.change_type === "added" ? "ok" : "source"} />
                          <span className="text-sm font-semibold">
                            Clause {ch.clause_number}{ch.heading ? ` — ${ch.heading}` : ""}
                          </span>
                        </div>
                        <div className="grid md:grid-cols-2 gap-3 text-xs font-doc">
                          <div className="p-3 rounded bg-mist/40 border border-mist">
                            <div className="font-ui font-semibold text-ink/60 mb-1">Base</div>
                            <p>{ch.base_text || "(Not present in base document)"}</p>
                          </div>
                          <div className="p-3 rounded bg-mist/40 border border-mist">
                            <div className="font-ui font-semibold text-ink/60 mb-1">Target</div>
                            <p>{ch.target_text}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            ) : null}
          </>
        )}
      </div>
    </AppShell>
  );
}
