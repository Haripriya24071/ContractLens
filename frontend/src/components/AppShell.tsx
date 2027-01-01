"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppShell({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  const pathname = usePathname();
  const isDark = dark || pathname.startsWith("/contracts");

  const linkCls = (href: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
    return isDark
      ? `text-xs tracking-wide transition-colors ${active ? "text-cream font-medium" : "text-cream/60 hover:text-cream"}`
      : `text-xs tracking-wide transition-colors ${active ? "text-ink font-semibold" : "text-ink/60 hover:text-ink"}`;
  };

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? "bg-void text-cream" : "bg-cream text-ink"}`}>
      {/* Exact minimal navbar from Fragments video: thin left links, centered circular CL mark, thin right links */}
      <header
        className={`no-print sticky top-0 z-40 h-14 border-b backdrop-blur ${
          isDark ? "bg-void/95 border-white/10" : "bg-cream/95 border-ink/10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 h-full grid grid-cols-3 items-center">
          <nav className="flex items-center gap-5 overflow-x-auto" aria-label="Primary navigation">
            <Link href="/contracts" className={linkCls("/contracts")}>Explore</Link>
            <Link href="/timeline" className={linkCls("/timeline")}>Timeline</Link>
            <Link href="/inbox" className={linkCls("/inbox")}>Inbox</Link>
            <Link href="/alerts" className={linkCls("/alerts")}>Alerts</Link>
          </nav>

          <div className="flex justify-center">
            <Link
              href="/"
              aria-label="ContractLens home"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-doc font-bold tracking-tight transition-transform hover:scale-105 ${
                isDark ? "border-cream/75 text-cream" : "border-ink text-ink"
              }`}
            >
              CL
            </Link>
          </div>

          <div className="flex items-center justify-end gap-5">
            <Link href="/audit" className={linkCls("/audit")}>Audit</Link>
            <Link href="/contracts" className={linkCls("/contracts")}>Archive</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {children}
      </main>
    </div>
  );
}
