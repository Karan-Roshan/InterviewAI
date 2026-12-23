// List of this browser's past interviews (used on the home page and the History page).
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, CircleCheck, Hourglass, Play, Sparkles, TriangleAlert } from "lucide-react";
import { api } from "../lib/api.js";
import { Alert, Badge, Button, Spinner } from "./ui.jsx";
import { DIFFICULTY_STYLES } from "../lib/constants.js";

// Label, colour and icon for each interview status.
const STATUS = {
  created: { label: "Not started", className: "bg-slate-100 text-slate-700", icon: Play },
  in_progress: { label: "In progress", className: "bg-sky-50 text-sky-700 ring-1 ring-sky-200", icon: Play },
  completed: {
    label: "Awaiting evaluation",
    className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    icon: Hourglass,
  },
  evaluating: { label: "Evaluating", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-200", icon: Hourglass },
  evaluated: {
    label: "Report ready",
    className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    icon: CircleCheck,
  },
  evaluation_failed: {
    label: "Evaluation failed",
    className: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    icon: TriangleAlert,
  },
};

// Colour of the score bubble: green for 75+, amber for 50+, red below.
function scoreTone(score) {
  if (score >= 75) return "from-emerald-400 to-teal-500";
  if (score >= 50) return "from-amber-400 to-orange-500";
  return "from-rose-400 to-pink-500";
}

// List of past interviews, newest first.
export function SessionHistory({ limit, emptyCta = true }) {
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState(null);

  // Fetches the interview list from the server.
  async function load() {
    setError(null);
    try {
      setSessions(await api.listSessions());
    } catch (err) {
      setError(err.message);
    }
  }

  // Load the list once when the component appears.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- loading data when the page opens
    load();
  }, []);

  // Couldn't load the list: show the error with a retry.
  if (error) {
    return (
      <Alert
        tone="error"
        title="Couldn't load history"
        action={
          <Button variant="secondary" size="sm" onClick={load}>
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  // Still loading: grey placeholder rows.
  if (!sessions) {
    return (
      <div className="grid gap-3" role="status" aria-label="Loading interviews">
        {[0, 1, 2].slice(0, limit ?? 3).map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/60 ring-1 ring-slate-900/5" />
        ))}
        <span className="sr-only">
          <Spinner /> Loading interviews…
        </span>
      </div>
    );
  }

  // No interviews yet.
  if (sessions.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white/50 px-6 py-12 text-center backdrop-blur">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Sparkles className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-4 font-semibold text-slate-900">No interviews yet</p>
        <p className="mt-1 text-sm text-slate-500">Your practice sessions and reports will appear here.</p>
        {emptyCta && (
          <Link
            to="/#setup"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Set up your first interview <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
    );
  }

  // The list (only the first `limit` on the home page); each row opens the interview or its report.
  const shown = limit ? sessions.slice(0, limit) : sessions;
  return (
    <ul className="grid gap-3">
      {shown.map((s) => {
        const status = STATUS[s.status];
        const StatusIcon = status.icon;
        const active = s.status === "created" || s.status === "in_progress";
        const href = active ? `/interview/${s.id}` : `/interview/${s.id}/report`;
        const progress = Math.round((s.answeredCount / s.questionCount) * 100);
        return (
          <li key={s.id}>
            <Link
              to={href}
              className="group flex flex-col gap-4 rounded-2xl bg-white/80 p-4 ring-1 ring-slate-900/5 backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 hover:ring-indigo-200 sm:flex-row sm:items-center sm:p-5"
            >
              {/* Score / status bubble */}
              {s.overallScore !== null ? (
                <span
                  className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${scoreTone(s.overallScore)} text-lg font-bold text-white shadow-lg`}
                  aria-label={`Score ${Math.round(s.overallScore)} out of 100`}
                >
                  {Math.round(s.overallScore)}
                </span>
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                  <StatusIcon className="h-6 w-6" aria-hidden />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{s.role || "Practice interview"}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                    {new Date(s.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">
                    {s.answeredCount}/{s.questionCount} answered
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge className={DIFFICULTY_STYLES[s.difficulty]}>
                  <span className="capitalize">{s.difficulty}</span>
                </Badge>
                <Badge className={status.className}>
                  <StatusIcon className="h-3.5 w-3.5" aria-hidden />
                  {status.label}
                </Badge>
                <span className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500 transition group-hover:bg-indigo-600 group-hover:text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
                <span className="sr-only">{active ? "Resume interview" : "View report"}</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
