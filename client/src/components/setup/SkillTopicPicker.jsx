import { useState } from "react";
import { Check, Plus, Sparkles } from "lucide-react";
import { MAX_SKILL_TOPICS } from "../../lib/constants.js";

// Chips for resume skills: tap to add or remove them as interview topics.
export function SkillTopicPicker({ skills, selected, onToggle, onAdd }) {
  const [draft, setDraft] = useState("");
  const full = selected.length >= MAX_SKILL_TOPICS;

  // Add the typed skill, then clear the box.
  function add(e) {
    e.preventDefault();
    const skill = draft.trim().slice(0, 40);
    if (skill) onAdd(skill);
    setDraft("");
  }

  return (
    <div className="mt-6 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
      {/* Title and how many skills are selected */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Sparkles className="h-4 w-4 text-indigo-500" aria-hidden />
          Your skills
          <span className="font-normal text-slate-500">— tap to add or remove them from the interview</span>
        </p>
        <span className={`text-xs font-medium ${full ? "text-amber-600" : "text-slate-400"}`}>
          {selected.length}/{MAX_SKILL_TOPICS} selected
        </span>
      </div>

      {/* Hint when there are no skills yet */}
      {skills.length === 0 && (
        <p className="mt-2 text-xs text-slate-500">
          Upload your resume above to fill this in, or add a skill yourself (e.g. Python, Docker, FastAPI).
        </p>
      )}

      {/* One chip per skill: tick = in the interview, plus = left out */}
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Skills to be interviewed on">
        {skills.map((skill) => {
          const on = selected.includes(skill);
          const disabled = !on && full;
          return (
            <li key={skill}>
              <button
                type="button"
                aria-pressed={on}
                disabled={disabled}
                onClick={() => onToggle(skill)}
                title={disabled ? `You can pick up to ${MAX_SKILL_TOPICS} skills` : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                  on
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-700"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-indigo-700 hover:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-slate-600 disabled:hover:ring-slate-200"
                }`}
              >
                {on ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                )}
                {skill}
              </button>
            </li>
          );
        })}
        {/* Box to type a new skill */}
        <li>
          <span className="inline-flex items-center rounded-full border border-dashed border-slate-300 bg-white py-0.5 pl-3 pr-0.5 focus-within:border-indigo-400">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add(e)}
              maxLength={40}
              placeholder="Add a skill"
              aria-label="Add a skill as an interview topic"
              className="w-28 bg-transparent py-1 text-sm outline-none placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={add}
              className="grid h-7 w-7 place-items-center rounded-full text-indigo-600 hover:bg-indigo-50"
              aria-label="Add skill"
            >
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </span>
        </li>
      </ul>
    </div>
  );
}
