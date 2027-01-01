"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Upload, Search, FileText, AlertTriangle, Calendar, Sparkles, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { DocumentSummary } from "@/lib/types";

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

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("agreement");
  const [familyName, setFamilyName] = useState("");
  const [counterparty, setCounterparty] = useState("");
  const [familyId, setFamilyId] = useState<string>("");

  const loadContracts = async (q?: string, dt?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listContracts(q, dt);
      setContracts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load contracts. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts(search, docTypeFilter);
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
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-doc text-3xl font-semibold text-ink">Contracts Library</h1>
            <p className="text-sm text-ink/65 mt-1">
              Every agreement, amendment, and SOW linked with verified deadlines and review flags.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSamples}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium border border-ink/20 hover:bg-mist disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-action" />
              Load samples
            </button>
            <button
              onClick={() => setShowUpload((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90"
            >
              <Upload className="h-4 w-4" />
              Upload contract
            </button>
          </div>
        </div>

        {/* Processing banner */}
        {processingMsg && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] text-sm text-action">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span>{processingMsg}</span>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="p-4 rounded-lg bg-[#FEE4E2] border border-[#FECDCA] text-sm text-overdue">
            {error}
          </div>
        )}

        {/* Upload form panel */}
        {showUpload && (
          <form onSubmit={handleUpload} className="rounded-lg border border-ink/15 bg-mist/30 p-5 space-y-4">
            <h2 className="font-semibold text-base">Upload PDF, DOCX, or TXT contract</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-medium text-ink/70 mb-1">Contract file *</label>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-ink file:text-paper file:text-xs file:font-medium hover:file:bg-ink/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Title (optional)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Vendor MSA 2027"
                  className="w-full rounded border border-ink/20 bg-paper px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Document type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full rounded border border-ink/20 bg-paper px-3 py-1.5 text-sm"
                >
                  <option value="agreement">Main agreement</option>
                  <option value="amendment">Amendment</option>
                  <option value="sow">Statement of Work (SOW)</option>
                  <option value="invoice">Invoice</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink/70 mb-1">Link to existing family</label>
                <select
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  className="w-full rounded border border-ink/20 bg-paper px-3 py-1.5 text-sm"
                >
                  <option value="">Create new contract family</option>
                  {uniqueFamilies.map(([id, name]) => (
                    <option key={id} value={String(id)}>{name}</option>
                  ))}
                </select>
              </div>
              {!familyId && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-ink/70 mb-1">Family name (optional)</label>
                    <input
                      value={familyName}
                      onChange={(e) => setFamilyName(e.target.value)}
                      placeholder="e.g. Northstar Cloud"
                      className="w-full rounded border border-ink/20 bg-paper px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink/70 mb-1">Counterparty (optional)</label>
                    <input
                      value={counterparty}
                      onChange={(e) => setCounterparty(e.target.value)}
                      placeholder="e.g. Northstar Pvt. Ltd."
                      className="w-full rounded border border-ink/20 bg-paper px-3 py-1.5 text-sm"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowUpload(false)} className="px-3 py-1.5 text-sm rounded border border-ink/20 hover:bg-mist">
                Cancel
              </button>
              <button type="submit" disabled={uploading || !file} className="px-4 py-1.5 text-sm font-medium rounded bg-action text-paper hover:bg-action/90 disabled:opacity-50">
                {uploading ? "Processing..." : "Upload & Process"}
              </button>
            </div>
          </form>
        )}

        {/* Search & Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadContracts(search, docTypeFilter);
            }}
            className="flex-1 flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-ink/45" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, counterparty, or filename..."
                className="w-full pl-9 pr-3 py-2 rounded-md border border-ink/15 text-sm focus:outline-none focus:ring-2 focus:ring-action"
              />
            </div>
            <button type="submit" className="px-3.5 py-2 rounded-md border border-ink/15 text-sm hover:bg-mist">
              Search
            </button>
          </form>
          <select
            value={docTypeFilter}
            onChange={(e) => setDocTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-ink/15 text-sm bg-paper"
          >
            <option value="">All types</option>
            <option value="agreement">Agreements</option>
            <option value="amendment">Amendments</option>
            <option value="sow">SOWs</option>
            <option value="invoice">Invoices</option>
          </select>
        </div>

        {/* Empty / Loading / List */}
        {loading ? (
          <div className="py-16 text-center text-sm text-ink/60 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading contracts...
          </div>
        ) : contracts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/25 py-16 px-6 text-center space-y-4">
            <FileText className="h-10 w-10 mx-auto text-ink/35" />
            <div>
              <h2 className="font-doc text-xl font-semibold">Upload your first contract</h2>
              <p className="text-sm text-ink/65 mt-1 max-w-md mx-auto">
                Upload a PDF or DOCX agreement, or load the Northstar sample contract family (MSA + Amendment + conflicting SOW).
              </p>
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={handleLoadSamples}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90"
              >
                <Sparkles className="h-4 w-4" /> Load sample contracts
              </button>
              <button
                onClick={() => setShowUpload(true)}
                className="px-4 py-2 rounded-md text-sm font-medium border border-ink/20 hover:bg-mist"
              >
                Upload file
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-ink/10 overflow-x-auto bg-paper">
            <table className="w-full text-sm text-left">
              <thead className="bg-mist/70 border-b border-ink/10 text-xs uppercase tracking-wide text-ink/65">
                <tr>
                  <th className="px-4 py-3 font-medium">Contract</th>
                  <th className="px-4 py-3 font-medium">Counterparty</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Next deadline</th>
                  <th className="px-4 py-3 font-medium">Flags</th>
                  <th className="px-4 py-3 font-medium">Mode</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {contracts.map((c) => (
                  <tr key={c.id} className="hover:bg-mist/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <Link href={`/contracts/${c.id}`} className="font-medium text-ink hover:text-action block">
                        {c.title}
                      </Link>
                      <span className="text-xs text-ink/55">{c.filename} · v{c.version} · {c.family_name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-ink/80">{c.counterparty}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge label={c.doc_type.toUpperCase()} tone={c.doc_type === "amendment" ? "action" : c.doc_type === "sow" ? "source" : "neutral"} />
                    </td>
                    <td className="px-4 py-3.5">
                      {c.next_deadline ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink">
                          <Calendar className="h-3.5 w-3.5 text-action" />
                          {c.next_deadline}
                        </span>
                      ) : (
                        <span className="text-xs text-ink/45">None scheduled</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {c.flag_count > 0 ? (
                        <StatusBadge label={`${c.flag_count} flag${c.flag_count > 1 ? "s" : ""}`} tone="overdue" />
                      ) : (
                        <StatusBadge label="Clear" tone="ok" />
                      )}
                      {c.unverified_count > 0 && (
                        <span className="ml-1 inline-flex items-center gap-0.5 text-[11px] text-overdue">
                          <AlertTriangle className="h-3 w-3" /> {c.unverified_count} unverified
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink/60">
                      {c.extraction_mode}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Link href={`/contracts/${c.id}`} className="text-xs font-medium text-action hover:underline mr-3">
                        Open
                      </Link>
                      <Link href={`/handover/${c.id}`} className="text-xs font-medium text-ink/70 hover:text-ink hover:underline">
                        Handover
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function ContractsLibraryPage() {
  return (
    <Suspense fallback={<AppShell><div className="py-16 text-center text-sm text-ink/60">Loading...</div></AppShell>}>
      <ContractsLibraryInner />
    </Suspense>
  );
}
