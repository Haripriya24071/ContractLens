"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Inbox, Calendar, Bell, Download, ArrowRight } from "lucide-react";

const NAV_ITEMS = [
  { href: "/contracts", label: "Fragments", icon: FileText },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/timeline", label: "Timeline", icon: Calendar },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/audit", label: "Audit Export", icon: Download },
];

export function AppShell({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className={`min-h-screen flex flex-col ${dark ? "bg-void text-cream" : "bg-cream text-ink"}`}>
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur ${
          dark
            ? "bg-void/95 border-white/10 text-cream"
            : "bg-cream/95 border-ink/10 text-ink"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium tracking-wide whitespace-nowrap transition-colors ${
                    dark
                      ? active
                        ? "bg-white/15 text-cream"
                        : "text-cream/65 hover:text-cream hover:bg-white/10"
                      : active
                        ? "bg-ink text-cream"
                        : "text-ink/70 hover:text-ink hover:bg-ink/10"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Centered archival circular monogram */}
          <Link
            href="/"
            className="hidden md:inline-flex items-center gap-2 shrink-0 group"
            aria-label="ContractLens home"
          >
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-doc font-bold tracking-tight transition-transform group-hover:scale-105 ${
                dark ? "border-cream/60 text-cream" : "border-ink text-ink"
              }`}
            >
              CL
            </span>
          </Link>

          <Link
            href="/contracts"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              dark
                ? "bg-mustard text-ink hover:bg-mustard/90"
                : "bg-cobalt text-cream hover:bg-cobalt/90"
            }`}
          >
            <span>Archive</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      <footer
        className={`no-print border-t py-4 text-center text-[11px] ${
          dark ? "border-white/10 text-cream/45" : "border-ink/10 text-ink/55"
        }`}
      >
        ContractLens · Verified Obligations &amp; Audit Export · Not legal advice. Dates &amp; money are calculated in code.
      </footer>
    </div>
  );
}
