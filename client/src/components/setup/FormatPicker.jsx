import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { DIFFICULTIES, MAX_QUESTIONS, MIN_QUESTIONS } from "../../lib/constants.js";

// Short description under each difficulty button.
const DIFFICULTY_HINT = {
  easy: "Fundamentals · Fresher",
  medium: "Applied · 1–3 yrs",
  hard: "Deep dives · Senior",
};

// Difficulty and number of questions.
export function FormatPicker({ difficulty, setDifficulty, questionCount, setQuestionCount }) {
  return (
    <>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-slate-700">Difficulty</legend>
        <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
          {DIFFICULTIES.map((d) => (
            <label
              key={d}
              className={`cursor-pointer rounded-xl px-3 py-2.5 text-center transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-indigo-500 ${
                difficulty === d ? "bg-white shadow-md ring-1 ring-slate-900/5" : "hover:bg-white/60"
              }`}
            >
              {/* Hidden radio button; the user clicks the label. */}
              <input
                type="radio"
                name="difficulty"
                value={d}
                checked={difficulty === d}
                onChange={() => setDifficulty(d)}
                className="sr-only"
              />
              <span className={`block text-sm font-semibold capitalize ${difficulty === d ? "text-indigo-700" : "text-slate-700"}`}>
                {d}
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">{DIFFICULTY_HINT[d]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between">
        <div>
          <label htmlFor="count" className="text-sm font-medium text-slate-700">
            Number of questions
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Enter {MIN_QUESTIONS}–{MAX_QUESTIONS} · about {Math.max(3, questionCount * 2)} minutes
          </p>
        </div>
        <QuestionCountInput value={questionCount} onChange={setQuestionCount} />
      </div>
    </>
  );
}

// Keeps a number between MIN_QUESTIONS and MAX_QUESTIONS.
function clampCount(n) {
  return Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, Math.round(n)));
}

// A small number box with − and + buttons.
function QuestionCountInput({ value, onChange }) {
  // Text the user is typing right now (null = not typing).
  const [typing, setTyping] = useState(null);

  // Accept only digits; update the count when it's within 1–15.
  function handleType(e) {
    const text = e.target.value.replace(/\D/g, "").slice(0, 2); // digits only, at most 2
    setTyping(text);
    const n = Number(text);
    if (n >= MIN_QUESTIONS && n <= MAX_QUESTIONS) onChange(n);
  }

  // When the user leaves the box, fix an empty or out-of-range number.
  function handleBlur() {
    if (typing !== null) onChange(clampCount(Number(typing) || value));
    setTyping(null);
  }

  const stepButton =
    "grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-indigo-700 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:shadow-none";

  return (
    <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200">
      <button
        type="button"
        className={stepButton}
        onClick={() => onChange(clampCount(value - 1))}
        disabled={value <= MIN_QUESTIONS}
        aria-label="Fewer questions"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <input
        type="text"
        id="count"
        inputMode="numeric"
        value={typing ?? String(value)}
        onChange={handleType}
        onBlur={handleBlur}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleBlur())}
        aria-label={`Number of questions (${MIN_QUESTIONS} to ${MAX_QUESTIONS})`}
        className="h-8 w-12 rounded-lg bg-white text-center text-sm font-bold text-indigo-700 ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        type="button"
        className={stepButton}
        onClick={() => onChange(clampCount(value + 1))}
        disabled={value >= MAX_QUESTIONS}
        aria-label="More questions"
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
