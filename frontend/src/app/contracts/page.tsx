"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Upload, Search, FileText, Calendar, Sparkles, Loader2, ArrowUpRight, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { DocumentSummary } from "@/lib/types";

// Exact Fragments archival folder palette
const FOLDER_COLORS = [
  { bg: "#A61C34", text: "#EFECE4", accent: "#F2CE47", name: "Crimson" },
  { bg: "#1C34A6", text: "#EFECE4", accent: "#F2CE47", name: "Cobalt" },
  { bg: "#5B28A6", text: "#EFECE4", accent: "#C26B91", name: "Plum" },
  { bg: "#F2CE47", text: "#1A1918", accent: "#1C34A6", name: "Mustard" },
  { bg: "#C26B91", text: "#1A1918", accent: "#1A1918", name: "Mauve" },
];

function ContractsLibraryInner() {
  const searchParams = useSearchParams();
  const [contracts, setContracts] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [processingMsg, setProcessingMsg] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [activeFolderId, setActiveFolderId] = useState<number | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("agreement");
  const [familyName, setFamilyName] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [familyId, setFamilyId] = useState<string>("");

  const loadContracts = async (q?: string, dt?: string, autoSeed = false) => {
    setLoading(true);
    setError(null);
    try {
      let data = await api.listContracts(q, dt);
      if (autoSeed && !q && !dt && data.length === 0) {
        setProcessingMsg("Loading Northstar sample dossiers through the live pipeline...");
        data = await api.loadSamples();
        setProcessingMsg(null);
      }
      setContracts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load contracts. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts(search, docTypeFilter, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docTypeFilter]);

  useEffect(() => {
    if (searchParams.get("demo") === "load") {
      handleLoadSamples();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadSamples = async () => {
    setUploading(true);
    setProcessingMsg("Reading sample PDF/DOCX contracts, extracting facts, verifying quotes, and calculating dates...");
    setError(null);
    try {
      await api.loadSamples();
      await loadContracts(search, docTypeFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample contracts.");
    } finally {
      setUploading(false);
      setProcessingMsg(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setProcessingMsg("Uploading → parsing clauses → verifying source quotes → calculating dates...");
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (title) fd.append("title", title);
      fd.append("doc_type", docType);
      if (familyId) fd.append("family_id", familyId);
      else if (familyName) fd.append("family_name", familyName);
      if (counterparty) fd.append("counterparty", counterparty);
      await api.uploadContract(fd);
      setShowUpload(false);
      setFile(null);
      setTitle("");
      setFamilyName("");
      setCounterparty("");
      setFamilyId("");
      await loadContracts(search, docTypeFilter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      setProcessingMsg(null);
    }
  };

  const uniqueFamilies = Array.from(new Map(contracts.map((c) => [c.family_id, c.family_name])).entries());

  return (
    <AppShell dark>
      <div className="space-y-8">
        {/* Editorial Fragments Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-cream/50 mb-1">
              Unindexed Materials / Verified Contract Families
            </div>
            <h1 className="font-doc text-4xl sm:text-5xl font-normal tracking-tight text-cream">
              Contracts {contracts.length > 0 ? `01–${String(contracts.length).padStart(2, "0")}` : "Archive"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleLoadSamples}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold border border-cream/25 text-cream hover:bg-white/10 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-mustard" />
              Load samples
            </button>
            <button
              onClick={() => setShowUpload((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold bg-mustard text-ink hover:bg-mustard/90"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload dossier
            </button>
          </div>
        </div>

        {/* Status banners */}
        {processingMsg && (
          <div className="flex items-center gap-3 p-4 rounded border border-mustard/50 bg-cobalt/40 text-sm text-cream">
            <Loader2 className="h-4 w-4 animate-spin text-mustard shrink-0" />
            <span>{processingMsg}</span>
          </div>
        )}
        {error && (
          <div className="p-4 rounded border border-crimson bg-crimson/25 text-sm text-cream">
            {error}
          </div>
        )}

        {/* Upload Drawer */}
        {showUpload && (
          <form onSubmit={handleUpload} className="rounded-lg border border-white/15 bg-white/[0.04] p-5 space-y-4">
            <h2 className="font-doc text-xl text-cream">File a New Contract Dossier</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Document file (PDF, DOCX, TXT) *</label>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-cream file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-mustard file:text-ink file:text-xs file:font-semibold hover:file:bg-mustard/90"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Title (optional)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Vendor MSA 2027"
                  className="w-full rounded border border-white/20 bg-void px-3 py-2 text-sm text-cream placeholder:text-cream/35"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Document type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full rounded border border-white/20 bg-void px-3 py-2 text-sm text-cream"
                >
                  <option value="agreement">Main agreement</option>
                  <option value="amendment">Amendment</option>
                  <option value="sow">Statement of Work (SOW)</option>
                  <option value="invoice">Invoice</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Contract family</label>
                <select
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  className="w-full rounded border border-white/20 bg-void px-3 py-2 text-sm text-cream"
                >
                  <option value="">Create new family</option>
                  {uniqueFamilies.map(([id, name]) => (
                    <option key={id} value={String(id)}>{name}</option>
                  ))}
                </select>
              </div>
              {!familyId && (
                <>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Family name</label>
                    <input
                      value={familyName}
                      onChange={(e) => setFamilyName(e.target.value)}
                      placeholder="e.g. Northstar Cloud"
                      className="w-full rounded border border-white/20 bg-void px-3 py-2 text-sm text-cream placeholder:text-cream/35"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-cream/60 mb-1">Counterparty</label>
                    <input
                      value={counterparty}
                      onChange={(e) => setCounterparty(e.target.value)}
                      placeholder="e.g. Northstar Pvt. Ltd."
                      className="w-full rounded border border-white/20 bg-void px-3 py-2 text-sm text-cream placeholder:text-cream/35"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="px-3.5 py-2 text-xs rounded border border-white/20 hover:bg-white/10">
                Cancel
              </button>
              <button type="submit" disabled={uploading || !file} className="px-4 py-2 text-xs font-semibold rounded bg-mustard text-ink hover:bg-mustard/90 disabled:opacity-50">
                {uploading ? "Filing..." : "Upload & Verify"}
              </button>
            </div>
          </form>
        )}

        {/* Archival Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadContracts(search, docTypeFilter);
            }}
            className="flex-1 flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-cream/40" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dossiers, counterparty, or filename..."
                className="w-full pl-9 pr-3 py-2 rounded border border-white/15 bg-white/[0.04] text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:ring-2 focus:ring-mustard"
              />
            </div>
            <button type="submit" className="px-3.5 py-2 rounded border border-white/15 text-xs font-medium hover:bg-white/10">
              Search
            </button>
          </form>
          <select
            value={docTypeFilter}
            onChange={(e) => setDocTypeFilter(e.target.value)}
            className="px-3 py-2 rounded border border-white/15 bg-void text-sm text-cream"
          >
            <option value="">All types</option>
            <option value="agreement">Agreements</option>
            <option value="amendment">Amendments</option>
            <option value="sow">SOWs</option>
            <option value="invoice">Invoices</option>
          </select>
        </div>

        {/* Stacked Interactive Fragments Folders */}
        {loading ? (
          <div className="py-20 text-center text-sm text-cream/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-mustard" /> Pulling folders from archive...
          </div>
        ) : contracts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/20 py-20 px-6 text-center space-y-4">
            <FileText className="h-10 w-10 mx-auto text-cream/30" />
            <div>
              <h2 className="font-doc text-2xl text-cream">Archive is empty</h2>
              <p className="text-sm text-cream/60 mt-1 max-w-md mx-auto">
                Upload your first agreement or load the Northstar sample family (MSA + Amendment + conflicting SOW).
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={handleLoadSamples}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded text-xs font-semibold bg-mustard text-ink hover:bg-mustard/90"
              >
                <Sparkles className="h-4 w-4" /> Load sample contracts
              </button>
              <button
                onClick={() => setShowUpload(true)}
                className="px-4 py-2.5 rounded text-xs font-semibold border border-cream/25 hover:bg-white/10"
              >
                Upload file
              </button>
            </div>
          </div>
        ) : (
          <div className="relative pt-4 pb-8">
            <div className="flex flex-col">
              {contracts.map((c, idx) => {
                const palette = FOLDER_COLORS[idx % FOLDER_COLORS.length];
                const isExpanded = activeFolderId === c.id;
                const tabWidth = 220 + (idx % 3) * 44;
                const tabOffset = (idx % 3) * 18;
                return (
                  <div
                    key={c.id}
                    onMouseEnter={() => setActiveFolderId(c.id)}
                    onClick={() => setActiveFolderId(isExpanded ? null : c.id)}
                    className={`relative transition-all duration-300 cursor-pointer ${
                      idx === 0 ? "mt-0" : isExpanded ? "-mt-2 mb-6" : "-mt-8 hover:-translate-y-2"
                    }`}
                    style={{ zIndex: isExpanded ? 40 : idx + 1 }}
                  >
                    {/* Angled Folder Tab */}
                    <div
                      className="folder-tab h-9 px-5 flex items-center text-xs font-semibold tracking-wide shadow-md"
                      style={{
                        backgroundColor: palette.bg,
                        color: palette.text,
                        width: `min(100%, ${tabWidth}px)`,
                        marginLeft: `${tabOffset}px`,
                      }}
                    >
                      <span className="truncate font-doc text-sm">
                        {c.doc_type.toUpperCase()} · v{c.version}
                      </span>
                    </div>

                    {/* Folder Body */}
                    <div
                      className="rounded-b-md rounded-tr-md px-6 py-5 shadow-2xl border-t border-black/15 transition-all duration-300"
                      style={{
                        backgroundColor: palette.bg,
                        color: palette.text,
                      }}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-3 text-[11px] font-mono opacity-75">
                            <span>FILE #{String(c.id).padStart(3, "0")}</span>
                            <span>{c.filename}</span>
                            <span>{c.extraction_mode}</span>
                          </div>
                          <h2 className="font-doc text-2xl sm:text-3xl font-medium leading-tight">
                            {c.title}
                          </h2>
                          <p className="text-sm opacity-85">
                            {c.counterparty} · Family: <strong>{c.family_name}</strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {c.next_deadline && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-black/20">
                              <Calendar className="h-3.5 w-3.5" />
                              Due {c.next_deadline}
                            </span>
                          )}
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold"
                            style={{
                              backgroundColor: c.flag_count > 0 ? "#141414" : "rgba(255,255,255,0.18)",
                              color: c.flag_count > 0 ? "#F2CE47" : palette.text,
                            }}
                          >
                            {c.flag_count > 0 && <AlertTriangle className="h-3 w-3" />}
                            {c.flag_count > 0 ? `${c.flag_count} flag${c.flag_count > 1 ? "s" : ""}` : "Clear"}
                          </span>
                        </div>
                      </div>

                      {/* Revealed drawer actions inside each folder */}
                      <div
                        className={`overflow-hidden transition-all duration-300 ${
                          isExpanded ? "max-h-28 opacity-100 mt-5 pt-4 border-t border-black/15" : "max-h-8 opacity-90 mt-3"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="text-xs font-mono opacity-75">
                            {c.page_count} page(s) · {c.unverified_count} unverified fact(s)
                          </div>
                          <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Link
                              href={`/contracts/${c.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-ink text-cream hover:bg-ink/85"
                            >
                              Open Dossier <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              href={`/contracts/${c.id}/compare`}
                              className="px-3 py-1.5 rounded text-xs font-semibold bg-black/15 hover:bg-black/25"
                            >
                              Compare
                            </Link>
                            <Link
                              href={`/contracts/${c.id}/ask`}
                              className="px-3 py-1.5 rounded text-xs font-semibold bg-black/15 hover:bg-black/25"
                            >
                              Ask
                            </Link>
                            <Link
                              href={`/handover/${c.id}`}
                              className="px-3 py-1.5 rounded text-xs font-semibold bg-black/15 hover:bg-black/25"
                            >
                              Handover
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function ContractsLibraryPage() {
  return (
    <Suspense fallback={<AppShell dark><div className="py-16 text-center text-sm text-cream/60">Loading archive...</div></AppShell>}>
      <ContractsLibraryInner />
    </Suspense>
  );
}
