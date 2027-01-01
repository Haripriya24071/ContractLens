"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const SPINE_ROWS = [
  ["#1C34A6", "#A61C34", "#EFECE4", "#F2CE47"],
  ["#5B28A6", "#F2CE47", "#C26B91", "#1C34A6"],
  ["#A61C34", "#EFECE4", "#1C34A6", "#F2CE47"],
  ["#C26B91", "#5B28A6", "#EFECE4", "#A61C34"],
  ["#1C34A6", "#F2CE47", "#A61C34", "#EFECE4"],
  ["#5B28A6", "#C26B91", "#F2CE47", "#1C34A6"],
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
      setP(clamp01(-rect.top / total));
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

  // Exact scroll-animation.mp4 choreography mapped 0.0 -> 1.0:
  // 0.00 - 0.44: Side-view truck drives left -> center along flush dark road under giant watermark
  // 0.42 - 0.64: Road flips top-down, rounded cream corners close into curved T-intersection,
  //              truck smoothly rotates -90deg (right) -> 0deg (down)
  // 0.64 - 1.00: Top-down truck drives straight DOWN center black road between editorial panels
  //              into the rising cobalt dossier spine at bottom
  const h = easeInOut(clamp01(p / 0.44));
  const turn = easeInOut(clamp01((p - 0.42) / 0.22));
  const v = easeInOut(clamp01((p - 0.64) / 0.36));

  const sideX = -10 + h * 46; // vw
  const sideBandOpacity = 1 - clamp01((p - 0.44) / 0.12);
  const sideTruckOpacity = 1 - clamp01((p - 0.40) / 0.08);

  const interOpacity = clamp01((p - 0.42) / 0.10);
  const leftCornerX = (1 - turn) * -55; // %
  const rightCornerX = (1 - turn) * 55; // %

  const topOpacity = clamp01((p - 0.42) / 0.07);
  const topRotate = -90 + turn * 90;
  const topY = -4 + v * 46; // vh

  const spineRise = (1 - clamp01((p - 0.72) / 0.28)) * 105; // %

  const SERVICES = [
    { num: "01", title: "VERIFIED EXTRACTION", desc: "Parties, dates, renewal, payment, termination, and SLA — every quote verified verbatim." },
    { num: "02", title: "RISK & CONFLICT FLAGS", desc: "Flags missing liability caps, vague timelines, prompt-injection lines, and SOW overrides." },
    { num: "03", title: "PYTHON DATE ENGINE", desc: "Notice deadlines and INR fees computed deterministically in Python, never by the LLM." },
    { num: "04", title: "ONE-CLICK DRAFTS", desc: "Draft non-renewal, termination, or credit claim notices citing the exact clause." },
  ];
  const serviceShift = h * -18; // % horizontal pan matching 00:12-00:18

  return (
    <div className="min-h-screen bg-void text-cream overflow-x-clip">
      {/* Minimal navbar matching both references */}
      <header className="fixed top-0 inset-x-0 z-50 h-14 bg-void/80 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-full grid grid-cols-3 items-center">
          <nav className="flex items-center gap-5 text-xs text-cream/65">
            <a href="#journey" className="hover:text-cream">Journey</a>
            <Link href="/contracts" className="hover:text-cream">Fragments</Link>
            <Link href="/inbox" className="hover:text-cream">Inbox</Link>
            <Link href="/timeline" className="hover:text-cream">Timeline</Link>
          </nav>
          <div className="flex justify-center">
            <Link href="/" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream/80 font-doc text-[11px] font-bold">
              CL
            </Link>
          </div>
          <div className="flex items-center justify-end gap-5 text-xs">
            <Link href="/audit" className="text-cream/65 hover:text-cream">Audit</Link>
            <Link href="/contracts" className="px-3.5 py-1.5 rounded-full bg-mustard text-ink font-semibold hover:bg-mustard/90">
              Archive
            </Link>
          </div>
        </div>
      </header>

      {/* OPENING: Aerial cobalt container-spine ship stream (frames 00:00 - 00:04) */}
      <section className="relative h-screen w-full overflow-hidden bg-gradient-to-b from-[#060E35] via-cobalt to-[#050A26] flex items-center justify-center">
        {/* Wake lines flanking the center dossier spine */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[380px] border-x border-white/15 opacity-60" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[250px] overflow-hidden">
          <div className="animate-spine kinetic-motion flex flex-col gap-3 py-3">
            {[...SPINE_ROWS, ...SPINE_ROWS].map((row, ri) => (
              <div key={ri} className="grid grid-cols-4 gap-1.5 p-2 rounded-sm bg-void/85 border border-white/15">
                {row.map((col, ci) => (
                  <div key={ci} className="h-24 rounded-[1px]" style={{ backgroundColor: col }} />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Minimal corner editorial copy matching frames 00:04 */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 w-full grid md:grid-cols-3 items-center gap-8">
          <div className="space-y-2 md:text-left text-center bg-void/55 backdrop-blur-sm p-4 rounded border border-white/10">
            <div className="text-[10px] uppercase tracking-[0.2em] text-mustard font-semibold">
              Compliance you can verify
            </div>
            <p className="text-xs text-cream/75 leading-relaxed">
              Every extracted fact must match a verbatim quote inside the document, or it is rejected.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="text-[10px] uppercase tracking-[0.28em] text-cream/70">ContractLens · 2027</div>
            <h1 className="font-doc text-5xl sm:text-6xl font-medium tracking-tight leading-none text-cream drop-shadow-lg">
              Clause to<br />Action
            </h1>
            <div className="flex justify-center gap-2.5 pt-2">
              <Link href="/contracts" className="px-4 py-2 rounded-full bg-mustard text-ink text-xs font-semibold hover:bg-mustard/90">
                Open Fragments
              </Link>
              <a href="#journey" className="px-4 py-2 rounded-full border border-cream/50 text-cream text-xs font-medium hover:bg-white/10">
                Scroll journey ↓
              </a>
            </div>
          </div>

          <div className="space-y-2 md:text-right text-center bg-void/55 backdrop-blur-sm p-4 rounded border border-white/10">
            <div className="text-[10px] uppercase tracking-[0.2em] text-mauve font-semibold">
              Deterministic math
            </div>
            <p className="text-xs text-cream/75 leading-relaxed">
              Dates, notice windows, and INR penalties are calculated strictly in Python — never guessed by an LLM.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================
          EXACT CONTINUOUS HORIZONTAL -> CURVE -> VERTICAL ROAD SEQUENCE (440vh)
         ======================================================================== */}
      <section id="journey" ref={stageRef} className="relative h-[440vh] bg-void">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-void">
          {/* PHASE 1: Pure Cream Top Horizon + Flush Side-View Truck + Pure Black Bottom Road */}
          <div className="absolute inset-0 flex flex-col" style={{ opacity: sideBandOpacity }}>
            {/* Top cream horizon */}
            <div className="relative h-[50vh] bg-cream overflow-hidden flex items-end">
              <div
                className="kinetic-motion select-none font-ui font-black uppercase text-[18vw] leading-[0.82] tracking-tighter text-ink/[0.06] whitespace-nowrap"
                style={{ transform: `translateX(${4 - h * 26}%)` }}
              >
                OUR SERVICES
              </div>

              {/* Minimal side-view truck flush on the black road */}
              <div
                className="kinetic-motion absolute bottom-[-2px] left-0 w-[300px] sm:w-[410px] will-change-transform"
                style={{ transform: `translateX(${sideX}vw)`, opacity: sideTruckOpacity }}
              >
                <svg viewBox="0 0 460 150" className="w-full h-auto" aria-label="Side view ContractLens truck">
                  {/* Flat trailer in Fragments palette blocks */}
                  <rect x="12" y="24" width="296" height="84" fill="#EFECE4" stroke="#141414" strokeWidth="2.5" />
                  <rect x="16" y="28" width="70" height="76" fill="#1C34A6" />
                  <rect x="89" y="28" width="70" height="76" fill="#A61C34" />
                  <rect x="162" y="28" width="70" height="76" fill="#F2CE47" />
                  <rect x="235" y="28" width="69" height="76" fill="#C26B91" />
                  <rect x="12" y="108" width="320" height="10" fill="#141414" />
                  {/* Cab */}
                  <path d="M316 46 H386 L414 84 V118 H316 Z" fill="#1A1918" />
                  <path d="M342 54 H380 L398 79 H342 Z" fill="#EFECE4" />
                  <rect x="402" y="100" width="12" height="7" fill="#F2CE47" />
                  {/* Wheels */}
                  {[58, 96, 134, 342, 390].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy="126" r="15" fill="#141414" stroke="#EFECE4" strokeWidth="2" />
                      <circle cx={cx} cy="126" r="5" fill="#F2CE47" />
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Bottom pure black road (clean open editorial typography, zero card clutter!) */}
            <div className="h-[50vh] bg-void text-cream px-6 flex flex-col justify-between py-10 overflow-hidden">
              <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-start justify-between gap-8">
                <div className="md:w-[42%] shrink-0">
                  <h2 className="font-ui font-bold uppercase text-3xl sm:text-5xl leading-[0.98] tracking-tight">
                    EVERYTHING YOUR<br />
                    CONTRACTS NEED<br />
                    <span className="text-cream/40">UNDER ONE ROOF.</span>
                  </h2>
                </div>

                {/* Horizontally gliding minimal service items */}
                <div className="flex-1 overflow-hidden">
                  <div
                    className="kinetic-motion flex gap-10 w-max transition-transform duration-150"
                    style={{ transform: `translateX(${serviceShift}%)` }}
                  >
                    {SERVICES.map((s) => (
                      <div key={s.num} className="w-[220px] space-y-2 shrink-0">
                        <div className="text-[11px] font-mono text-mustard">{s.num}</div>
                        <div className="text-xs font-bold tracking-wider text-cream">{s.title}</div>
                        <p className="text-xs text-cream/55 leading-relaxed">{s.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <Link
                  href="/contracts"
                  className="px-5 py-2 rounded-full border border-white/25 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/80 hover:bg-white/10"
                >
                  Open Archive
                </Link>
              </div>
            </div>
          </div>

          {/* PHASE 2 & 3: Curved Black Intersection -> Vertical Road Drive -> Cobalt Spine */}
          <div className="absolute inset-0 bg-void overflow-hidden" style={{ opacity: interOpacity }}>
            {/* Left rounded cream rectangle forming the exact black curved intersection (frame 00:22) */}
            <div
              className="kinetic-motion absolute top-14 bottom-0 left-0 w-[calc(50%-52px)] bg-cream text-ink rounded-tr-[96px] p-8 sm:p-16 flex flex-col justify-between will-change-transform"
              style={{ transform: `translateX(${leftCornerX}%)` }}
            >
              <h2 className="font-ui font-bold uppercase text-4xl sm:text-6xl leading-[0.94] tracking-tight pt-8">
                <span className="text-cobalt">RELIABILITY</span><br />
                AT EVERY<br />
                MILESTONE
              </h2>
              <p className="text-xs text-ink/60 max-w-xs leading-relaxed">
                With verbatim source proof and Python-calculated deadlines, your team acts before auto-renewals lock you in — transparently and without guesswork.
              </p>
            </div>

            {/* Right rounded cream rectangle forming the exact black curved intersection (frame 00:22) */}
            <div
              className="kinetic-motion absolute top-14 bottom-0 right-0 w-[calc(50%-52px)] bg-cream text-ink rounded-tl-[96px] p-8 sm:p-16 flex flex-col justify-between text-right will-change-transform"
              style={{ transform: `translateX(${rightCornerX}%)` }}
            >
              <div className="pt-8 space-y-2 max-w-xs ml-auto">
                <h3 className="font-ui font-bold uppercase text-xl sm:text-2xl leading-tight tracking-tight">
                  REAL-TIME<br />OBLIGATION<br />TRACKING
                </h3>
                <p className="text-xs text-ink/60 leading-relaxed">
                  Know exactly what is overdue, due this week, or snoozed — with one-click draft notices citing the clause.
                </p>
              </div>
              <div className="space-y-2 max-w-xs ml-auto">
                <h3 className="font-ui font-bold uppercase text-xl sm:text-2xl leading-tight tracking-tight">
                  CONFLICT &amp;<br />AMENDMENT<br />DIFFS
                </h3>
                <p className="text-xs text-ink/60 leading-relaxed">
                  Spot Net 15 overrides, fee hikes, and liability shifts across your entire contract family.
                </p>
              </div>
            </div>

            {/* Rising cobalt container spine at the bottom of the vertical road (frame 00:26) */}
            <div
              className="kinetic-motion absolute bottom-0 left-1/2 w-[170px] h-40 bg-cobalt border-x-4 border-t-4 border-void overflow-hidden p-2 flex flex-col gap-1.5 will-change-transform"
              style={{ transform: `translate(-50%, ${spineRise}%)` }}
            >
              {SPINE_ROWS.slice(0, 3).map((row, ri) => (
                <div key={ri} className="grid grid-cols-4 gap-1 flex-1">
                  {row.map((col, ci) => (
                    <div key={ci} className="rounded-[1px]" style={{ backgroundColor: col }} />
                  ))}
                </div>
              ))}
            </div>

            {/* Top-down truck rotating smoothly from horizontal (-90°) to vertical (0°) and driving STRAIGHT DOWN */}
            <div
              className="kinetic-motion absolute top-[18vh] left-1/2 z-30 will-change-transform"
              style={{
                opacity: topOpacity,
                transform: `translate(-50%, ${topY}vh) rotate(${topRotate}deg)`,
              }}
            >
              <svg viewBox="0 0 80 250" className="w-[68px] sm:w-[76px] h-auto" aria-label="Top-down ContractLens truck">
                <rect x="10" y="6" width="60" height="172" rx="4" fill="#EFECE4" stroke="#141414" strokeWidth="2.5" />
                <rect x="15" y="12" width="50" height="36" fill="#1C34A6" />
                <rect x="15" y="52" width="50" height="36" fill="#A61C34" />
                <rect x="15" y="92" width="50" height="36" fill="#F2CE47" />
                <rect x="15" y="132" width="50" height="40" fill="#C26B91" />
                <rect x="31" y="178" width="18" height="12" fill="#141414" />
                <rect x="14" y="188" width="52" height="52" rx="8" fill="#1C34A6" stroke="#EFECE4" strokeWidth="2" />
                <path d="M21 216 H59 L56 230 H24 Z" fill="#EFECE4" />
                <rect x="19" y="236" width="12" height="4" fill="#F2CE47" />
                <rect x="49" y="236" width="12" height="4" fill="#F2CE47" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Final minimal entrance into Fragments */}
      <section className="relative z-30 bg-void text-cream py-24 px-6 text-center space-y-6 border-t border-white/10">
        <div className="text-[11px] uppercase tracking-[0.25em] text-cream/50">
          Unindexed Materials / Verified Contracts
        </div>
        <h2 className="font-doc text-5xl sm:text-6xl font-normal tracking-tight">
          Enter <span className="text-mustard">Contracts 01–06</span>
        </h2>
        <div className="pt-2">
          <Link
            href="/contracts"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-mustard text-ink text-xs font-semibold uppercase tracking-widest hover:bg-mustard/90"
          >
            Open Fragments Archive →
          </Link>
        </div>
      </section>
    </div>
  );
}
