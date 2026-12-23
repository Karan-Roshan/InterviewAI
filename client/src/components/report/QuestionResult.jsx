import { useState } from "react";
import { ChevronDown, CircleSlash, Info, Lightbulb, TriangleAlert } from "lucide-react";
import { CRITERIA, DIFFICULTY_STYLES, TOPIC_LABELS } from "../../lib/constants.js";
import { Badge, Card, Spinner } from "../ui.jsx";
import { BulletList, ScoreBar } from "./ScoreParts.jsx";
import { scoreColors } from "./scoreHelpers.js";

// One question in the report; click it to show the details.
export function QuestionResult({ item, evaluating }) {
  const result = item.evaluation; // null until the AI has evaluated this answer
  const scored = result?.status === "scored" && result.overallScore !== null;
  const [open, setOpen] = useState(scored);

  return (
    <Card className="overflow-hidden p-0! sm:p-0!" as="article">
      {/* Header row (click to expand): number, topic, question and score */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-start gap-4 p-5 text-left transition hover:bg-slate-50/60 sm:p-6"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-900 text-sm font-bold text-white">
          {item.position + 1}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <Badge className="bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">{TOPIC_LABELS[item.topic] ?? item.topic}</Badge>
            <Badge className={DIFFICULTY_STYLES[item.difficulty]}>
              <span className="capitalize">{item.difficulty}</span>
            </Badge>
            {item.status === "skipped" && <Badge>Skipped</Badge>}
            {item.isPartial && <Badge className="bg-amber-50 text-amber-700 ring-1 ring-amber-200">Partial answer</Badge>}
          </span>
          <span className="mt-2 block font-semibold leading-snug text-slate-900">{item.question}</span>
        </span>

        <span className="flex shrink-0 items-center gap-3">
          {scored && (
            <span className={`text-2xl font-extrabold ${scoreColors(result.overallScore).text}`}>
              {result.overallScore.toFixed(1)}
              <span className="text-xs font-semibold text-slate-400">/10</span>
            </span>
          )}
          {result?.status === "not_evaluable" && (
            <Badge className="bg-slate-100 text-slate-600">
              <CircleSlash className="h-3.5 w-3.5" aria-hidden /> Not evaluated
            </Badge>
          )}
          {result?.status === "failed" && (
            <Badge className="bg-rose-50 text-rose-700 ring-1 ring-rose-200">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden /> Failed
            </Badge>
          )}
          {!result && evaluating && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Spinner className="h-3.5 w-3.5" /> Evaluating
            </span>
          )}
          <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </span>
      </button>

      {/* Expanded details: the transcript, then the scores and feedback */}
      {open && (
        <div className="space-y-5 border-t border-slate-100 px-5 pb-6 pt-5 sm:px-6">
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your transcript</p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {item.transcript || <span className="italic text-slate-400">No answer captured.</span>}
            </p>
          </div>

          {result?.reason && (
            <p className={`flex gap-2 text-sm ${result.status === "failed" ? "text-rose-700" : "text-slate-600"}`}>
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                <span className="font-semibold">{result.status === "scored" ? "Note: " : "Why: "}</span>
                {result.reason}
              </span>
            </p>
          )}

          {scored && result.scores && <ScoredDetails result={result} />}
        </div>
      )}
    </Card>
  );
}

// Score bars on the left, feedback on the right.
function ScoredDetails({ result }) {
  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <div className="space-y-3">
        {/* One bar per scoring criterion */}
        {CRITERIA.map((c) => (
          <ScoreBar key={c.key} label={c.label} value={result.scores[c.key]} />
        ))}
      </div>

      <div className="space-y-5">
        {result.feedback && <p className="text-[15px] leading-relaxed text-slate-800">{result.feedback}</p>}

        {/* What went well and what to improve */}
        <div className="grid gap-4 sm:grid-cols-2">
          {result.strengths.length > 0 && (
            <div className="rounded-2xl bg-emerald-50/60 p-4 ring-1 ring-emerald-100">
              <p className="mb-2.5 text-sm font-semibold text-emerald-800">What went well</p>
              <BulletList items={result.strengths} kind="good" />
            </div>
          )}
          {result.improvements.length > 0 && (
            <div className="rounded-2xl bg-amber-50/60 p-4 ring-1 ring-amber-100">
              <p className="mb-2.5 text-sm font-semibold text-amber-800">To improve</p>
              <BulletList items={result.improvements} kind="improve" />
            </div>
          )}
        </div>

        {/* Points a strong answer would cover */}
        {result.idealAnswerPoints.length > 0 && (
          <div className="rounded-2xl bg-indigo-50/60 p-4 ring-1 ring-indigo-100">
            <p className="flex items-center gap-2 text-sm font-semibold text-indigo-800">
              <Lightbulb className="h-4 w-4" aria-hidden /> What a strong answer covers
            </p>
            <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-slate-700 marker:text-indigo-400">
              {result.idealAnswerPoints.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
