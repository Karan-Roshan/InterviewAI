import { Keyboard, Send, SkipForward, Square } from "lucide-react";
import { Alert, Button, Card } from "../ui.jsx";
import { MicSolid } from "../icons.jsx";

// The answer card: mic button, what you said, and Skip / Submit.
export function AnswerBox({
  answer,
  setAnswer,
  stt,
  speechError,
  error,
  busy,
  onStartListening,
  onStopListening,
  onSubmit,
  onSkip,
}) {
  const canUseVoice = stt.supported && speechError?.kind !== "unsupported";
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  // While recording, show the half-finished sentence after the finished text.
  const shownText = stt.listening && stt.interim ? `${answer} ${stt.interim}`.trim() : answer;

  return (
    <Card>
      {/* Big mic button (only in browsers with voice input) */}
      {canUseVoice && (
        <MicButton listening={stt.listening} hasAnswer={Boolean(answer)} disabled={Boolean(busy)} onStart={onStartListening} onStop={onStopListening} />
      )}

      {/* Label above the answer box and live listening hint */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="transcript" className="flex items-center gap-2 text-base font-semibold text-slate-900">
          {canUseVoice ? (
            <MicSolid className="h-4 w-4 text-indigo-500" aria-hidden />
          ) : (
            <Keyboard className="h-4 w-4 text-indigo-500" aria-hidden />
          )}
          Your answer
        </label>
        {stt.listening && <span className="text-xs font-medium text-rose-600">● Listening — speak naturally</span>}
        {!canUseVoice && <span className="text-xs font-medium text-slate-500">Type your answer</span>}
      </div>

      {/* The answer: filled by speech, editable by typing */}
      <textarea
        id="transcript"
        rows={6}
        readOnly={canUseVoice}
        value={shownText}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder={canUseVoice ? "Tap the microphone and start speaking. Your words will appear here." : "Type your answer here."}
        className={`mt-4 w-full resize-none rounded-2xl border-0 px-4 py-3.5 text-[15px] leading-relaxed text-slate-900 ring-1 transition placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
          stt.listening
            ? "bg-rose-50/60 ring-rose-200 focus:ring-rose-300"
            : canUseVoice
              ? "cursor-default bg-slate-50 ring-slate-200 focus:ring-slate-300"
              : "bg-slate-50 ring-slate-200 focus:bg-white focus:ring-indigo-500"
        }`}
      />
      <p className="mt-2 text-xs text-slate-500">{wordCount ? `${wordCount} words` : "No answer captured yet"}</p>

      {/* Microphone or speech problem, with what to do */}
      {speechError && (
        <div className="mt-4">
          <Alert
            tone={speechError.kind === "unsupported" ? "warning" : "error"}
            title={speechError.kind === "permission" ? "Microphone blocked" : "Voice input problem"}
            action={
              speechError.kind !== "unsupported" && (
                <Button variant="secondary" size="sm" onClick={onStartListening}>
                  Try again
                </Button>
              )
            }
          >
            {speechError.message}
          </Alert>
        </div>
      )}
      {/* Saving error */}
      {error && (
        <div className="mt-4">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      {/* Skip and Submit buttons */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:justify-end">
        <Button variant="ghost" size="sm" onClick={onSkip} loading={busy === "skipping"} disabled={Boolean(busy)}>
          {busy !== "skipping" && <SkipForward className="h-4 w-4" aria-hidden />} Skip
        </Button>
        <Button
          onClick={onSubmit}
          loading={busy === "submitting"}
          disabled={Boolean(busy) || (!answer.trim() && !stt.listening)}
          className="min-w-36"
        >
          {busy !== "submitting" && <Send className="h-4 w-4" aria-hidden />} Submit answer
        </Button>
      </div>
    </Card>
  );
}

// The big round mic button.
function MicButton({ listening, hasAnswer, disabled, onStart, onStop }) {
  return (
    <div className="mb-8 flex flex-col items-center gap-3 text-center">
      {listening ? (
        <button
          type="button"
          onClick={onStop}
          className="relative grid h-24 w-24 place-items-center rounded-full bg-rose-500 text-white shadow-xl shadow-rose-500/40 transition hover:bg-rose-600 active:scale-95"
          aria-label="Stop recording"
        >
          <span className="absolute inset-0 rounded-full bg-rose-400 animate-ripple" aria-hidden />
          <Square className="relative h-8 w-8 fill-current" aria-hidden />
        </button>
      ) : (
        <button
          type="button"
          onClick={onStart}
          disabled={disabled}
          className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-xl shadow-indigo-500/40 transition hover:scale-105 hover:shadow-2xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
          aria-label={hasAnswer ? "Continue answering" : "Start answering"}
        >
          <MicSolid className="h-10 w-10" aria-hidden />
        </button>
      )}
      <span className="text-base">
        <span className="block font-semibold text-slate-900">
          {listening ? "Recording…" : hasAnswer ? "Continue answering" : "Start answering"}
        </span>
        <span className="block text-sm text-slate-500">{listening ? "Tap to stop" : "Tap the mic to speak"}</span>
      </span>
    </div>
  );
}
