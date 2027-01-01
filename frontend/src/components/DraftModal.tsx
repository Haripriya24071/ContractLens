"use client";

import { useState } from "react";
import { X, Copy, Check } from "lucide-react";
import type { DraftResponse } from "@/lib/types";

export function DraftModal({
  draft,
  onClose,
}: {
  draft: DraftResponse;
  onClose: () => void;
}) {
  const [subject, setSubject] = useState(draft.subject);
  const [body, setBody] = useState(draft.body);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" role="dialog" aria-modal="true">
      <div className="bg-paper rounded-lg shadow-xl border border-mist max-w-2xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-mist">
          <div>
            <h2 className="text-lg font-semibold text-ink">Draft Notice for Review</h2>
            <p className="text-xs text-ink/60">
              Mode: {draft.generation_mode} · Nothing is sent automatically. Edit and approve before sending.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-mist text-ink/70"
            aria-label="Close draft modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {draft.source_quote && (
            <div className="p-3 rounded border border-[#E5C93C] bg-mist/40 text-xs">
              <div className="font-semibold mb-1 text-ink">
                Cited source {draft.clause_number ? `(Clause ${draft.clause_number})` : ""}
              </div>
              <p className="font-doc leading-relaxed">
                <mark className="source-highlight">{draft.source_quote}</mark>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-md border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-action"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/70 mb-1">Message body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={13}
              className="w-full rounded-md border border-ink/20 px-3 py-2 text-sm font-doc leading-relaxed focus:outline-none focus:ring-2 focus:ring-action"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-mist bg-mist/30">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-md text-sm font-medium border border-ink/15 hover:bg-mist"
          >
            Close
          </button>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy Approved Draft"}
          </button>
        </div>
      </div>
    </div>
  );
}
