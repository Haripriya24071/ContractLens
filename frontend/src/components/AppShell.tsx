"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, Inbox, Calendar, Bell, ShieldCheck, LogIn, LogOut } from "lucide-react";
import { api, getStoredToken, setStoredToken } from "@/lib/api";
import type { UserAccount } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/contracts", label: "Fragments", icon: FileText },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/timeline", label: "Timeline", icon: Calendar },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/audit", label: "Audit & Roles", icon: ShieldCheck },
];

export function AppShell({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserAccount | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    api
      .me()
      .then(setUser)
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      });
  }, [pathname]);

  const handleSignOut = () => {
    setStoredToken(null);
    setUser(null);
    router.push("/login");
  };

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

          {/* Centered archival circular monogram matching Fragments video */}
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

          {user ? (
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right leading-tight hidden sm:block">
                <div className="text-xs font-medium">{user.full_name}</div>
                <div className={`text-[10px] uppercase tracking-wider font-semibold ${dark ? "text-mustard" : "text-cobalt"}`}>
                  {user.role}
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className={`p-1.5 rounded border ${
                  dark ? "border-white/20 hover:bg-white/10 text-cream/80" : "border-ink/20 hover:bg-ink/10 text-ink/70"
                }`}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                dark
                  ? "bg-mustard text-ink hover:bg-mustard/90"
                  : "bg-cobalt text-cream hover:bg-cobalt/90"
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </Link>
          )}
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
        ContractLens · Unindexed Materials / Verified Obligations · Not legal advice. Dates &amp; money are calculated in code.
      </footer>
    </div>
  );
}
