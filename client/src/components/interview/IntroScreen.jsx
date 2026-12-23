import { ArrowRight, Send, Volume2 } from "lucide-react";
import { Alert, Button } from "../ui.jsx";
import { MicSolid } from "../icons.jsx";
import { VoiceOrb } from "../VoiceOrb.jsx";

// The three how-it-works tips shown before the interview starts.
const STEPS = [
  { Icon: Volume2, title: "Listen", text: "Each question is read aloud. Repeat it any time." },
  { Icon: MicSolid, title: "Answer", text: "Press the mic, speak, then stop." },
  { Icon: Send, title: "Submit", text: "Progress is saved after every answer." },
];

// The screen shown before the interview starts.
export function IntroScreen({ session, voiceSupported, error, starting, onBegin }) {
  const resuming = session.status === "in_progress";
  const answeredCount = session.questions.filter((q) => q.status === "answered").length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-8 text-white shadow-2xl shadow-indigo-950/30 ring-1 ring-white/10 sm:p-10">
        {/* Soft background glows */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" aria-hidden />

        <div className="relative flex flex-col items-center text-center">
          <VoiceOrb state="ready" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">
            {resuming ? "Welcome back" : "Your interviewer is ready"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {resuming ? "Resume your interview" : "Ready when you are"}
          </h1>

          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
            {session.role && <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{session.role}</span>}
            <span className="rounded-full bg-white/10 px-3 py-1 capitalize ring-1 ring-white/15">{session.difficulty}</span>
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">
              {resuming ? `${answeredCount} of ${session.questionCount} answered` : `${session.questionCount} questions`}
            </span>
          </div>

          <ul className="mt-8 grid w-full gap-3 text-left text-sm sm:grid-cols-3">
            {STEPS.map(({ Icon, title, text }) => (
              <li key={title} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <Icon className="h-5 w-5 text-indigo-300" aria-hidden />
                <p className="mt-2 font-semibold">{title}</p>
                <p className="mt-0.5 text-white/65">{text}</p>
              </li>
            ))}
          </ul>

          {(!voiceSupported || error) && (
            <div className="mt-6 w-full space-y-3 text-left text-slate-900">
              {!voiceSupported && (
                <Alert tone="warning" title="Voice input isn't available in this browser">
                  You can still take the interview by typing. For voice, use Chrome, Edge or Safari.
                </Alert>
              )}
              {error && <Alert tone="error">{error}</Alert>}
            </div>
          )}

          <Button variant="light" size="lg" className="group mt-8 min-w-56" onClick={onBegin} loading={starting}>
            {resuming ? "Resume interview" : "Begin interview"}
            {!starting && <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />}
          </Button>
          <p className="mt-3 text-xs text-white/50">Your browser will ask for microphone access.</p>
        </div>
      </div>
    </div>
  );
}
