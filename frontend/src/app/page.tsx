"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileSearch, CalendarClock, FileSignature, ShieldAlert } from "lucide-react";

const SPINE_BLOCKS = [
  ["#1C34A6", "#A61C34", "#EFECE4", "#F2CE47"],
  ["#5B28A6", "#F2CE47", "#C26B91", "#1C34A6"],
  ["#A61C34", "#EFECE4", "#1C34A6", "#F2CE47"],
  ["#C26B91", "#5B28A6", "#EFECE4", "#A61C34"],
  ["#1C34A6", "#F2CE47", "#A61C34", "#EFECE4"],
  ["#5B28A6", "#C26B91", "#F2CE47", "#1C34A6"],
];

export default function LandingPage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [truckProgress, setTruckProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const passed = Math.min(total, Math.max(0, -rect.top));
      setTruckProgress(passed / total);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Truck drives smoothly from -10% to +72% horizontally as user scrolls through the sticky track
  const truckX = -8 + truckProgress * 78;

  return (
    <div className="min-h-screen bg-void text-cream overflow-x-clip">
      {/* Minimal archival top bar matching Fragments */}
      <header className="fixed top-0 inset-x-0 z-40 h-14 bg-void/85 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <nav className="hidden sm:flex items-center gap-6 text-xs font-medium tracking-wide text-cream/75">
            <a href="#flow" className="hover:text-cream transition-colors">Flow</a>
            <a href="#milestones" className="hover:text-cream transition-colors">Milestones</a>
            <Link href="/timeline" className="hover:text-cream transition-colors">Timeline</Link>
            <Link href="/inbox" className="hover:text-cream transition-colors">Inbox</Link>
          </nav>

          <Link href="/" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/70 font-doc text-xs font-bold tracking-tight">
            CL
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs font-medium text-cream/75 hover:text-cream">
              Sign in
            </Link>
            <Link
              href="/contracts"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold bg-mustard text-ink hover:bg-mustard/90 transition-colors"
            >
              Open Archive
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* SECTION 1: Vertical Cobalt Contract Spine Stream (truck video opening recolored in Fragments palette) */}
      <section className="relative min-h-screen pt-14 flex items-center overflow-hidden bg-gradient-to-b from-[#0E1E6B] via-cobalt to-[#0B1233]">
        {/* Animated vertical dossier spine down the center */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[260px] sm:w-[320px] opacity-90 overflow-hidden">
          <div className="animate-spine kinetic-motion flex flex-col gap-3 py-3">
            {[...SPINE_BLOCKS, ...SPINE_BLOCKS].map((row, idx) => (
              <div key={idx} className="grid grid-cols-4 gap-2 px-3 py-2.5 rounded bg-ink/80 border border-white/15 shadow-lg">
                {row.map((color, ci) => (
                  <div
                    key={ci}
                    className="h-20 rounded-sm border border-black/20"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Soft dark vignette so typography is ultra crisp */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void/90 via-void/55 to-void/90" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-mustard/50 bg-void/70 text-[11px] uppercase tracking-widest text-mustard font-semibold">
              <span className="h-2 w-2 rounded-full bg-mustard" />
              AI Agent Hackathon 2027 · Problem Statement 4
            </div>
            <h1 className="font-doc text-5xl sm:text-6xl font-semibold leading-[1.06] tracking-tight text-cream">
              Every contract, carried from{" "}
              <mark className="source-highlight">clause to action</mark>.
            </h1>
            <p className="text-base sm:text-lg text-cream/80 max-w-xl leading-relaxed">
              Upload agreements, amendments, and SOWs. ContractLens verifies every verbatim quote,
              calculates notice deadlines in Python, flags conflicts, and drafts your next notice.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/contracts?demo=load"
                className="inline-flex items-center gap-2 px-5 py-3 rounded text-sm font-semibold bg-mustard text-ink hover:bg-mustard/90 transition-colors"
              >
                Open Fragments Archive
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contracts"
                className="inline-flex items-center gap-2 px-5 py-3 rounded text-sm font-semibold border border-cream/35 text-cream hover:bg-white/10 transition-colors"
              >
                Upload a contract
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg overflow-hidden border border-white/15 bg-cream text-ink shadow-2xl">
              <div className="px-4 py-2 bg-crimson text-cream text-[11px] font-semibold uppercase tracking-wider flex justify-between">
                <span>File #001 · Verified Excerpt</span>
                <span>Clause 3.1</span>
              </div>
              <div className="p-5 font-doc text-sm leading-relaxed">
                &ldquo;This Agreement shall automatically renew for twelve (12) months unless either party delivers{" "}
                <mark className="source-highlight">written Notice of non-renewal at least 60 days prior to the Expiration Date</mark>.&rdquo;
              </div>
              <div className="px-5 py-3.5 bg-void text-cream flex items-center justify-between text-xs">
                <span>Last safe date: <strong className="text-mustard">2027-01-30</strong></span>
                <span className="px-2 py-0.5 rounded bg-crimson text-cream font-semibold">Auto-renew risk</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Horizontal Scroll-Driven Truck Carrier Stage (recolored in Fragments palette!) */}
      <section id="flow" ref={trackRef} className="relative h-[220vh] bg-void">
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden bg-gradient-to-b from-cream via-cream to-void">
          {/* Upper Cream Horizon with Giant Watermark Typography */}
          <div className="relative flex-1 flex items-end pb-4 overflow-hidden">
            <div
              className="kinetic-motion pointer-events-none select-none font-ui font-black uppercase text-[14vw] leading-none tracking-tighter text-ink/[0.06] whitespace-nowrap"
              style={{ transform: `translateX(${10 - truckProgress * 35}%)` }}
            >
              CLAUSE · PROOF · MONEY · ACTION
            </div>

            {/* SVG Carrier Truck hauling colored Fragments dossiers horizontally! */}
            <div
              className="kinetic-motion absolute bottom-0 left-0 w-[340px] sm:w-[440px] z-20 will-change-transform"
              style={{ transform: `translateX(${truckX}vw)` }}
            >
              <svg viewBox="0 0 460 155" className="w-full h-auto drop-shadow-2xl" aria-label="ContractLens dossier carrier truck">
                {/* Stacked archival contract containers on flatbed */}
                <rect x="14" y="28" width="290" height="82" rx="4" fill="#1A1918" stroke="#1A1918" strokeWidth="2" />
                <rect x="20" y="34" width="66" height="70" rx="2" fill="#1C34A6" />
                <rect x="90" y="34" width="66" height="70" rx="2" fill="#A61C34" />
                <rect x="160" y="34" width="66" height="70" rx="2" fill="#F2CE47" />
                <rect x="230" y="34" width="68" height="70" rx="2" fill="#C26B91" />
                {/* Subtle dossier lines on containers */}
                <text x="53" y="73" textAnchor="middle" fill="#EFECE4" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">FACTS</text>
                <text x="123" y="73" textAnchor="middle" fill="#EFECE4" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">FLAGS</text>
                <text x="193" y="73" textAnchor="middle" fill="#1A1918" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">DATES</text>
                <text x="264" y="73" textAnchor="middle" fill="#1A1918" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">DRAFT</text>
                {/* Trailer chassis */}
                <rect x="10" y="110" width="320" height="10" rx="2" fill="#141414" />
                {/* Cab */}
                <path d="M318 52 H382 L412 88 V120 H318 Z" fill="#1C34A6" stroke="#141414" strokeWidth="2" />
                <path d="M342 60 H376 L396 84 H342 Z" fill="#EFECE4" opacity="0.92" />
                <rect x="398" y="102" width="16" height="8" rx="1" fill="#F2CE47" />
                {/* Wheels */}
                {[58, 96, 134, 344, 392].map((cx) => (
                  <g key={cx}>
                    <circle cx={cx} cy="126" r="16" fill="#141414" />
                    <circle cx={cx} cy="126" r="7" fill="#EFECE4" />
                    <circle cx={cx} cy="126" r="3" fill="#A61C34" />
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Lower Dark Road with Scroll-Revealed Service Columns */}
          <div className="bg-void text-cream border-t-2 border-mustard/60 py-12 px-6">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <h2 className="font-doc text-3xl sm:text-4xl font-semibold">
                  Everything your contracts need <span className="text-mustard">under one roof</span>.
                </h2>
                <span className="text-xs font-mono text-cream/55">
                  SCROLL PROGRESS · {Math.round(truckProgress * 100)}%
                </span>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { icon: FileSearch, color: "#1C34A6", num: "01", title: "Verified Extraction", desc: "7 key fields extracted with verbatim quotes. Rejected if not in the text." },
                  { icon: ShieldAlert, color: "#A61C34", num: "02", title: "Risk & Conflict Flags", desc: "Missing liability caps, vague clauses, prompt-injections, and SOW conflicts." },
                  { icon: CalendarClock, color: "#F2CE47", textDark: true, num: "03", title: "Python Date Engine", desc: "Auto-renewal notice dates & INR fees computed in code, never the LLM." },
                  { icon: FileSignature, color: "#C26B91", textDark: true, num: "04", title: "One-Click Drafts", desc: "Draft renewal, termination, or SLA credit notices citing the clause." },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  const active = truckProgress >= idx * 0.2;
                  return (
                    <div
                      key={item.num}
                      className={`rounded-md p-5 border transition-all duration-500 ${
                        active ? "opacity-100 translate-y-0 border-white/20 bg-white/[0.04]" : "opacity-35 translate-y-3 border-white/5"
                      }`}
                    >
                      <div
                        className={`inline-flex h-8 w-8 items-center justify-center rounded mb-3 ${item.textDark ? "text-ink" : "text-cream"}`}
                        style={{ backgroundColor: item.color }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="text-[11px] font-mono text-cream/50 mb-1">{item.num}</div>
                      <h3 className="font-semibold text-base mb-1">{item.title}</h3>
                      <p className="text-xs text-cream/70 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Top-Down Vertical Road Split ("Reliability at every milestone") */}
      <section id="milestones" className="relative bg-cream text-ink py-20 sm:py-28 border-y border-ink/15 overflow-hidden">
        {/* Vertical dark road in center matching end of scroll-animation.mp4 */}
        <div className="hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 bg-void">
          <div className="h-full w-full flex flex-col items-center justify-center gap-6">
            <div className="w-10 h-44 rounded-sm bg-cream/95 border-2 border-void shadow-xl flex flex-col p-1 gap-1">
              <div className="flex-1 bg-cobalt rounded-[1px]" />
              <div className="flex-1 bg-crimson rounded-[1px]" />
              <div className="flex-1 bg-mustard rounded-[1px]" />
              <div className="flex-1 bg-mauve rounded-[1px]" />
            </div>
            <div className="w-10 h-8 rounded-b-md bg-cobalt border-2 border-cream/70" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 md:gap-40 items-center relative z-10">
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-widest text-cobalt">
              ContractLens Guarantee
            </div>
            <h2 className="font-doc text-4xl sm:text-5xl font-semibold leading-tight tracking-tight">
              Reliability at every milestone.
            </h2>
            <p className="text-sm text-ink/75 leading-relaxed max-w-sm">
              Every insight links straight back to its highlighted clause inside the punched binder dossier.
              Humans always confirm and approve.
            </p>
          </div>

          <div className="space-y-6">
            {[
              { tag: "REAL-TIME INBOX", title: "What do I do this week?", desc: "Overdue items stay on top. Snoozing can never pass the contractual deadline.", color: "bg-crimson" },
              { tag: "FAMILY COMPARE", title: "Spot conflicting SOWs", desc: "Side-by-side diffs catch Net 15 overrides, fee hikes, and liability shifts instantly.", color: "bg-cobalt" },
              { tag: "TEAM HANDOVER", title: "One-page printable card", desc: "We owe, they owe, money, and key dates ready to print as PDF for Finance or Legal.", color: "bg-plum" },
            ].map((m) => (
              <div key={m.tag} className="space-y-1">
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider text-cream ${m.color}`}>
                  {m.tag}
                </span>
                <h3 className="font-doc text-xl font-semibold">{m.title}</h3>
                <p className="text-sm text-ink/70">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: CTA into Fragments Archive */}
      <section className="bg-void text-cream py-20 px-6 text-center space-y-6">
        <div className="text-xs uppercase tracking-widest text-mauve font-semibold">
          Unindexed Materials · Ready to Review
        </div>
        <h2 className="font-doc text-4xl sm:text-5xl font-semibold max-w-2xl mx-auto leading-tight">
          Step into the <span className="text-mustard">Fragments</span> contract archive.
        </h2>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/contracts?demo=load"
            className="inline-flex items-center gap-2 px-6 py-3 rounded text-sm font-semibold bg-mustard text-ink hover:bg-mustard/90 transition-colors"
          >
            Load Sample Family &amp; Explore
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/audit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded text-sm font-semibold border border-cream/30 text-cream hover:bg-white/10 transition-colors"
          >
            Audit Log &amp; Roles
          </Link>
        </div>
        <p className="text-[11px] text-cream/45 pt-4">
          ContractLens assists business contract review. It does not provide legal advice.
        </p>
      </section>
    </div>
  );
}
