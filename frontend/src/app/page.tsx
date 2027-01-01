import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, CalendarClock, FileWarning, FileSignature } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header */}
      <header className="border-b border-mist">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-ink text-paper text-xs font-doc font-semibold">
              CL
            </span>
            <span className="font-doc text-xl font-semibold">ContractLens</span>
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm text-ink/75">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/inbox"
              className="text-sm font-medium text-ink/80 hover:text-ink px-3 py-1.5"
            >
              Inbox
            </Link>
            <Link
              href="/contracts"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium bg-action text-paper hover:bg-action/90 transition-colors"
            >
              Open Contracts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero: A real clause turning into a task */}
      <section className="max-w-6xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mist text-xs font-medium text-ink/80">
            <span className="h-2 w-2 rounded-full bg-action" />
            Business Contract Review &amp; Obligation Tracking
          </div>
          <h1 className="font-doc text-4xl sm:text-5xl font-semibold leading-tight tracking-tight">
            Turn contracts into a{" "}
            <mark className="source-highlight">to-do list with proof</mark>.
          </h1>
          <p className="text-lg text-ink/75 leading-relaxed">
            What to do, who does it, by when, what happens if you don&apos;t, and the exact clause that says so.
            Every date and rupee amount is calculated in code — never guessed by an LLM.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/contracts"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold bg-action text-paper hover:bg-action/90 transition-colors"
            >
              Upload a contract
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contracts?demo=load"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-ink/20 hover:bg-mist transition-colors"
            >
              Try sample contract family
            </Link>
          </div>
          <p className="text-xs text-ink/55">
            Yellow means source proof. Red means overdue or at risk. Not legal advice.
          </p>
        </div>

        {/* Visual Signature: Marked-up clause -> Structured Task Card */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-ink/15 bg-paper shadow-sm overflow-hidden">
            <div className="bg-mist px-4 py-2.5 flex items-center justify-between text-xs text-ink/70 border-b border-ink/10">
              <span className="font-medium">northstar_msa_2026.pdf · Page 1</span>
              <span>Clause 3.1</span>
            </div>
            <div className="p-6 font-doc text-base leading-relaxed border-b border-dashed border-ink/20">
              <p className="text-ink/90">
                3.1 Following the Expiration Date (31 March 2027),{" "}
                <mark className="source-highlight">
                  this Agreement shall automatically renew for successive periods of twelve (12) months each, unless either party delivers written Notice of non-renewal to the other party at least 60 days prior to the Expiration Date.
                </mark>
              </p>
            </div>
            <div className="p-5 bg-mist/40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-action">
                  Extracted Task (Verified)
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FEE4E2] text-overdue border border-[#FECDCA]">
                  Notice due: 30 Jan 2027
                </span>
              </div>
              <div className="text-sm font-semibold text-ink">
                Send written non-renewal notice at least 60 days before Expiration Date
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-ink/70">
                <span>Owner: <strong>Operations</strong></span>
                <span>Consequence: <strong>Auto-renews 12 months</strong></span>
                <span>Math: <code>2027-03-31 − 60 days</code></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-mist/60 border-y border-mist py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-doc text-3xl font-semibold mb-10">Clause → Evidence → Money → Action</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: "1", title: "Upload", desc: "PDF or DOCX agreements, amendments, and SOWs grouped in one contract family." },
              { step: "2", title: "Verify source", desc: "Every extracted fact must match a verbatim quote inside the document, or it is rejected." },
              { step: "3", title: "Calculate dates", desc: "Plain Python computes notice deadlines, early exit fees, and alert schedules — never the LLM." },
              { step: "4", title: "Act in one click", desc: "Work the weekly inbox, draft a cited notice for review, or print a team handover card." },
            ].map((item) => (
              <div key={item.step} className="bg-paper rounded-lg border border-ink/10 p-5 space-y-2">
                <div className="h-7 w-7 rounded bg-ink text-paper text-xs font-semibold flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="font-semibold text-base">{item.title}</h3>
                <p className="text-sm text-ink/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="font-doc text-3xl font-semibold mb-8">Built for teams without a legal ops department</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: FileSearch, title: "Click-to-source verification", desc: "Every fact links directly to its highlighted clause. Prompt-injection lines are flagged and ignored." },
            { icon: CalendarClock, title: "Last safe date to act", desc: "Timeline and weekly inbox show notice deadlines before auto-renewal locks you in." },
            { icon: FileSignature, title: "One-click draft notices", desc: "Generate non-renewal, termination, or SLA credit claim drafts citing the exact clause. Humans approve." },
            { icon: FileWarning, title: "Conflict & risk flags", desc: "Detects missing liability caps, vague deletion timelines, and SOW overrides against the MSA." },
            { icon: CheckCircle2, title: "Cited Q&A & What-If", desc: "Ask questions across the family with citations — or 'The contract does not say.' Run termination math." },
            { icon: FileSearch, title: "Printable handover card", desc: "One-page team summary of what we owe, what they owe, money, and key dates." },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="rounded-lg border border-ink/10 p-5 space-y-2">
                <Icon className="h-5 w-5 text-action" />
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-ink/70 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing (hypothesis) */}
      <section id="pricing" className="bg-mist/50 border-t border-mist py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-doc text-3xl font-semibold mb-2">Planned pricing (hypothesis)</h2>
          <p className="text-sm text-ink/65 mb-8">Starting with Indian SMBs managing vendor and customer contracts.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Free", price: "₹0", note: "3 contracts, source verification, weekly inbox" },
              { name: "Team", price: "₹2,999/mo", note: "100 contracts, alerts, one-click draft notices", highlight: true },
              { name: "Business", price: "₹9,999/mo", note: "500 contracts, roles, audit export, invoice check" },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-lg p-6 bg-paper border ${plan.highlight ? "border-action ring-1 ring-action" : "border-ink/10"}`}
              >
                <div className="text-sm font-medium text-ink/70">{plan.name}</div>
                <div className="font-doc text-3xl font-semibold mt-1">{plan.price}</div>
                <p className="text-sm text-ink/70 mt-2">{plan.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-mist py-6 text-center text-xs text-ink/55">
        ContractLens · AI Agent Hackathon 2027 (Problem Statement 4) · Not legal advice.
      </footer>
    </div>
  );
}
