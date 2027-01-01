"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Clock, FileSignature, Loader2, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { DraftModal } from "@/components/DraftModal";
import { api } from "@/lib/api";
import type { DraftResponse, InboxData, Obligation } from "@/lib/types";

export default function InboxPage() {
  const [data, setData] = useState<InboxData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [snoozeDate, setSnoozeDate] = useState<Record<number, string>>({});
  const [ownerInput, setOwnerInput] = useState<Record<number, string>>({});

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.getInbox());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inbox.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markDone = async (ob: Obligation) => {
    setActionError(null);
    await api.patchObligation(ob.id, { status: ob.status === "done" ? "open" : "done" });
    await load();
  };

  const snooze = async (ob: Obligation) => {
    setActionError(null);
    const chosen = snoozeDate[ob.id];
    if (!chosen) return;
    try {
      await api.patchObligation(ob.id, { snoozed_until: chosen });
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Cannot snooze past deadline.");
    }
  };

  const assignOwner = async (ob: Obligation) => {
    const val = (ownerInput[ob.id] || "").trim();
    if (!val) return;
    await api.patchObligation(ob.id, { owner: val });
    await load();
  };

  const openDraft = async (ob: Obligation) => {
    const type = ob.action.toLowerCase().includes("non-renewal")
      ? "non_renewal"
      : ob.action.toLowerCase().includes("terminat")
      ? "termination"
      : ob.action.toLowerCase().includes("sla") || ob.action.toLowerCase().includes("credit")
      ? "credit_claim"
      : "general";
    setDraft(await api.draftNotice(ob.id, type));
  };

  const renderSection = (title: string, items: Obligation[], tone: "overdue" | "source" | "neutral" | "ok") => (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2">
        <h2 className="font-doc text-xl font-semibold text-ink">{title}</h2>
        <StatusBadge label={String(items.length)} tone={tone} />
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-ink/50 italic pl-1">Nothing here.</p>
      ) : (
        <div className="space-y-3">
          {items.map((ob) => (
            <div
              key={ob.id}
              className={`rounded-lg border p-4 bg-paper space-y-2.5 ${
                tone === "overdue" ? "border-[#FECDCA] bg-[#FEE4E2]/25" : "border-ink/10"
              }`}
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="space-y-1 flex-1 min-w-[240px]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <StatusBadge label={ob.party === "us" ? "We owe" : "They owe"} tone={ob.party === "us" ? "action" : "neutral"} />
                    <StatusBadge label={ob.team} tone="neutral" />
                    {ob.owner && <StatusBadge label={`Owner: ${ob.owner}`} tone="ok" />}
                    {!ob.verified && <StatusBadge label="Needs review" tone="overdue" />}
                  </div>
                  <p className="text-sm font-semibold text-ink">{ob.action}</p>
                  {ob.consequence && (
                    <p className="text-xs text-ink/70"><strong>If missed:</strong> {ob.consequence}</p>
                  )}
                  <div className="text-xs text-ink/55">
                    <Link href={`/contracts/${ob.document_id}`} className="text-action hover:underline font-medium">
                      {ob.document_title || `Contract #${ob.document_id}`}
                    </Link>
                    {ob.clause_number && ` · Clause ${ob.clause_number}`}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {ob.due_date ? (
                    <StatusBadge
                      label={ob.due_date}
                      tone={tone === "overdue" ? "overdue" : tone === "source" ? "source" : "neutral"}
                    />
                  ) : (
                    <span className="text-xs text-ink/45">No fixed date</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-mist">
                <button
                  onClick={() => markDone(ob)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border border-ink/20 hover:bg-mist"
                >
                  <Check className="h-3.5 w-3.5" />
                  {ob.status === "done" ? "Reopen" : "Mark done"}
                </button>
                <button
                  onClick={() => openDraft(ob)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-action text-paper hover:bg-action/90"
                >
                  <FileSignature className="h-3.5 w-3.5" /> Draft notice
                </button>
                {ob.status !== "done" && (
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="date"
                      value={snoozeDate[ob.id] || ""}
                      max={ob.due_date || undefined}
                      onChange={(e) => setSnoozeDate((s) => ({ ...s, [ob.id]: e.target.value }))}
                      className="text-xs border border-ink/20 rounded px-2 py-1"
                    />
                    <button
                      onClick={() => snooze(ob)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs border border-ink/20 hover:bg-mist"
                    >
                      <Clock className="h-3 w-3" /> Snooze
                    </button>
                  </div>
                )}
                <div className="inline-flex items-center gap-1 ml-auto">
                  <input
                    placeholder="Reassign owner..."
                    value={ownerInput[ob.id] || ""}
                    onChange={(e) => setOwnerInput((s) => ({ ...s, [ob.id]: e.target.value }))}
                    className="text-xs border border-ink/20 rounded px-2 py-1 w-36"
                  />
                  <button
                    onClick={() => assignOwner(ob)}
                    className="text-xs px-2 py-1 rounded border border-ink/20 hover:bg-mist"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-doc text-3xl font-semibold text-ink">What do I do this week?</h1>
          <p className="text-sm text-ink/65 mt-1">
            Overdue items stay on top. Snoozing cannot pass the deadline. Draft notices require human approval.
          </p>
        </div>

        {actionError && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">
            <AlertCircle className="h-4 w-4 shrink-0" /> {actionError}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading inbox...
          </div>
        ) : error || !data ? (
          <div className="p-4 rounded-lg bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">{error}</div>
        ) : (
          <div className="space-y-8">
            {renderSection("Overdue", data.overdue, "overdue")}
            {renderSection("Due in next 7 days", data.due_this_week, "source")}
            {renderSection("Upcoming notice dates", data.upcoming, "neutral")}
            {renderSection("Snoozed", data.snoozed, "neutral")}
            {renderSection("Ongoing / unscheduled obligations", data.unscheduled, "neutral")}
            {renderSection("Completed", data.done, "ok")}
          </div>
        )}
      </div>

      {draft && <DraftModal draft={draft} onClose={() => setDraft(null)} />}
    </AppShell>
  );
}
