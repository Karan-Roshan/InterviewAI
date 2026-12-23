import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, CircleCheck, Plus, Printer, RotateCcw, Target, TrendingUp } from "lucide-react";
import { api } from "../../lib/api.js";
import { TOPIC_LABELS } from "../../lib/constants.js";
import { Alert, Button, Card, Eyebrow, PageLoading, Spinner } from "../ui.jsx";
import { BulletList } from "./ScoreParts.jsx";
import { OverallScore } from "./OverallScore.jsx";
import { QuestionResult } from "./QuestionResult.jsx";
import { HowWeScore } from "./HowWeScore.jsx";

// The report page; it checks again every 2.5 s while the AI is still scoring.
export function ReportView({ sessionId }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const askedToEvaluate = useRef(false);

  // Gets the report; starts the scoring once if it hasn't started yet.
  async function loadReport() {
    try {
      let data = await api.getReport(sessionId);
      // If scoring hasn't started yet, start it once.
      if (data.status === "completed" && !askedToEvaluate.current) {
        askedToEvaluate.current = true;
        data = await api.evaluate(sessionId);
      }
      setReport(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  // Load once when the page opens.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- loading data when the page opens
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // While the AI is still working, check again every 2.5 seconds.
  const stillEvaluating = report?.status === "evaluating" || report?.status === "completed";
  // While scoring is running, check for results every 2.5 seconds.
  useEffect(() => {
    if (!stillEvaluating) return;
    const timer = setInterval(loadReport, 2500);
    return () => clearInterval(timer); // stop checking when done or when leaving the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stillEvaluating]);

  // Ask the server to score again after a failure.
  async function retryEvaluation() {
    setRetrying(true);
    try {
      setReport(await api.evaluate(sessionId, true));
    } catch (err) {
      setError(err.message);
    }
    setRetrying(false);
  }

  // Couldn't load the report at all.
  if (error && !report) {
    return (
      <div className="mx-auto max-w-2xl">
        <Alert
          tone="error"
          title="Couldn't load report"
          action={
            <Button variant="secondary" size="sm" onClick={loadReport}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </div>
    );
  }

  // Still loading.
  if (!report) return <PageLoading label="Loading report…" />;

  // Interview not finished yet, so there's no report.
  if (report.status === "created" || report.status === "in_progress") {
    return <NotFinishedYet sessionId={sessionId} />;
  }

  const overall = report.overall; // null until the evaluation has finished
  const doneCount = report.items.filter((item) => item.evaluation).length;
  const failed = report.status === "evaluation_failed";

  return (
    <div className="space-y-6">
      <ReportHeader report={report} printDisabled={stillEvaluating} />
      <TopicsCovered topics={report.topics} />

      {/* Scoring in progress */}
      {stillEvaluating && (
        <Alert tone="info" title="Evaluating your answers…">
          <span className="inline-flex items-center gap-2">
            <Spinner className="h-4 w-4" /> {doneCount} of {report.items.length} done — usually under a minute. You can
            leave and come back; the report is saved.
          </span>
        </Alert>
      )}
      {/* Scoring failed, with a Retry button */}
      {failed && (
        <Alert
          tone="error"
          title="Evaluation couldn't be completed"
          action={
            <Button variant="secondary" size="sm" onClick={retryEvaluation} loading={retrying}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Retry evaluation
            </Button>
          }
        >
          {report.evaluationError || "The AI evaluator was unavailable."} Your transcripts are saved below.
        </Alert>
      )}
      {error && <Alert tone="warning">{error}</Alert>}

      {/* Overall score, summary and score per criterion */}
      {overall && (
        <OverallScore
          overall={overall}
          showRetry={!stillEvaluating && !failed && overall.failedCount > 0}
          retrying={retrying}
          onRetry={retryEvaluation}
        />
      )}

      {/* Overall strengths and areas to improve */}
      {overall && (overall.strengths.length > 0 || overall.improvements.length > 0) && (
        <div className="grid gap-5 md:grid-cols-2">
          <SummaryCard title="Strengths" icon={CircleCheck} color="bg-emerald-50 text-emerald-600">
            {overall.strengths.length ? (
              <BulletList items={overall.strengths} kind="good" />
            ) : (
              <p className="text-sm text-slate-500">No clear strengths identified yet.</p>
            )}
          </SummaryCard>
          <SummaryCard title="Areas to improve" icon={TrendingUp} color="bg-amber-50 text-amber-600">
            {overall.improvements.length ? (
              <BulletList items={overall.improvements} kind="improve" />
            ) : (
              <p className="text-sm text-slate-500">Nothing specific to flag.</p>
            )}
          </SummaryCard>
        </div>
      )}

      {/* How the scoring works */}
      <HowWeScore />

      {/* Every question with its answer and feedback */}
      <section aria-labelledby="answers-heading" className="space-y-4">
        <h2 id="answers-heading" className="text-xl font-bold tracking-tight text-slate-900">
          Question-by-question
        </h2>
        {report.items.map((item) => (
          <QuestionResult key={item.position} item={item} evaluating={stillEvaluating} />
        ))}
      </section>
    </div>
  );
}

// Title, difficulty, date, and the "Save PDF" / "New interview" buttons.
function ReportHeader({ report, printDisabled }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Eyebrow>Interview report</Eyebrow>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{report.role || "Practice interview"}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span className="capitalize">{report.difficulty}</span>
          {report.endedAt && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden />
              {new Date(report.endedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
            </span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 gap-2 print:hidden">
        {/* The browser's print dialog can save the page as a PDF. */}
        <Button variant="secondary" onClick={() => window.print()} disabled={printDisabled}>
          <Printer className="h-4 w-4" aria-hidden /> Save PDF
        </Button>
        <Link
          to="/#setup"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
        >
          <Plus className="h-4 w-4" aria-hidden /> New interview
        </Link>
      </div>
    </div>
  );
}

// The topics of this interview.
function TopicsCovered({ topics }) {
  if (topics.length === 0) return null;
  return (
    <section aria-labelledby="report-topics" className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-900/5 sm:p-5">
      <h2 id="report-topics" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        Topics
        <span className="rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-500">{topics.length}</span>
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li
            key={topic}
            className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${
              TOPIC_LABELS[topic] ? "bg-indigo-50 text-indigo-700 ring-indigo-100" : "bg-violet-50 text-violet-700 ring-violet-100"
            }`}
            title={TOPIC_LABELS[topic] ? undefined : "From your resume"}
          >
            {TOPIC_LABELS[topic] ?? topic}
          </li>
        ))}
      </ul>
    </section>
  );
}

// A card with an icon and a title.
function SummaryCard({ title, icon: Icon, color, children }) {
  return (
    <Card>
      <h3 className="flex items-center gap-2 font-semibold text-slate-900">
        <span className={`grid h-8 w-8 place-items-center rounded-xl ${color}`}>
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </Card>
  );
}

// Shown if someone opens the report of an interview that is still going on.
function NotFinishedYet({ sessionId }) {
  return (
    <Card className="mx-auto max-w-xl text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Target className="h-6 w-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-xl font-bold text-slate-900">This interview isn&apos;t finished yet</h1>
      <p className="mt-2 text-slate-600">Finish or end the interview to generate your report.</p>
      <Link
        to={`/interview/${sessionId}`}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
      >
        Resume interview <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </Card>
  );
}
