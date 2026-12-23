// History page: every past interview of this browser.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { SessionHistory } from "../components/SessionHistory.jsx";
import { Eyebrow } from "../components/ui.jsx";

// Sets the tab title and shows the full interview list.
export default function HistoryPage() {
  // Browser tab title for this page.
  useEffect(() => {
    document.title = "Interview history · InterviewAI";
  }, []);
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Eyebrow>History</Eyebrow>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Your interviews</h1>
          <p className="mt-2 text-slate-600">
            Saved to this browser — no sign-in needed. Resume unfinished interviews or review past reports.
          </p>
        </div>
        <Link
          to="/#setup"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden /> New interview
        </Link>
      </div>
      <SessionHistory />
    </div>
  );
}
