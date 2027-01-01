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
        <div className="max-w-7xl mx-auto px-5 h-full flex items-center justify-between gap-6">
          {/* Fun stacked-folders logo on left corner */}
          <Link
            href="/"
            aria-label="ContractLens home"
            className="inline-flex items-center gap-2.5 shrink-0 group"
          >
            <img
              src="/logo.jpg"
              alt="ContractLens"
              className="h-9 w-9 rounded-lg object-cover border border-white/15 shadow-sm transition-transform group-hover:scale-105"
            />
            <span className={`font-doc text-base font-semibold tracking-tight ${isDark ? "text-cream" : "text-ink"}`}>
              ContractLens
            </span>
          </Link>

          {/* All navigation keys on right corner */}
          <nav className="flex items-center gap-5 overflow-x-auto" aria-label="Primary navigation">
            <Link href="/contracts" className={linkCls("/contracts")}>Explore</Link>
            <Link href="/timeline" className={linkCls("/timeline")}>Timeline</Link>
            <Link href="/inbox" className={linkCls("/inbox")}>Inbox</Link>
            <Link href="/alerts" className={linkCls("/alerts")}>Alerts</Link>
            <Link href="/audit" className={linkCls("/audit")}>Audit</Link>
            <Link
              href="/contracts"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                isDark
                  ? "bg-mustard text-ink hover:bg-mustard/90"
                  : "bg-cobalt text-cream hover:bg-cobalt/90"
              }`}
            >
              Archive
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full">
        {children}
      </main>
    </div>
  );
}
