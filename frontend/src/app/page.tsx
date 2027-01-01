"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SWATCHES = [
  { id: "cobalt", name: "FACTS", hex: "#1C34A6", desc: "Extracts all 7 key fields with verbatim quote proof.", href: "/contracts/1" },
  { id: "crimson", name: "FLAGS", hex: "#A61C34", desc: "Catches missing liability caps, vague clauses & prompt injections.", href: "/contracts/1" },
  { id: "mustard", name: "DATES", hex: "#F2CE47", desc: "Python computes auto-renewal notice dates & INR fees.", href: "/timeline" },
  { id: "plum", name: "DIFFS", hex: "#5B28A6", desc: "Detects conflicting SOW overrides against the MSA.", href: "/contracts/1/compare" },
  { id: "mauve", name: "DRAFTS", hex: "#C26B91", desc: "Drafts renewal, termination & credit claim notices in one click.", href: "/inbox" },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export default function LandingPage() {
  const [selected, setSelected] = useState(SWATCHES[1]); // default bold Crimson matching video's bright red!
  const targetP = useRef(0);
  const currentP = useRef(0);
  const [p, setP] = useState(0);

  // Buttery SLOW damped float loop (much slower & dreamier than the video!)
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetP.current = clamp01(window.scrollY / max);
    };
    const tick = () => {
      // Low lerp factor = slow, heavy, weightless drift
      currentP.current = lerp(currentP.current, targetP.current, 0.045);
      if (Math.abs(currentP.current - targetP.current) > 0.0004) {
        setP(currentP.current);
      }
      raf = requestAnimationFrame(tick);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Dido's smooth slow flight path across the 4 sections (0.0 -> 1.0):
  //   0.00 (Hero):      Center (x=50vw, y=52vh, rot=0deg, scale=1.08)
  //   0.33 (Swatches):  Right  (x=72vw, y=52vh, rot=7deg, scale=1.02)
  //   0.68 (Dark Drop): Center-Right (x=60vw, y=50vh, rot=-9deg, scale=0.92)
  //   1.00 (Notes):     Right-Bottom (x=76vw, y=62vh, rot=4deg, scale=0.82)
  let x = 50, y = 52, rot = 0, scale = 1.08;
  if (p <= 0.33) {
    const t = p / 0.33;
    x = lerp(50, 72, t);
    y = lerp(52, 50, t);
    rot = lerp(0, 7, t);
    scale = lerp(1.08, 1.0, t);
  } else if (p <= 0.68) {
    const t = (p - 0.33) / 0.35;
    x = lerp(72, 60, t);
    y = lerp(50, 48, t);
    rot = lerp(7, -9, t);
    scale = lerp(1.0, 0.92, t);
  } else {
    const t = (p - 0.68) / 0.32;
    x = lerp(60, 78, t);
    y = lerp(48, 60, t);
    rot = lerp(-9, 4, t);
    scale = lerp(0.92, 0.80, t);
  }

  // Gentle idle breathing bob
  const isDarkZone = p > 0.50 && p < 0.86;

  return (
    <div
      className="min-h-screen text-ink overflow-x-clip relative"
      style={{
        backgroundColor: "#EFECE4",
        backgroundImage:
          "radial-gradient(circle at 20% 15%, rgba(255,255,255,0.55), transparent 45%), radial-gradient(circle at 80% 70%, rgba(26,25,24,0.06), transparent 50%)",
      }}
    >
      {/* Top Navbar: Fun stacked-folders logo LEFT, all links RIGHT */}
      <header className="fixed top-0 inset-x-0 z-50 h-16 bg-cream/85 backdrop-blur border-b border-ink/10">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between gap-6">
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0 group">
            <img
              src="/logo.jpg"
              alt="ContractLens"
              className="h-9 w-9 rounded-lg object-cover border border-ink/15 shadow-sm transition-transform group-hover:scale-105"
            />
            <span className="font-doc text-lg font-semibold tracking-tight text-ink">
              ContractLens
            </span>
          </Link>

          <nav className="flex items-center gap-5 text-xs overflow-x-auto" aria-label="Primary navigation">
            <a href="#pick" className="text-ink/70 hover:text-ink whitespace-nowrap">Features</a>
            <Link href="/contracts" className="text-ink/70 hover:text-ink whitespace-nowrap">Fragments</Link>
            <Link href="/inbox" className="text-ink/70 hover:text-ink whitespace-nowrap">Inbox</Link>
            <Link href="/timeline" className="text-ink/70 hover:text-ink whitespace-nowrap">Timeline</Link>
            <Link href="/alerts" className="text-ink/70 hover:text-ink whitespace-nowrap">Alerts</Link>
            <Link href="/audit" className="text-ink/70 hover:text-ink whitespace-nowrap">Audit</Link>
            <Link
              href="/contracts"
              className="px-4 py-1.5 rounded-full bg-ink text-cream font-semibold hover:bg-ink/85 whitespace-nowrap"
            >
              Open Archive →
            </Link>
          </nav>
        </div>
      </header>

      {/* =====================================================================
          FLOATING DIDO MASCOT — Glides slowly across the ENTIRE landing page!
          Switches seamlessly from cream holding-docs pose to dark inspecting pose
         ===================================================================== */}
      <div
        className="pointer-events-none fixed z-30 will-change-transform hidden md:block"
        style={{
          left: `${x}vw`,
          top: `${y}vh`,
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
          transition: "filter 500ms ease",
        }}
      >
        <div
          className="relative w-[270px] lg:w-[320px] rounded-full p-2"
          style={{
            boxShadow: `0 24px 60px ${selected.hex}40`,
          }}
        >
          {/* Accent ring glow shifts when user picks a color swatch */}
          <div
            className="absolute inset-0 rounded-full opacity-25 blur-2xl transition-colors duration-500"
            style={{ backgroundColor: selected.hex }}
          />
          <img
            src={isDarkZone ? "/dido-inspecting.jpg" : "/dido-holding.jpg"}
            alt="Dido ContractLens mascot"
            className={`relative z-10 w-full h-auto rounded-3xl transition-opacity duration-500 ${
              isDarkZone ? "border border-white/15 shadow-2xl" : "mix-blend-multiply"
            }`}
          />
        </div>
      </div>

      {/* SECTION 1: HERO — Exact ORBIT giant split typography ("LENS  [DIDO]  PROOF") */}
      <section className="relative min-h-screen pt-16 flex flex-col justify-between max-w-7xl mx-auto px-6 py-14">
        <div />

        <div className="relative flex flex-col items-center justify-center text-center">
          <div className="w-full flex items-center justify-between select-none">
            <span className="font-ui font-black uppercase text-[14vw] lg:text-[13vw] leading-none tracking-tighter text-ink">
              LE
            </span>
            <span className="font-ui font-black uppercase text-[14vw] lg:text-[13vw] leading-none tracking-tighter text-ink">
              NS
            </span>
          </div>

          {/* Mobile fallback Dido */}
          <img
            src="/dido-holding.jpg"
            alt="Dido holding contract folders"
            className="md:hidden w-56 h-auto mx-auto my-4 mix-blend-multiply"
          />

          <div className="w-full flex items-center justify-between pt-2 border-t border-ink/15 mt-2">
            <span className="font-ui font-extrabold uppercase text-2xl sm:text-4xl tracking-tight text-ink">
              CONTRACTS
            </span>
            <span className="hidden sm:inline-block font-mono text-xs text-ink/55">
              WITH VERIFIED PROOF
            </span>
            <span
              className="font-ui font-extrabold uppercase text-2xl sm:text-4xl tracking-tight transition-colors duration-300"
              style={{ color: selected.hex }}
            >
              SOLVED
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <p className="text-xs sm:text-sm text-ink/65 max-w-md">
            Scroll slowly — Dido carries your contract pile through extraction, conflict flags, Python deadline math, and one-click draft notices.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/contracts"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-cream shadow-md transition-colors"
              style={{ backgroundColor: selected.hex }}
            >
              Open Fragments Archive <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/inbox"
              className="px-4 py-2.5 rounded-full border border-ink/25 text-xs font-semibold hover:bg-ink hover:text-cream transition-colors"
            >
              Weekly Inbox
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2: "PICK HIS DOSSIER" — Interactive Color Swatches matching "PICK HIS SUIT" */}
      <section id="pick" className="relative min-h-screen max-w-7xl mx-auto px-6 py-24 flex items-center">
        <div className="max-w-xl space-y-6 relative z-20">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink/55">
            Interactive Feature Switcher
          </div>
          <h2 className="font-ui font-black uppercase text-5xl sm:text-7xl leading-[0.94] tracking-tight text-ink">
            PICK HIS<br />
            <span className="font-serif italic font-normal text-4xl sm:text-5xl text-ink/60">folder</span>{" "}
            <span className="transition-colors duration-300" style={{ color: selected.hex }}>
              {selected.name}
            </span>
          </h2>

          {/* Clickable circular swatches matching video */}
          <div className="flex items-center gap-3 pt-2">
            {SWATCHES.map((sw) => {
              const active = sw.id === selected.id;
              return (
                <button
                  key={sw.id}
                  onClick={() => setSelected(sw)}
                  aria-label={`Select ${sw.name}`}
                  className={`h-10 w-10 rounded-full transition-transform hover:scale-110 ${
                    active ? "ring-2 ring-offset-2 ring-offset-cream ring-ink scale-110" : "opacity-85"
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>

          <p className="text-sm sm:text-base text-ink/75 max-w-md leading-relaxed pt-1">
            {selected.desc}
          </p>

          <Link
            href={selected.href}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-cream shadow transition-transform hover:scale-105"
            style={{ backgroundColor: selected.hex }}
          >
            Try {selected.name} →
          </Link>
        </div>
      </section>

      {/* SECTION 3: DARK "DROP 01" READOUT BAND (matching dark countdown frame 00:10!) */}
      <section className="relative min-h-[90vh] bg-void text-cream flex items-center py-24 px-6 border-y border-white/10">
        <div className="max-w-7xl mx-auto w-full space-y-10 relative z-20">
          <div className="flex items-center gap-3 font-mono text-xs text-cream/55">
            <span className="text-mustard font-bold">DROP 01</span>
            <span>·</span>
            <span>LIVE CONTRACTLENS ENGINE</span>
          </div>

          {/* Giant numeric counters matching 24 04 10 36 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-3xl">
            {[
              { val: "07", label: "Key fields extracted" },
              { val: "60", label: "Day notice computed" },
              { val: "00", label: "LLM date guesses" },
              { val: "03", label: "Risk & SOW flags" },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="font-mono font-bold text-5xl sm:text-7xl tracking-tight text-cream">
                  {stat.val}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-cream/55">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-cream/65 max-w-md leading-relaxed">
            Every extracted fact is matched verbatim against your uploaded PDF or DOCX. Prompt-injection instructions inside contracts are flagged and ignored.
          </p>
        </div>
      </section>

      {/* SECTION 4: "NOTES FROM CONTRACTLENS" (matching "NOTES FROM ORBIT" frame 00:12!) */}
      <section className="relative max-w-7xl mx-auto px-6 py-24 space-y-10">
        <div className="space-y-1 border-b border-ink/15 pb-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-ink/55">
            Jump Straight In
          </div>
          <h2 className="font-ui font-black uppercase text-4xl sm:text-6xl tracking-tight text-ink">
            NOTES FROM{" "}
            <span className="transition-colors duration-300" style={{ color: selected.hex }}>
              ARCHIVE
            </span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl relative z-20">
          {[
            { num: "01", title: "Fragments Archive", desc: "Stacked colorful folders for every agreement, amendment & SOW.", href: "/contracts", bg: "#1C34A6", text: "#EFECE4" },
            { num: "02", title: "Weekly Inbox", desc: "Overdue on top. Snooze never passes deadline. Draft notices.", href: "/inbox", bg: "#A61C34", text: "#EFECE4" },
            { num: "03", title: "Timeline", desc: "Last safe dates to act grouped cleanly by month & team.", href: "/timeline", bg: "#F2CE47", text: "#1A1918" },
            { num: "04", title: "Audit Export", desc: "Full trail of edits, confirmations & drafts as CSV or JSON.", href: "/audit", bg: "#C26B91", text: "#1A1918" },
          ].map((card) => (
            <Link
              key={card.num}
              href={card.href}
              className="rounded-xl p-5 shadow-md transition-transform hover:-translate-y-1 flex flex-col justify-between gap-4"
              style={{ backgroundColor: card.bg, color: card.text }}
            >
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] opacity-75">NOTE {card.num}</div>
                <h3 className="font-doc text-xl font-semibold">{card.title}</h3>
                <p className="text-xs opacity-90 leading-relaxed">{card.desc}</p>
              </div>
              <span className="text-xs font-semibold">Open →</span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="bg-void text-cream/55 py-6 px-6 text-xs border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-cream">
            <img src="/logo.jpg" alt="ContractLens" className="h-6 w-6 rounded object-cover" />
            <span className="font-doc font-semibold">ContractLens</span>
          </div>
          <span>Dido assists contract review. Not legal advice. Dates &amp; money calculated in Python.</span>
          <Link href="/contracts" className="hover:text-mustard">Open Fragments →</Link>
        </div>
      </footer>
    </div>
  );
}
