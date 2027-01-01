"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { Upload, Search, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { DocumentSummary } from "@/lib/types";

// Exact stacked folder palette & side-by-side multi-tab rows matching fragments-animation.mp4 (00:00 - 00:04)
const STACK_THEMES = [
  { bg: "#A61C34", text: "#EFECE4", tabs: ["Verified Agreements", "MSA Family", "Core Terms", "Active"] },
  { bg: "#1C34A6", text: "#EFECE4", tabs: ["Amendments", "Fee Adjustments", "Notice Windows", "Renewals"] },
  { bg: "#5B28A6", text: "#EFECE4", tabs: ["Statements of Work", "Conflicts", "Liability", "IP Terms"] },
  { bg: "#C26B91", text: "#1A1918", tabs: ["Excerpt Dossiers", "Source Proof", "Dates"] },
  { bg: "#17257A", text: "#EFECE4", tabs: ["Unverified Queue", "Needs Review"] },
];

const TAB_COLORS = ["#A61C34", "#1C34A6", "#5B28A6", "#F2CE47", "#C26B91", "#2238B5"];

function ContractsArchiveInner() {
  const [contracts, setContracts] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("agreement");

  const loadContracts = async (q?: string, dt?: string, autoSeed = false) => {
    setLoading(true);
    setError(null);
    try {
      let data = await api.listContracts(q, dt);
      if (autoSeed && !q && !dt && data.length === 0) {
        data = await api.loadSamples();
      }
      setContracts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load contracts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts(search, docTypeFilter, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docTypeFilter]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (title) fd.append("title", title);
      fd.append("doc_type", docType);
      await api.uploadContract(fd);
      setShowUpload(false);
      setFile(null);
      setTitle("");
      await loadContracts(search, docTypeFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppShell dark>
      <div className="max-w-5xl mx-auto px-5 py-10 space-y-8">
        {/* Exact Fragments header composition: tiny breadcrumb + giant delicate serif title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] text-cream/45 tracking-wide">
              Unindexed Materials / Verified Entries
            </div>
            <h1 className="font-doc text-5xl sm:text-6xl font-normal tracking-tight text-cream">
              Contracts {contracts.length > 0 ? `01–${String(contracts.length).padStart(2, "0")}` : "Archive"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUpload((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-mustard text-ink hover:bg-mustard/90"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload
            </button>
          </div>
        </div>

        {/* Minimal search & filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadContracts(search, docTypeFilter);
            }}
            className="flex-1 relative"
          >
            <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-cream/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter fragments by title, counterparty, or filename..."
              className="w-full pl-9 pr-3 py-2 bg-transparent border-b border-white/20 text-xs text-cream placeholder:text-cream/35 focus:outline-none focus:border-mustard"
            />
          </form>
          <select
            value={docTypeFilter}
            onChange={(e) => setDocTypeFilter(e.target.value)}
            className="bg-void border-b border-white/20 text-xs text-cream/80 px-2 py-2 focus:outline-none"
          >
            <option value="">All types</option>
            <option value="agreement">Agreements</option>
            <option value="amendment">Amendments</option>
            <option value="sow">SOWs</option>
          </select>
        </div>

        {error && (
          <div className="p-3 rounded border border-crimson bg-crimson/20 text-xs text-cream">{error}</div>
        )}

        {showUpload && (
          <form onSubmit={handleUpload} className="rounded border border-white/15 bg-white/[0.04] p-4 grid sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-cream/55 mb-1">PDF / DOCX / TXT</label>
              <input
                type="file"
                required
                accept=".pdf,.docx,.doc,.txt"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-cream file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-mustard file:text-ink file:text-xs file:font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-cream/55 mb-1">Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded border border-white/20 bg-void px-2 py-1.5 text-xs text-cream"
              >
                <option value="agreement">Agreement</option>
                <option value="amendment">Amendment</option>
                <option value="sow">SOW</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={uploading || !file}
              className="px-4 py-1.5 rounded bg-mustard text-ink text-xs font-semibold hover:bg-mustard/90 disabled:opacity-50"
            >
              {uploading ? "Filing..." : "File dossier"}
            </button>
          </form>
        )}

        {/* EXACT MULTI-TAB STACKED ARCHIVAL FOLDERS (fragments-animation.mp4 00:00-00:04) */}
        {loading ? (
          <div className="py-20 text-center text-xs text-cream/55 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-mustard" /> Retrieving folders...
          </div>
        ) : (
          <div className="pt-2 pb-12">
            {contracts.map((c, idx) => {
              const theme = STACK_THEMES[idx % STACK_THEMES.length];
              return (
                <div
                  key={c.id}
                  className={`group relative transition-transform duration-300 ${idx === 0 ? "mt-0" : "-mt-3 hover:-translate-y-2"}`}
                  style={{ zIndex: idx + 1 }}
                >
                  {/* Side-by-side angled folder tabs along the top edge (EXACT inspo!) */}
                  <div className="flex items-end gap-1 pl-0 overflow-hidden">
                    {/* Active contract tab */}
                    <Link
                      href={`/contracts/${c.id}`}
                      className="folder-tab px-5 h-9 flex items-center font-doc text-base sm:text-lg whitespace-nowrap shadow-sm"
                      style={{ backgroundColor: theme.bg, color: theme.text }}
                    >
                      {c.title.length > 26 ? c.title.slice(0, 26) + "…" : c.title}
                    </Link>

                    {/* Companion index tabs matching video */}
                    {theme.tabs.slice(1, 4).map((tabLabel, ti) => {
                      const tColor = TAB_COLORS[(idx + ti + 1) % TAB_COLORS.length];
                      const isLight = tColor === "#F2CE47" || tColor === "#C26B91";
                      const dest =
                        tabLabel.includes("Conflict") || tabLabel.includes("Fee")
                          ? `/contracts/${c.id}/compare`
                          : tabLabel.includes("Notice") || tabLabel.includes("Renew")
                          ? "/timeline"
                          : tabLabel.includes("Review")
                          ? `/contracts/${c.id}`
                          : `/handover/${c.id}`;
                      return (
                        <Link
                          key={tabLabel}
                          href={dest}
                          className="folder-tab hidden sm:flex items-center px-5 h-8 text-sm font-doc whitespace-nowrap opacity-90 hover:opacity-100 transition-opacity"
                          style={{ backgroundColor: tColor, color: isLight ? "#1A1918" : "#EFECE4" }}
                        >
                          {tabLabel}
                        </Link>
                      );
                    })}
                  </div>

                  {/* Flat colored folder body with crisp monospace ID, excerpt, and right-aligned date */}
                  <Link
                    href={`/contracts/${c.id}`}
                    className="block rounded-b-sm px-6 py-7 shadow-[0_-4px_20px_rgba(0,0,0,0.35)] border-t border-black/15"
                    style={{ backgroundColor: theme.bg, color: theme.text }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-8">
                        <span className="font-mono text-[11px] opacity-75 pt-0.5 shrink-0">
                          {String(c.id).padStart(3, "0")}
                        </span>
                        <div className="space-y-1 max-w-md">
                          <div className="font-doc text-sm leading-snug opacity-95">
                            {c.counterparty} · {c.doc_type.toUpperCase()} v{c.version} · {c.filename}
                          </div>
                          <div className="font-mono text-[11px] opacity-70">
                            {c.flag_count > 0 ? `${c.flag_count} flag(s) requiring review` : "All clauses clear"} · mode: {c.extraction_mode}
                          </div>
                        </div>
                      </div>

                      <div className="font-mono text-[11px] opacity-80 whitespace-nowrap sm:text-right">
                        {c.next_deadline ? `Due ${c.next_deadline}` : "No fixed deadline"}
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function ContractsLibraryPage() {
  return (
    <Suspense fallback={<AppShell dark><div className="py-20 text-center text-xs text-cream/55">Loading...</div></AppShell>}>
      <ContractsArchiveInner />
    </Suspense>
  );
}
