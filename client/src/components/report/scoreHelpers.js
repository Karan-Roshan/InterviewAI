// Helper functions for scores.

// Colours for a 1–10 score: green (good), amber (okay), red (weak).
export function scoreColors(score) {
  if (score >= 7.5) return { bar: "from-emerald-400 to-teal-500", text: "text-emerald-600" };
  if (score >= 5) return { bar: "from-amber-400 to-orange-500", text: "text-amber-600" };
  return { bar: "from-rose-400 to-pink-500", text: "text-rose-600" };
}

// One-line verdict for the overall 0–100 score.
export function verdict(score) {
  if (score >= 85) return "Outstanding";
  if (score >= 70) return "Strong performance";
  if (score >= 55) return "Good foundation";
  if (score >= 40) return "Keep practising";
  return "Needs work";
}
