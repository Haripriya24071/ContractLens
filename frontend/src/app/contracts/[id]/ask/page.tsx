"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, Calculator, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { AskResult } from "@/lib/types";

const SUGGESTED_QUESTIONS = [
  "Can we terminate early, and what would it cost?",
  "What is the auto-renewal notice period?",
  "What is the uptime SLA and service credit?",
  "What is the warranty period for hardware devices?",
];

export default function AskPage() {
  const params = useParams<{ id: string }>();
  const docId = Number(params.id);

  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<AskResult[]>([]);
  const [asking, setAsking] = useState(false);

  // What-if termination simulator (Python math)
  const [termDate, setTermDate] = useState("2027-03-15");
  const [whatIfResult, setWhatIfResult] = useState<{
    termination_date: string;
    computable: boolean;
    monthly_fee_formatted?: string;
    penalty_months?: number;
    early_termination_fee_formatted?: string;
    sources?: string[];
    message?: string;
    note?: string;
  } | null>(null);

  const submitQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setAsking(true);
    try {
      const res = await api.askContract(docId, trimmed);
      setHistory((prev) => [res, ...prev]);
      setQuestion("");
    } finally {
      setAsking(false);
    }
  };

  const runWhatIf = async () => {
    const res = await api.whatIfTerminate(docId, termDate);
    setWhatIfResult(res);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Link href={`/contracts/${docId}`} className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-ink mb-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Contract
          </Link>
          <h1 className="font-doc text-3xl font-semibold text-ink">Ask this contract family</h1>
          <p className="text-sm text-ink/65 mt-1">
            Answers cite exact source clauses — or explicitly say the contract does not say.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Chat / Q&A */}
          <div className="lg:col-span-8 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuestion(question);
              }}
              className="flex gap-2"
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about renewal, payment terms, early termination, SLA..."
                className="flex-1 rounded-md border border-ink/20 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-action"
              />
              <button
                type="submit"
                disabled={asking}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-action text-paper text-sm font-medium hover:bg-action/90 disabled:opacity-50"
              >
                {asking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Ask
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((sq) => (
                <button
                  key={sq}
                  onClick={() => submitQuestion(sq)}
                  className="text-xs px-3 py-1.5 rounded-full border border-ink/15 bg-mist/40 hover:bg-mist transition-colors"
                >
                  {sq}
                </button>
              ))}
            </div>

            <div className="space-y-4 pt-2">
              {history.map((item, idx) => (
                <div key={idx} className="rounded-lg border border-ink/10 p-5 bg-paper space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-ink">{item.question}</p>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge label={item.answer_mode} tone="action" />
                      <StatusBadge label={item.found ? "Cited" : "Not stated"} tone={item.found ? "source" : "neutral"} />
                    </div>
                  </div>
                  <p className="text-sm text-ink/90 whitespace-pre-line leading-relaxed">{item.answer}</p>
                  {item.citations.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-mist">
                      <div className="text-[11px] font-semibold uppercase text-ink/55">Cited source clauses</div>
                      {item.citations.map((c, ci) => (
                        <Link
                          key={ci}
                          href={`/contracts/${c.document_id}`}
                          className="block p-2.5 rounded bg-mist/40 hover:bg-source/20 border border-mist text-xs"
                        >
                          <div className="font-semibold text-action mb-0.5">
                            {c.document_title} · Clause {c.clause_number} (Page {c.page})
                          </div>
                          <p className="font-doc text-ink/85">
                            <mark className="source-highlight">{c.quote}</mark>
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* What-If Simulator (Stretch #6 — deterministic Python!) */}
          <aside className="lg:col-span-4 rounded-lg border border-ink/15 bg-mist/30 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-action" />
              <h2 className="font-semibold text-sm">What-if Early Termination</h2>
            </div>
            <p className="text-xs text-ink/65">
              Calculated strictly in Python from the prevailing monthly fee across this contract family.
            </p>
            <div className="flex gap-2">
              <input
                type="date"
                value={termDate}
                onChange={(e) => setTermDate(e.target.value)}
                className="flex-1 rounded border border-ink/20 bg-paper px-2.5 py-1.5 text-sm"
              />
              <button
                onClick={runWhatIf}
                className="px-3 py-1.5 rounded bg-ink text-paper text-xs font-medium hover:bg-ink/90"
              >
                Calculate
              </button>
            </div>
            {whatIfResult && (
              <div className="p-3 rounded bg-paper border border-mist text-xs space-y-1.5">
                {whatIfResult.computable ? (
                  <>
                    <div className="text-ink/60">Estimated early termination fee</div>
                    <div className="font-doc text-2xl font-semibold text-ink">
                      {whatIfResult.early_termination_fee_formatted}
                    </div>
                    <div className="text-ink/70">
                      {whatIfResult.monthly_fee_formatted}/mo × {whatIfResult.penalty_months} months
                    </div>
                    <div className="text-[11px] text-ink/50 pt-1">
                      Sources: {whatIfResult.sources?.join(" · ")}
                    </div>
                  </>
                ) : (
                  <p className="text-ink/70">{whatIfResult.message}</p>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
