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
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function LandingPage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const next = clamp01(-rect.top / total);
      setP(next);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // ============================================================================
  // Continuous 3-Phase Truck Choreography (0.0 -> 1.0)
  //   Phase A (0.00 -> 0.45): Side-view truck drives horizontally left -> center
  //   Phase B (0.42 -> 0.65): Camera flips top-down, road curves into T-intersection,
  //                           truck smoothly rotates 90deg (horizontal -> vertical!)
  //   Phase C (0.65 -> 1.00): Top-down truck drives straight DOWN the vertical road
  //                           between Reliability & Tracking panels into Cobalt spine
  // ============================================================================
  const hRaw = clamp01(p / 0.45);
  const hEase = easeInOut(hRaw);
  const turnRaw = clamp01((p - 0.42) / 0.23);
  const turnEase = easeInOut(turnRaw);
  const vRaw = clamp01((p - 0.65) / 0.35);
  const vEase = easeInOut(vRaw);

  // Side truck horizontally slides left -> center, fades out cleanly during camera flip
  const sideTruckX = -12 + hEase * 46; // in vw
  const sideTruckOpacity = 1 - clamp01((p - 0.40) / 0.10);

  // Lower dark band rises slightly and fades into the full vertical intersection canvas
  const horizontalRoadOpacity = 1 - clamp01((p - 0.46) / 0.14);

  // Top-down curved intersection panels slide inward with rounded highway corners
  const intersectionOpacity = clamp01((p - 0.42) / 0.12);
  const leftPanelX = (1 - turnEase) * -42; // %
  const rightPanelX = (1 - turnEase) * 42; // %

  // Top-down truck: fades in at center horizontally (-90deg), rotates to 0deg (pointing straight down),
  // then drives straight DOWN the vertical center road!
  const topTruckOpacity = clamp01((p - 0.44) / 0.08);
  const topTruckRotate = -90 + turnEase * 90; // -90deg (facing right) -> 0deg (facing down)
  const topTruckY = -6 + vEase * 38; // vh

  // Cobalt spine rises at the bottom of the vertical road as truck arrives
  const spineRise = (1 - clamp01((p - 0.72) / 0.28)) * 100; // %

  // Service index highlighted during horizontal drive
  const activeService = Math.min(3, Math.floor(hRaw * 4));
  const SERVICES = [
    { icon: FileSearch, color: "#1C34A6", num: "01", title: "Verified Extraction", desc: "7 key fields extracted with verbatim quotes. Rejected if not in the text." },
    { icon: ShieldAlert, color: "#A61C34", num: "02", title: "Risk & Conflict Flags", desc: "Missing liability caps, vague clauses, prompt-injections, and SOW conflicts." },
    { icon: CalendarClock, color: "#F2CE47", darkText: true, num: "03", title: "Python Date Engine", desc: "Auto-renewal notice dates & INR fees computed in code, never the LLM." },
    { icon: FileSignature, color: "#C26B91", darkText: true, num: "04", title: "One-Click Drafts", desc: "Draft renewal, termination, or SLA credit notices citing the clause." },
  ];

  return (
    <div className="min-h-screen bg-void text-cream overflow-x-clip">
      {/* Minimal archival top bar */}
      <header className="fixed top-0 inset-x-0 z-50 h-14 bg-void/85 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <nav className="hidden sm:flex items-center gap-6 text-xs font-medium tracking-wide text-cream/75">
            <a href="#journey" className="hover:text-cream transition-colors">Journey</a>
            <Link href="/timeline" className="hover:text-cream transition-colors">Timeline</Link>
            <Link href="/inbox" className="hover:text-cream transition-colors">Inbox</Link>
            <Link href="/alerts" className="hover:text-cream transition-colors">Alerts</Link>
          </nav>

          <Link href="/" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/70 font-doc text-xs font-bold tracking-tight">
            CL
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/audit" className="text-xs font-medium text-cream/75 hover:text-cream">
              Audit Export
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

      {/* OPENING HERO: Vertical Cobalt Dossier Spine */}
      <section className="relative min-h-[92vh] pt-14 flex items-center overflow-hidden bg-gradient-to-b from-[#0E1E6B] via-cobalt to-[#0A102E]">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[260px] sm:w-[320px] opacity-90 overflow-hidden">
          <div className="animate-spine kinetic-motion flex flex-col gap-3 py-3">
            {[...SPINE_BLOCKS, ...SPINE_BLOCKS].map((row, idx) => (
              <div key={idx} className="grid grid-cols-4 gap-2 px-3 py-2.5 rounded bg-void/85 border border-white/15 shadow-lg">
                {row.map((color, ci) => (
                  <div key={ci} className="h-20 rounded-sm" style={{ backgroundColor: color }} />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void/92 via-void/55 to-void/92" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-mustard/50 bg-void/70 text-[11px] uppercase tracking-widest text-mustard font-semibold">
              <span className="h-2 w-2 rounded-full bg-mustard" />
              AI Agent Hackathon 2027 · Problem Statement 4
            </div>
            <h1 className="font-doc text-5xl sm:text-6xl font-semibold leading-[1.05] tracking-tight text-cream">
              Every contract, carried from{" "}
              <mark className="source-highlight">clause to action</mark>.
            </h1>
            <p className="text-base sm:text-lg text-cream/80 max-w-xl leading-relaxed">
              Scroll to watch the dossier carrier move horizontally through extraction, then turn vertically down the deadline highway into your Fragments archive.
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
                &ldquo;This Agreement shall automatically renew unless either party delivers{" "}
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

      {/* ========================================================================
          ONE CONTINUOUS SCROLL-CHOREOGRAPHED TRUCK STAGE (420vh)
          Horizontal side-view drive -> camera flip & 90° curve -> vertical road drive!
         ======================================================================== */}
      <section id="journey" ref={stageRef} className="relative h-[420vh] bg-void">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-void">
          {/* Scroll progress indicator pill */}
          <div className="pointer-events-none fixed bottom-5 right-6 z-40 px-3 py-1.5 rounded-full bg-void/85 border border-white/15 text-[10px] font-mono tracking-wider text-cream/75 backdrop-blur">
            {p < 0.43 ? "HORIZONTAL · SERVICES" : p < 0.66 ? "TURNING · VERTICAL ROAD" : "MILESTONES · ARCHIVE"} · {Math.round(p * 100)}%
          </div>

          {/* ---------- PHASE A: HORIZONTAL SIDE-VIEW STAGE ---------- */}
          <div
            className="absolute inset-0 flex flex-col pointer-events-none transition-opacity duration-150"
            style={{ opacity: horizontalRoadOpacity }}
          >
            {/* Upper cream horizon with giant watermark */}
            <div className="relative flex-1 bg-cream overflow-hidden flex items-end">
              <div
                className="kinetic-motion select-none font-ui font-black uppercase text-[14vw] leading-none tracking-tighter text-ink/[0.06] whitespace-nowrap pb-6"
                style={{ transform: `translateX(${8 - hEase * 32}%)` }}
              >
                OUR SERVICES · CLAUSE · PROOF · ACTION
              </div>

              {/* Side-view ContractLens carrier truck driving horizontally along the top of the dark road */}
              <div
                className="kinetic-motion absolute bottom-0 left-0 w-[300px] sm:w-[400px] will-change-transform"
                style={{
                  transform: `translateX(${sideTruckX}vw)`,
                  opacity: sideTruckOpacity,
                }}
              >
                <svg viewBox="0 0 460 155" className="w-full h-auto drop-shadow-2xl" aria-label="ContractLens carrier truck">
                  <rect x="14" y="28" width="290" height="82" rx="4" fill="#141414" />
                  <rect x="20" y="34" width="66" height="70" rx="2" fill="#1C34A6" />
                  <rect x="90" y="34" width="66" height="70" rx="2" fill="#A61C34" />
                  <rect x="160" y="34" width="66" height="70" rx="2" fill="#F2CE47" />
                  <rect x="230" y="34" width="68" height="70" rx="2" fill="#C26B91" />
                  <text x="53" y="73" textAnchor="middle" fill="#EFECE4" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">FACTS</text>
                  <text x="123" y="73" textAnchor="middle" fill="#EFECE4" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">FLAGS</text>
                  <text x="193" y="73" textAnchor="middle" fill="#1A1918" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">DATES</text>
                  <text x="264" y="73" textAnchor="middle" fill="#1A1918" fontSize="9" fontWeight="700" fontFamily="IBM Plex Sans, sans-serif">DRAFT</text>
                  <rect x="10" y="110" width="320" height="10" rx="2" fill="#141414" />
                  <path d="M318 52 H382 L412 88 V120 H318 Z" fill="#1C34A6" stroke="#141414" strokeWidth="2" />
                  <path d="M342 60 H376 L396 84 H342 Z" fill="#EFECE4" opacity="0.92" />
                  <rect x="398" y="102" width="16" height="8" rx="1" fill="#F2CE47" />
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

            {/* Lower dark road with services switching live as truck passes */}
            <div className="bg-void text-cream border-t-2 border-mustard/60 h-[44vh] px-6 py-8 flex items-center">
              <div className="max-w-6xl mx-auto w-full space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <h2 className="font-doc text-2xl sm:text-4xl font-semibold">
                    Everything your contracts need <span className="text-mustard">under one roof</span>.
                  </h2>
                  <span className="text-[11px] font-mono text-cream/55">KEEP SCROLLING TO TURN ↓</span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {SERVICES.map((s, idx) => {
                    const Icon = s.icon;
                    const isActive = idx <= activeService;
                    return (
                      <div
                        key={s.num}
                        className={`rounded-md p-4 border transition-all duration-300 ${
                          isActive ? "border-white/25 bg-white/[0.06] opacity-100" : "border-white/5 opacity-30"
                        }`}
                      >
                        <div
                          className={`inline-flex h-8 w-8 items-center justify-center rounded mb-2.5 ${s.darkText ? "text-ink" : "text-cream"}`}
                          style={{ backgroundColor: s.color }}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="text-[10px] font-mono text-cream/50">{s.num}</div>
                        <h3 className="font-semibold text-sm">{s.title}</h3>
                        <p className="text-xs text-cream/70 mt-1 leading-relaxed">{s.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ---------- PHASE B & C: CURVED DARK HIGHWAY INTERSECTION + VERTICAL DRIVE ---------- */}
          <div
            className="absolute inset-0 bg-void overflow-hidden pointer-events-none"
            style={{ opacity: intersectionOpacity }}
          >
            {/* Left cream corner panel (forms the left side of the curved vertical black road!) */}
            <div
              className="kinetic-motion absolute top-14 bottom-0 left-0 w-[calc(50%-56px)] bg-cream text-ink rounded-tr-[64px] p-8 sm:p-14 flex flex-col justify-center shadow-2xl will-change-transform"
              style={{ transform: `translateX(${leftPanelX}%)` }}
            >
              <div className="max-w-sm space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-widest text-cobalt">
                  ContractLens Guarantee
                </div>
                <h2 className="font-doc text-3xl sm:text-5xl font-semibold leading-[1.06] tracking-tight">
                  Reliability at every milestone.
                </h2>
                <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                  As the dossier carrier turns onto the vertical deadline highway, every extracted fact stays linked to its highlighted source clause in the binder.
                </p>
                <div className="pt-2 space-y-1.5 text-xs font-mono text-ink/65">
                  <div>● 100% Python date &amp; INR calculations</div>
                  <div>● Unverified quotes automatically rejected</div>
                  <div>● Prompt-injection clauses flagged</div>
                </div>
              </div>
            </div>

            {/* Right cream corner panel (forms the right side of the curved vertical black road!) */}
            <div
              className="kinetic-motion absolute top-14 bottom-0 right-0 w-[calc(50%-56px)] bg-cream text-ink rounded-tl-[64px] p-8 sm:p-14 flex flex-col justify-center shadow-2xl will-change-transform"
              style={{ transform: `translateX(${rightPanelX}%)` }}
            >
              <div className="max-w-sm ml-auto space-y-6">
                {[
                  { tag: "REAL-TIME INBOX", title: "What do I do this week?", desc: "Overdue items stay on top. Snoozing can never pass the deadline.", color: "bg-crimson" },
                  { tag: "FAMILY COMPARE", title: "Spot conflicting SOWs", desc: "Side-by-side diffs catch Net 15 overrides, fee hikes, and liability shifts.", color: "bg-cobalt" },
                  { tag: "TEAM HANDOVER", title: "One-page printable card", desc: "We owe, they owe, money, and key dates ready to print as PDF.", color: "bg-plum" },
                ].map((m, idx) => (
                  <div
                    key={m.tag}
                    className={`space-y-1 transition-all duration-300 ${vRaw >= idx * 0.25 ? "opacity-100 translate-y-0" : "opacity-30 translate-y-2"}`}
                  >
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider text-cream ${m.color}`}>
                      {m.tag}
                    </span>
                    <h3 className="font-doc text-lg sm:text-xl font-semibold">{m.title}</h3>
                    <p className="text-xs text-ink/70 leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle dashed lane markings down the center black road */}
            <div className="absolute top-14 bottom-0 left-1/2 -translate-x-1/2 w-[112px] flex flex-col items-center py-6 gap-6 opacity-25">
              {Array.from({ length: 14 }).map((_, i) => (
                <div key={i} className="w-1 h-7 rounded-full bg-mustard" />
              ))}
            </div>

            {/* Cobalt dossier spine rising up at the bottom of the vertical road (matching 00:26 of video!) */}
            <div
              className="kinetic-motion absolute bottom-0 left-1/2 -translate-x-1/2 w-[160px] h-40 rounded-t-xl bg-cobalt border-t-4 border-x-4 border-void shadow-2xl overflow-hidden flex flex-col gap-1.5 p-2 will-change-transform"
              style={{ transform: `translate(-50%, ${spineRise}%)` }}
            >
              {SPINE_BLOCKS.slice(0, 3).map((row, ri) => (
                <div key={ri} className="grid grid-cols-4 gap-1 flex-1">
                  {row.map((col, ci) => (
                    <div key={ci} className="rounded-[2px]" style={{ backgroundColor: col }} />
                  ))}
                </div>
              ))}
            </div>

            {/* THE EXACT TOP-DOWN TRUCK:
                Rotates smoothly from -90deg (horizontal) -> 0deg (vertical) during curve,
                then drives STRAIGHT DOWN the vertical center road into the cobalt spine! */}
            <div
              className="kinetic-motion absolute top-[22vh] left-1/2 z-30 will-change-transform"
              style={{
                opacity: topTruckOpacity,
                transform: `translate(-50%, ${topTruckY}vh) rotate(${topTruckRotate}deg)`,
              }}
            >
              <svg viewBox="0 0 88 260" className="w-[74px] sm:w-[82px] h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]" aria-label="Top-down ContractLens carrier truck">
                {/* Trailer flatbed body */}
                <rect x="10" y="8" width="68" height="176" rx="6" fill="#EFECE4" stroke="#141414" strokeWidth="3" />
                {/* 4 stacked Fragments colored containers visible from above */}
                <rect x="16" y="16" width="56" height="36" rx="2" fill="#1C34A6" />
                <rect x="16" y="56" width="56" height="36" rx="2" fill="#A61C34" />
                <rect x="16" y="96" width="56" height="36" rx="2" fill="#F2CE47" />
                <rect x="16" y="136" width="56" height="40" rx="2" fill="#C26B91" />
                {/* Corrugated roof lines */}
                {[28, 40, 68, 80, 108, 120, 148, 162].map((y) => (
                  <line key={y} x1="20" y1={y} x2="68" y2={y} stroke="rgba(20,20,20,0.22)" strokeWidth="1.5" />
                ))}
                {/* Hitch */}
                <rect x="34" y="184" width="20" height="12" fill="#141414" />
                {/* Top-down truck cab facing straight DOWN */}
                <rect x="14" y="194" width="60" height="54" rx="10" fill="#1C34A6" stroke="#141414" strokeWidth="3" />
                {/* Windshield */}
                <path d="M22 222 H66 L62 238 H26 Z" fill="#EFECE4" opacity="0.92" />
                {/* Headlights */}
                <rect x="19" y="244" width="14" height="5" rx="2" fill="#F2CE47" />
                <rect x="55" y="244" width="14" height="5" rx="2" fill="#F2CE47" />
                {/* Side mirrors */}
                <rect x="4" y="218" width="9" height="6" rx="2" fill="#141414" />
                <rect x="75" y="218" width="9" height="6" rx="2" fill="#141414" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA directly into Fragments Archive */}
      <section className="relative z-40 bg-void text-cream py-24 px-6 text-center space-y-6 border-t border-white/10">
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
