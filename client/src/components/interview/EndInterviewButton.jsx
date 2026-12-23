import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "../ui.jsx";

// "End interview" button that asks "Are you sure?" before ending early.
export function EndInterviewButton({ busy, onEnd }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <div className="flex justify-center sm:justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setConfirming(true)}
          disabled={Boolean(busy)}
          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <Flag className="h-4 w-4" aria-hidden /> End interview
        </Button>
      </div>
    );
  }

  return (
    <div className="flex justify-center sm:justify-end">
      <div
        className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-white/90 p-3 pl-4 text-sm shadow-lg ring-1 ring-rose-200 backdrop-blur"
        role="alertdialog"
        aria-label="Confirm ending the interview"
      >
        <span className="text-slate-700">End now? Unanswered questions will be marked as skipped.</span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setConfirming(false)} disabled={busy === "ending"}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onEnd} loading={busy === "ending"}>
            Yes, end interview
          </Button>
        </div>
      </div>
    </div>
  );
}
