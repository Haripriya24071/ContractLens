"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Inbox, Calendar, Bell, LayoutDashboard } from "lucide-react";

const NAV_ITEMS = [
  { href: "/contracts", label: "Contracts", icon: FileText },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/timeline", label: "Timeline", icon: Calendar },
  { href: "/alerts", label: "Alerts", icon: Bell },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <header className="no-print sticky top-0 z-30 border-b border-mist bg-paper/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-ink">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-ink text-paper text-xs font-doc">
              CL
            </span>
            <span className="font-doc text-lg">ContractLens</span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-mist text-ink"
                      : "text-ink/70 hover:text-ink hover:bg-mist/60"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/contracts"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90 transition-colors"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Open Library</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      <footer className="no-print border-t border-mist py-4 text-center text-xs text-ink/55">
        ContractLens assists business contract review. It does not provide legal advice. Dates &amp; money are calculated in code.
      </footer>
    </div>
  );
}
