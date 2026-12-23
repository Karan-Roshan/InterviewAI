import { ChevronDown, Info } from "lucide-react";
import { CRITERIA } from "../../lib/constants.js";

// The "How answers are evaluated" box that opens on click.
export function HowWeScore() {
  return (
    <details className="group rounded-3xl bg-white/80 p-6 ring-1 ring-slate-900/5 backdrop-blur">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-slate-900">
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 text-indigo-500" aria-hidden /> How answers are evaluated
        </span>
        <ChevronDown className="h-5 w-5 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
      </summary>

      <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          Each answer is scored from 1–10 on five criteria by an AI evaluator (Gemini or Claude). The answer score is a
          weighted average (technical accuracy 30%, depth 20%, relevance 20%, clarity 15%, communication 15%). The overall
          score is the mean of scored answers, scaled to 100.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CRITERIA.map((c) => (
            <div key={c.key} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="font-semibold text-slate-900">{c.label}</p>
              <p className="mt-1 text-slate-600">{c.description}</p>
            </div>
          ))}
        </div>
        <p>
          Skipped, empty or very short answers (under 8 words) are marked <em>Not evaluated</em> and don&apos;t count
          towards the score — they are not scored as zero. The evaluator can also decline to score an answer it can&apos;t
          judge reliably (for example a garbled transcript) and says why. Scores are guidance for practice, not a hiring
          decision.
        </p>
      </div>
    </details>
  );
}
