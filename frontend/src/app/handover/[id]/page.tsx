"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Printer, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api, formatFieldLabel } from "@/lib/api";
import type { HandoverData } from "@/lib/types";

export default function HandoverPage() {
  const params = useParams<{ id: string }>();
  const docId = Number(params.id);

  const [team, setTeam] = useState("All");
  const [data, setData] = useState<HandoverData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = (t: string) => {
    setLoading(true);
    api
      .getHandover(docId, t)
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(team);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId, team]);

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link href={`/contracts/${docId}`} className="inline-flex items-center gap-1 text-xs text-ink/60 hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Contract
          </Link>
          <div className="flex items-center gap-2">
            <select
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-1.5 rounded border border-ink/20 bg-paper text-sm"
            >
              <option value="All">All teams</option>
              {data?.available_teams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-ink text-paper text-sm font-medium hover:bg-ink/90"
            >
              <Printer className="h-4 w-4" /> Print / Save PDF
            </button>
          </div>
        </div>

        {loading || !data ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Building handover card...
          </div>
        ) : (
          <article className="rounded-xl border border-ink/20 bg-paper p-8 space-y-6 print:border-0 print:p-0">
            <header className="border-b border-ink/15 pb-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-action">
                  ContractLens · One-Page Team Handover Card
                </div>
                <h1 className="font-doc text-3xl font-semibold text-ink mt-1">{data.family_name}</h1>
                <p className="text-sm text-ink/70 mt-0.5">
                  Counterparty: <strong>{data.counterparty}</strong> · Team view: <strong>{data.selected_team}</strong>
                </p>
              </div>
              <StatusBadge label={`${data.open_flag_count} open flag(s)`} tone={data.open_flag_count > 0 ? "overdue" : "ok"} />
            </header>

            <div className="grid md:grid-cols-2 gap-6">
              <section className="space-y-2.5">
                <h2 className="font-doc text-xl font-semibold text-ink">What we owe</h2>
                {data.we_owe.length === 0 ? (
                  <p className="text-sm text-ink/50 italic">No obligations assigned to this team.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.we_owe.map((o) => (
                      <li key={o.id} className="p-3 rounded border border-mist text-sm space-y-1">
                        <div className="font-medium text-ink">{o.action}</div>
                        <div className="text-xs text-ink/60">
                          {o.due_date ? `Due: ${o.due_date}` : "Ongoing"} · Team: {o.team}
                          {o.clause_number ? ` · Clause ${o.clause_number}` : ""}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-2.5">
                <h2 className="font-doc text-xl font-semibold text-ink">What they owe</h2>
                {data.they_owe.length === 0 ? (
                  <p className="text-sm text-ink/50 italic">No vendor obligations for this team.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.they_owe.map((o) => (
                      <li key={o.id} className="p-3 rounded border border-mist text-sm space-y-1">
                        <div className="font-medium text-ink">{o.action}</div>
                        <div className="text-xs text-ink/60">
                          {o.due_date ? `Due: ${o.due_date}` : "Ongoing"} · Team: {o.team}
                          {o.clause_number ? ` · Clause ${o.clause_number}` : ""}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-mist">
              <section className="space-y-2.5">
                <h2 className="font-doc text-xl font-semibold text-ink">Money</h2>
                {data.money.length === 0 ? (
                  <p className="text-sm text-ink/50 italic">No monetary facts recorded.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.money.map((m, i) => (
                      <li key={i} className="p-3 rounded bg-mist/40 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink">{m.label}</span>
                          {m.amount_formatted && <span className="font-doc font-semibold text-action">{m.amount_formatted}</span>}
                        </div>
                        <p className="text-xs text-ink/70 mt-1">{m.summary}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="space-y-2.5">
                <h2 className="font-doc text-xl font-semibold text-ink">Key Dates</h2>
                {data.key_dates.length === 0 ? (
                  <p className="text-sm text-ink/50 italic">No key dates extracted.</p>
                ) : (
                  <ul className="space-y-2">
                    {data.key_dates.map((kd, i) => (
                      <li key={i} className="flex items-start justify-between gap-3 p-2.5 rounded border border-mist text-sm">
                        <span className="text-ink/80">{formatFieldLabel(kd.field)}</span>
                        <span className="font-medium text-ink whitespace-nowrap">{kd.value}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <footer className="pt-4 border-t border-mist text-[11px] text-ink/50">
              Generated by ContractLens from verified source clauses. Not legal advice. Confirm before acting.
            </footer>
          </article>
        )}
      </div>
    </AppShell>
  );
}
