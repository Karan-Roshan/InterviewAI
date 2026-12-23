// Home page: hero, feature cards, the setup form and recent interviews.
import { Link } from "react-router-dom";
import { ArrowRight, AudioLines, Brain, Sparkles } from "lucide-react";
import { SetupForm } from "../components/setup/SetupForm.jsx";
import { SessionHistory } from "../components/SessionHistory.jsx";
import { Eyebrow } from "../components/ui.jsx";
import { MicSolid } from "../components/icons.jsx";

// The three feature cards under the hero.
const FEATURES = [
  { icon: AudioLines, title: "Voice-first", text: "An AI interviewer reads every question aloud." },
  { icon: MicSolid, title: "Live transcripts", text: "See your words appear on screen as you speak." },
  { icon: Brain, title: "Explainable scores", text: "Five clear criteria, honest feedback, no made-up numbers." },
];

// The three how-it-works steps above the setup form.
const STEPS = [
  { n: "01", title: "Configure", text: "Pick a role, topics, difficulty and length." },
  { n: "02", title: "Answer out loud", text: "Respond by voice, one question at a time." },
  { n: "03", title: "Get your report", text: "Scores, strengths and what to improve." },
];

// Lays out the home page sections.
export default function HomePage() {
  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-100 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> AI-powered interview practice
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Ace your next interview - <span className="text-gradient">out loud.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
            Practise with a voice interviewer, answer naturally, and get a structured report with per-answer scores,
            strengths and areas to improve.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#setup"
              className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-base font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:brightness-110"
            >
              Start practising
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
            <Link
              to="/sessions"
              className="inline-flex items-center gap-2 rounded-2xl bg-white/80 px-6 py-3.5 text-base font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 backdrop-blur transition hover:bg-white"
            >
              View history
            </Link>
          </div>
        </div>

        {/* Preview card */}
        <div className="relative hidden lg:block" aria-hidden>
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-7 text-white shadow-2xl ring-1 ring-white/10">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full bg-white/10 px-3 py-1 font-medium ring-1 ring-white/15">
                Question 2 of 5
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-400/15 px-3 py-1 font-semibold text-rose-100 ring-1 ring-rose-300/30">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> Listening
              </span>
            </div>
            <div className="mt-8 flex items-center gap-5">
              <div className="relative grid h-20 w-20 shrink-0 place-items-center">
                <span className="absolute inset-0 rounded-full bg-rose-400 animate-ripple" />
                <span className="relative grid h-full w-full place-items-center rounded-full bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-600 shadow-xl">
                  <span className="flex h-6 items-center gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className="h-full w-1 rounded-full bg-white animate-bar"
                        style={{ animationDelay: `${i * 0.12}s` }}
                      />
                    ))}
                  </span>
                </span>
              </div>
              <p className="text-lg font-semibold leading-snug">What is the difference between let, const and var?</p>
            </div>
            <div className="mt-6 rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-white/80 ring-1 ring-white/10">
              var is function-scoped and hoisted as undefined, while let and const are block-scoped and sit in the
              temporal dead zone until declared. const also can't be reassigned…
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[
                ["8.4", "Accuracy"],
                ["7.9", "Depth"],
                ["9.1", "Clarity"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white/5 py-3 ring-1 ring-white/10">
                  <p className="text-xl font-bold">{v}</p>
                  <p className="text-[11px] uppercase tracking-wider text-white/60">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Features">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="group rounded-3xl bg-white/70 p-6 ring-1 ring-slate-900/5 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 ring-1 ring-indigo-100">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
          </div>
        ))}
      </section>

      {/* Setup */}
      <section id="setup" aria-labelledby="setup-heading" className="scroll-mt-24">
        <div className="mb-8">
          <Eyebrow>Set up your interview</Eyebrow>
          <h2 id="setup-heading" className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Build your practice session
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="flex items-center gap-4 rounded-2xl bg-white/70 px-5 py-4 ring-1 ring-slate-900/5 backdrop-blur"
              >
                <span className="text-gradient text-2xl font-extrabold">{s.n}</span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900">{s.title}</span>
                  <span className="block text-xs text-slate-500">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <SetupForm />
      </section>

      {/* Recent */}
      <section aria-labelledby="recent-heading">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <Eyebrow>Your progress</Eyebrow>
            <h2 id="recent-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Recent interviews
            </h2>
          </div>
          <Link
            to="/sessions"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <SessionHistory limit={3} emptyCta={false} />
      </section>
    </div>
  );
}
