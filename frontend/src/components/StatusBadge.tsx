export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "overdue" | "action" | "source" | "ok";
}) {
  const styles: Record<string, string> = {
    neutral: "bg-mist text-ink/80 border border-mist",
    overdue: "bg-[#FEE4E2] text-overdue border border-[#FECDCA]",
    action: "bg-[#EEF2FF] text-action border border-[#C7D2FE]",
    source: "bg-source/70 text-ink border border-[#E5C93C]",
    ok: "bg-[#ECFDF3] text-[#067647] border border-[#ABEFC6]",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${styles[tone]}`}>
      {label}
    </span>
  );
}
