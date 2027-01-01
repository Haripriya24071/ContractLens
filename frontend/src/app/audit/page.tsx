"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, ShieldCheck, Users, Loader2, Lock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { AuditLogEntry, UserAccount } from "@/lib/types";

export default function AuditPage() {
  const [me, setMe] = useState<UserAccount | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await api.me();
      setMe(current);
      if (current.role === "admin" || current.role === "editor") {
        setLogs(await api.listAuditLogs());
      }
      if (current.role === "admin") {
        setUsers(await api.listUsers());
      }
    } catch (err) {
      setMe(null);
      setError(err instanceof Error ? err.message : "Sign in to view audit logs and manage roles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (userId: number, role: "admin" | "editor" | "viewer") => {
    setError(null);
    try {
      await api.updateUserRole(userId, role);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role.");
    }
  };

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
            <h1 className="font-doc text-3xl font-semibold text-ink">Audit Log &amp; Role Management</h1>
            <p className="text-sm text-ink/65 mt-1">
              Track every human edit, draft, approval, and role change. Export compliance records as CSV or JSON.
            </p>
          </div>
          {me && (me.role === "admin" || me.role === "editor") && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport("csv")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium border border-ink/20 hover:bg-mist"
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
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking permissions...
          </div>
        ) : !me ? (
          <div className="rounded-xl border border-dashed border-ink/25 py-16 px-6 text-center space-y-4">
            <Lock className="h-10 w-10 mx-auto text-ink/35" />
            <div>
              <h2 className="font-doc text-xl font-semibold">Sign in required</h2>
              <p className="text-sm text-ink/65 mt-1">{error || "Please sign in as an Editor or Admin to view and export audit logs."}</p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-action text-paper text-sm font-medium hover:bg-action/90"
            >
              Sign in / Create account
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {error && (
              <div className="p-3 rounded-md bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">
                {error}
              </div>
            )}

            {/* Admin-only Role Management */}
            {me.role === "admin" && (
              <section className="space-y-3">
                <h2 className="font-doc text-xl font-semibold flex items-center gap-2">
                  <Users className="h-5 w-5 text-action" /> Team Members &amp; Roles
                </h2>
                <div className="rounded-lg border border-ink/10 overflow-x-auto bg-paper">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-mist/70 border-b border-ink/10 text-xs uppercase tracking-wide text-ink/65">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Change role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mist">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3 font-medium">{u.full_name}</td>
                          <td className="px-4 py-3 text-ink/75">{u.email}</td>
                          <td className="px-4 py-3">
                            <StatusBadge
                              label={u.role.toUpperCase()}
                              tone={u.role === "admin" ? "action" : u.role === "editor" ? "source" : "neutral"}
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value as "admin" | "editor" | "viewer")}
                              className="px-2.5 py-1 rounded border border-ink/20 text-xs bg-paper"
                            >
                              <option value="admin">admin</option>
                              <option value="editor">editor</option>
                              <option value="viewer">viewer</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Audit Log Table */}
            <section className="space-y-3">
              <h2 className="font-doc text-xl font-semibold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-action" /> Audit Events ({logs.length})
              </h2>
              {me.role === "viewer" ? (
                <div className="p-4 rounded-lg bg-mist/50 border border-mist text-sm text-ink/75">
                  Your role is <strong>viewer</strong> (read-only). Audit log export requires <strong>editor</strong> or <strong>admin</strong> access.
                </div>
              ) : (
                <div className="rounded-lg border border-ink/10 overflow-x-auto bg-paper">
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
              )}
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
