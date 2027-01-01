"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { Obligation } from "@/lib/types";

export default function TimelinePage() {
  const [items, setItems] = useState<Obligation[]>([]);
  const [loading, setLoading] = useState(true);
  const [teamFilter, setTeamFilter] = useState("All");

  useEffect(() => {
    api
      .listObligations()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const dated = items.filter((o) => o.due_date !== null);
  const teams = ["All", ...Array.from(new Set(dated.map((o) => o.team))).sort()];
  const filtered = teamFilter === "All" ? dated : dated.filter((o) => o.team === teamFilter);

  const byMonth = new Map<string, Obligation[]>();
  for (const ob of filtered) {
    const key = ob.due_date!.slice(0, 7); // YYYY-MM
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(ob);
  }

  const formatMonth = (ym: string) => {
    const [y, m] = ym.split("-");
    const d = new Date(Number(y), Number(m) - 1, 1);
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-doc text-3xl font-semibold text-ink">Obligation &amp; Renewal Timeline</h1>
            <p className="text-sm text-ink/65 mt-1">
              Last safe dates to act (notice deadlines computed in Python), not only contract expiration.
            </p>
          </div>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-ink/15 text-sm bg-paper"
          >
            {teams.map((t) => (
              <option key={t} value={t}>{t === "All" ? "All teams" : t}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading timeline...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink/20 py-14 text-center text-sm text-ink/60">
            No dated obligations yet. Upload a contract or load samples from the Contracts Library.
          </div>
        ) : (
          <div className="space-y-6">
            {Array.from(byMonth.entries()).map(([month, list]) => (
              <section key={month} className="space-y-3">
                <h2 className="font-doc text-xl font-semibold flex items-center gap-2 text-ink border-b border-mist pb-1.5">
                  <Calendar className="h-4 w-4 text-action" />
                  {formatMonth(month)}
                </h2>
                <div className="space-y-2.5 pl-4 border-l-2 border-mist">
                  {list.map((ob) => (
                    <div key={ob.id} className="relative rounded-lg border border-ink/10 p-4 bg-paper">
                      <span
                        className={`absolute -left-[23px] top-5 h-3 w-3 rounded-full border-2 border-paper ${
                          ob.urgency === "overdue" ? "bg-overdue" : ob.urgency === "due_soon" ? "bg-source" : "bg-action"
                        }`}
                      />
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <StatusBadge label={ob.due_date!} tone={ob.urgency === "overdue" ? "overdue" : ob.urgency === "due_soon" ? "source" : "action"} />
                            <StatusBadge label={ob.team} tone="neutral" />
                            <StatusBadge label={ob.party === "us" ? "We owe" : "They owe"} tone="neutral" />
                          </div>
                          <p className="text-sm font-medium text-ink">{ob.action}</p>
                          {ob.consequence && <p className="text-xs text-ink/65">{ob.consequence}</p>}
                        </div>
                        <Link href={`/contracts/${ob.document_id}`} className="text-xs font-medium text-action hover:underline whitespace-nowrap">
                          {ob.document_title} {ob.clause_number ? `· §${ob.clause_number}` : ""}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
