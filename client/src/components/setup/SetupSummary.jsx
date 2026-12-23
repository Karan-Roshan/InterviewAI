import { ArrowRight, ListChecks, Sparkles } from "lucide-react";
import { TOPIC_LABELS } from "../../lib/constants.js";
import { Alert, Button } from "../ui.jsx";

// The summary panel with the "Start interview" button.
export function SetupSummary({ role, allTopics, skills, skillTopics, difficulty, questionCount, error, submitting }) {
  const minutes = Math.max(3, questionCount * 2);

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-2xl shadow-indigo-950/20 ring-1 ring-white/10 sm:p-7">
        {/* Soft background glows */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/30 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-indigo-500/30 blur-3xl"
          aria-hidden
        />

        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-300">Interview summary</p>
          <p className="mt-2 text-xl font-bold">{role.trim() || "General practice"}</p>

          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="flex items-center gap-2 text-white/60">
                <ListChecks className="h-4 w-4" aria-hidden /> Topics
                {allTopics.length > 0 && (
                  <span className="rounded-full bg-white/10 px-1.5 text-[11px] font-semibold text-white/80">
                    {allTopics.length}
                  </span>
                )}
              </dt>
              <dd className="mt-2">
                {allTopics.length === 0 ? (
                  <span className="text-white/80">Mixed — questions from all topics</span>
                ) : (
                  // One row of chips that scrolls sideways.
                  <div
                    className="scrollbar-dark flex gap-1.5 overflow-x-auto pb-2"
                    style={{ maskImage: "linear-gradient(to right, black 85%, transparent)" }}
                  >
                    {allTopics.map((topic) => (
                      <span
                        key={topic}
                        className="shrink-0 animate-fade-up whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium ring-1 ring-white/15"
                      >
                        {TOPIC_LABELS[topic] ?? topic}
                      </span>
                    ))}
                  </div>
                )}
                {skills.length > 0 && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {skillTopics.length
                      ? `Includes ${skillTopics.length} skill${skillTopics.length === 1 ? "" : "s"} from your resume`
                      : "Questions will be tailored to your resume skills"}
                  </p>
                )}
              </dd>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <SummaryTile label="Level" value={<span className="capitalize">{difficulty}</span>} />
              <SummaryTile label="Questions" value={questionCount} />
              <SummaryTile label="Time" value={`~${minutes}m`} />
            </div>
          </dl>

          {error && (
            <div className="mt-4 text-slate-900">
              <Alert tone="error">{error}</Alert>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            variant="light"
            className="group mt-6 w-full whitespace-nowrap"
            loading={submitting}
          >
            {!submitting && "Start interview"}
            {submitting && (skills.length ? "Personalizing interview…" : "Preparing questions…")}
            {!submitting && (
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
}

// One small box in the summary (Level, Questions or Time).
function SummaryTile({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
      <dt className="text-[11px] uppercase tracking-wider text-white/50">{label}</dt>
      <dd className="mt-0.5 font-semibold">{value}</dd>
    </div>
  );
}
