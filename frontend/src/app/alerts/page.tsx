"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { AlertItem } from "@/lib/types";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .listAlerts()
      .then(setAlerts)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAck = async (a: AlertItem) => {
    await api.ackAlert(a.id, !a.acknowledged);
    load();
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-doc text-3xl font-semibold text-ink">Deadline Alerts</h1>
          <p className="text-sm text-ink/65 mt-1">
            Scheduled at 30, 14, 7, and 1 days before each verified deadline. Unverified items are excluded until confirmed.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink/20 py-14 text-center text-sm text-ink/60">
            No alerts scheduled yet. Upload a contract with dated obligations to generate alerts.
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((a) => (
              <div
                key={a.id}
                className={`rounded-lg border p-4 flex items-start justify-between gap-4 ${
                  a.acknowledged
                    ? "bg-mist/30 border-mist opacity-70"
                    : a.is_due_now
                    ? "bg-[#FEE4E2]/35 border-[#FECDCA]"
                    : "bg-paper border-ink/10"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Bell className={`h-4 w-4 ${a.is_due_now ? "text-overdue" : "text-action"}`} />
                    <StatusBadge label={`Send: ${a.send_on}`} tone={a.is_due_now ? "overdue" : "neutral"} />
                    <StatusBadge label={a.team} tone="neutral" />
                    {a.acknowledged && <StatusBadge label="Acknowledged" tone="ok" />}
                  </div>
                  <p className="text-sm font-medium text-ink">{a.message}</p>
                  <Link href={`/contracts/${a.document_id}`} className="text-xs text-action hover:underline">
                    {a.document_title}
                  </Link>
                </div>
                <button
                  onClick={() => toggleAck(a)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border border-ink/20 hover:bg-mist whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" />
                  {a.acknowledged ? "Undo" : "Acknowledge"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
