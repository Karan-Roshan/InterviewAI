import { RotateCcw } from "lucide-react";
import { CRITERIA } from "../../lib/constants.js";
import { Button } from "../ui.jsx";
import { ScoreBar, ScoreRing } from "./ScoreParts.jsx";
import { verdict } from "./scoreHelpers.js";

// The overall score card at the top of the report.
export function OverallScore({ overall, showRetry, retrying, onRetry }) {
  const hasCriteria = Object.keys(overall.criteriaAverages).length > 0;

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-2xl shadow-indigo-950/25 ring-1 ring-white/10 sm:p-8">
      {/* Soft background glows */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" aria-hidden />

      <div className="relative grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        {/* Big score ring */}
        <div className="flex justify-center">
          <ScoreRing score={overall.score} />
        </div>
        {/* Verdict, summary and answer counts */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">Overall</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            {overall.score !== null ? verdict(overall.score) : "Not enough evidence to score"}
          </h2>
          {overall.summary && <p className="mt-3 leading-relaxed text-white/80">{overall.summary}</p>}

          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-emerald-400/15 px-3 py-1 font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
              {overall.scoredCount} scored
            </span>
            {overall.notEvaluableCount > 0 && (
              <span className="rounded-full bg-white/10 px-3 py-1 font-semibold text-white/80 ring-1 ring-white/15">
                {overall.notEvaluableCount} not evaluated
              </span>
            )}
            {overall.failedCount > 0 && (
              <span className="rounded-full bg-rose-400/15 px-3 py-1 font-semibold text-rose-200 ring-1 ring-rose-300/30">
                {overall.failedCount} failed
              </span>
            )}
            {overall.model && (
              <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-white/60 ring-1 ring-white/15">
                Evaluated by {overall.model}
              </span>
            )}
          </div>

          {showRetry && (
            <Button variant="dark" size="sm" className="mt-5" onClick={onRetry} loading={retrying}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Retry failed evaluations
            </Button>
          )}
        </div>
      </div>

      {/* Average score for each criterion */}
      {hasCriteria && (
        <div className="relative mt-8 grid gap-4 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-5">
          {CRITERIA.filter((c) => overall.criteriaAverages[c.key] !== undefined).map((c) => (
            <ScoreBar key={c.key} label={c.label} value={overall.criteriaAverages[c.key]} dark />
          ))}
        </div>
      )}
    </section>
  );
}
