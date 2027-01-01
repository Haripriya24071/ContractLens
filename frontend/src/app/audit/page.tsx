"use client";

import { useEffect, useState } from "react";
import { Download, ShieldCheck, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { AuditLogEntry } from "@/lib/types";

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await api.listAuditLogs());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audit log.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleExport = async (format: "csv" | "json") => {
    setError(null);
    try {
      await api.downloadAuditExport(format);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-doc text-3xl font-semibold text-ink">Audit Log &amp; Export</h1>
            <p className="text-sm text-ink/65 mt-1">
              Track every contract upload, fact confirmation, draft notice, and edit. Export records as CSV or JSON.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport("csv")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium border border-ink/20 bg-pure hover:bg-mist"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button
              onClick={() => handleExport("json")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90"
            >
              <Download className="h-4 w-4" /> Export JSON
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading audit events...
          </div>
        ) : (
          <section className="space-y-3">
            <h2 className="font-doc text-xl font-semibold flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-action" /> Audit Events ({logs.length})
            </h2>
            <div className="rounded-lg border border-ink/10 overflow-x-auto bg-pure">
              <table className="w-full text-sm text-left">
                <thead className="bg-mist/70 border-b border-ink/10 text-xs uppercase tracking-wide text-ink/65">
                  <tr>
                    <th className="px-4 py-3 font-medium">Time</th>
                    <th className="px-4 py-3 font-medium">Actor</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                    <th className="px-4 py-3 font-medium">Target</th>
                    <th className="px-4 py-3 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-mist/25">
                      <td className="px-4 py-2.5 text-xs text-ink/60 whitespace-nowrap">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-xs font-medium">{l.actor}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge label={l.action} tone="neutral" />
                      </td>
                      <td className="px-4 py-2.5 text-xs font-mono text-ink/70">{l.target}</td>
                      <td className="px-4 py-2.5 text-xs text-ink/75">{l.details || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
