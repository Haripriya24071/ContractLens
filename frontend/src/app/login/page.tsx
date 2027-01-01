"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api, setStoredToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res =
        mode === "register"
          ? await api.register({ email, full_name: fullName, password })
          : await api.login({ email, password });
      setStoredToken(res.access_token);
      router.push("/audit");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto py-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-paper mx-auto">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="font-doc text-3xl font-semibold text-ink">
            {mode === "login" ? "Sign in to ContractLens" : "Create your account"}
          </h1>
          <p className="text-sm text-ink/65">
            {mode === "register"
              ? "The first account created becomes Admin and can manage team roles."
              : "Sign in to view audit logs, export compliance records, and manage roles."}
          </p>
        </div>

        <div className="flex rounded-md border border-mist bg-mist/40 p-1 text-sm">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-1.5 rounded font-medium ${mode === "login" ? "bg-paper shadow-sm text-ink" : "text-ink/60"}`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-1.5 rounded font-medium ${mode === "register" ? "bg-paper shadow-sm text-ink" : "text-ink/60"}`}
          >
            Create account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="rounded-lg border border-ink/10 bg-paper p-6 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-ink/70 mb-1">Full name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Sharma"
                className="w-full rounded-md border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-action"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Work email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-md border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-action"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-md border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-action"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-action text-paper text-sm font-semibold hover:bg-action/90 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </AppShell>
  );
}
