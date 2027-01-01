import type {
  AlertItem,
  AskResult,
  AuditLogEntry,
  CompareResult,
  DocumentDetail,
  DocumentSummary,
  DraftResponse,
  HandoverData,
  InboxData,
  KeyFact,
  Obligation,
  ReviewFlag,
} from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) msg = data.detail;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  health: () => req<{ status: string; llm: { configured: string; provider: string; model: string } }>("/health"),
  listContracts: (search?: string, docType?: string) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (docType) params.set("doc_type", docType);
    const qs = params.toString();
    return req<DocumentSummary[]>(`/contracts${qs ? `?${qs}` : ""}`);
  },
  getContract: (id: number) => req<DocumentDetail>(`/contracts/${id}`),
  uploadContract: (formData: FormData) =>
    req<DocumentDetail>("/contracts", {
      method: "POST",
      body: formData,
    }),
  loadSamples: () => req<DocumentSummary[]>("/contracts/load-samples", { method: "POST" }),
  patchFact: (id: number, body: { value?: string; confirmed?: boolean }) =>
    req<KeyFact>(`/facts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  patchFlag: (id: number, resolved: boolean) =>
    req<ReviewFlag>(`/flags/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolved }),
    }),
  listObligations: (params?: { team?: string; status?: string; document_id?: number }) => {
    const sp = new URLSearchParams();
    if (params?.team) sp.set("team", params.team);
    if (params?.status) sp.set("status", params.status);
    if (params?.document_id) sp.set("document_id", String(params.document_id));
    const qs = sp.toString();
    return req<Obligation[]>(`/obligations${qs ? `?${qs}` : ""}`);
  },
  patchObligation: (id: number, body: { owner?: string; team?: string; status?: string; snoozed_until?: string }) =>
    req<Obligation>(`/obligations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  getInbox: () => req<InboxData>("/inbox"),
  draftNotice: (obligationId: number, notice_type = "non_renewal") =>
    req<DraftResponse>(`/obligations/${obligationId}/draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notice_type }),
    }),
  compareContracts: (baseId: number, targetId: number) =>
    req<CompareResult>(`/contracts/${baseId}/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base_document_id: baseId, target_document_id: targetId }),
    }),
  askContract: (docId: number, question: string) =>
    req<AskResult>(`/contracts/${docId}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }),
  getHandover: (docId: number, team?: string) => {
    const qs = team && team !== "All" ? `?team=${encodeURIComponent(team)}` : "";
    return req<HandoverData>(`/handover/${docId}${qs}`);
  },
  listAlerts: () => req<AlertItem[]>("/alerts"),
  ackAlert: (id: number, acknowledged: boolean) =>
    req<AlertItem>(`/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acknowledged }),
    }),
  whatIfTerminate: (docId: number, termination_date: string) =>
    req<{
      termination_date: string;
      computable: boolean;
      monthly_fee_formatted?: string;
      penalty_months?: number;
      early_termination_fee_formatted?: string;
      sources?: string[];
      message?: string;
      note?: string;
    }>(`/contracts/${docId}/what-if`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ termination_date }),
    }),
  listAuditLogs: (params?: { action?: string; actor?: string }) => {
    const sp = new URLSearchParams();
    if (params?.action) sp.set("action", params.action);
    if (params?.actor) sp.set("actor", params.actor);
    const qs = sp.toString();
    return req<AuditLogEntry[]>(`/audit${qs ? `?${qs}` : ""}`);
  },
  downloadAuditExport: async (format: "csv" | "json") => {
    const res = await fetch(`${API_URL}/audit/export?format=${format}`);
    if (!res.ok) {
      let msg = `Export failed (${res.status})`;
      try {
        const data = await res.json();
        if (data?.detail) msg = data.detail;
      } catch {
        // ignore
      }
      throw new Error(msg);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contractlens_audit_log.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

export function formatFieldLabel(field: string): string {
  return field
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
