import { ArrowRight, RotateCcw, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { TOPIC_LABELS } from "../../lib/constants.js";
import { Alert, Button } from "../ui.jsx";
import { AgentStatus } from "../AgentStatus.jsx";
import { VoiceOrb } from "../VoiceOrb.jsx";

// The dark panel: question number, progress bar and the current question.
export function QuestionStage({
  session,
  question,
  allDone,
  agentState,
  voiceOn,
  onToggleVoice,
  tts,
  onRepeat,
  repeatDisabled,
  error,
  ending,
  onFinish,
}) {
  return (
    <section
      aria-label="Interviewer"
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-2xl shadow-indigo-950/25 ring-1 ring-white/10 sm:p-8"
    >
      {/* Soft background glows */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" aria-hidden />

      <div className="relative">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/15">
              {allDone ? "All questions done" : `Question ${question.position + 1} of ${session.questionCount}`}
            </span>
            <AgentStatus state={agentState} />
          </div>
          <Button variant="dark" size="sm" onClick={onToggleVoice} aria-pressed={!voiceOn}>
            {voiceOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
            {voiceOn ? "Voice on" : "Voice off"}
          </Button>
        </div>

        {/* One bar per question: answered, skipped or still to come */}
        <ProgressBar questions={session.questions} currentPosition={allDone ? -1 : question.position} />

        {/* After the last question: the finish screen; otherwise the current question with the orb */}
        {allDone ? (
          <FinishScreen session={session} error={error} ending={ending} onFinish={onFinish} />
        ) : (
          <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
            <VoiceOrb state={agentState} />
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-indigo-400/20 px-2.5 py-1 text-xs font-semibold text-indigo-100 ring-1 ring-indigo-300/30">
                  {TOPIC_LABELS[question.topic] ?? question.topic}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80 ring-1 ring-white/15">
                  {question.category}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold capitalize text-white/80 ring-1 ring-white/15">
                  {question.difficulty}
                </span>
              </div>

              <h1
                key={question.position}
                className="mt-4 font-question text-2xl font-semibold leading-snug animate-fade-up sm:text-[1.7rem]"
                aria-live="polite"
              >
                {question.text}
              </h1>

              <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                <Button variant="dark" size="sm" onClick={onRepeat} disabled={repeatDisabled || !tts.supported}>
                  <RotateCcw className="h-4 w-4" aria-hidden /> Repeat question
                </Button>
                {tts.speaking && (
                  <Button variant="dark" size="sm" onClick={tts.cancel}>
                    <X className="h-4 w-4" aria-hidden /> Stop reading
                  </Button>
                )}
              </div>
              {tts.error && (
                <p className="mt-3 text-sm text-amber-200" role="status">
                  {tts.error}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// One bar per question: white = now, green = answered.
function ProgressBar({ questions, currentPosition }) {
  // Bar colour: white = current, green = answered, faded = skipped or not reached.
  function colorFor(q) {
    if (q.position === currentPosition) return "bg-white";
    if (q.status === "answered") return "bg-emerald-400";
    if (q.status === "skipped") return "bg-white/35";
    return "bg-white/15";
  }

  return (
    <ol className="mt-5 flex gap-1.5" aria-label="Question progress">
      {questions.map((q) => (
        <li key={q.position} className={`h-1.5 flex-1 rounded-full transition-colors ${colorFor(q)}`}>
          <span className="sr-only">
            Question {q.position + 1}: {q.position === currentPosition ? "current" : q.status}
          </span>
        </li>
      ))}
    </ol>
  );
}

// Shown after the last question, with the button that ends the interview.
function FinishScreen({ session, error, ending, onFinish }) {
  const answeredCount = session.questions.filter((q) => q.status === "answered").length;

  return (
    <div className="flex flex-col items-center py-8 text-center">
      <span className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-pink-500 shadow-2xl">
        <Trophy className="h-10 w-10 text-white" aria-hidden />
      </span>
      <h2 className="mt-6 text-3xl font-bold tracking-tight">That&apos;s the last question!</h2>
      <p className="mt-2 text-white/70">
        You answered {answeredCount} of {session.questionCount}. Finish to generate your evaluation report.
      </p>
      {error && (
        <div className="mt-5 w-full max-w-lg text-left text-slate-900">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <Button variant="light" size="lg" className="group mt-7" onClick={onFinish} loading={ending}>
        Finish &amp; get report
        {!ending && <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />}
      </Button>
    </div>
  );
}
