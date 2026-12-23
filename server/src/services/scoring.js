import { CRITERIA, EVALUATION_STATUS } from "../constants.js";

// The maths behind the scores. No AI calls here, so it's easy to test.

// Answers shorter than this are not scored.
export const MIN_WORDS = 8;

// How much each criterion counts towards an answer's score (adds up to 1).
export const WEIGHTS = {
  technicalAccuracy: 0.3,
  depth: 0.2,
  relevance: 0.2,
  clarity: 0.15,
  communication: 0.15,
};

// Number of words in an answer.
export function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Says why an answer can't be scored (skipped, empty, too short), or null.
export function reasonNotToEvaluate(transcript, skipped) {
  const text = (transcript || "").trim();
  if (skipped && !text) return "Question was skipped, so there is no answer to evaluate.";
  if (!text) return "No answer was captured for this question.";
  const words = countWords(text);
  if (words < MIN_WORDS) {
    return `The captured answer is too short (${words} word${words === 1 ? "" : "s"}) to evaluate reliably.`;
  }
  return null;
}

// Keeps scores between 1 and 10; returns null if any score is missing.
export function cleanScores(scores) {
  if (!scores) return null;
  const clean = {};
  for (const key of CRITERIA) {
    const value = scores[key];
    if (typeof value !== "number" || !Number.isFinite(value)) return null;
    clean[key] = Math.round(Math.min(10, Math.max(1, value)));
  }
  return clean;
}

// One score out of 10 for an answer.
export function weightedScore(scores) {
  let total = 0;
  for (const key of CRITERIA) total += scores[key] * WEIGHTS[key];
  return Math.round(total * 10) / 10;
}

// Rounds to 1 decimal place.
const round1 = (n) => Math.round(n * 10) / 10;

// Builds the report numbers (skipped answers don't count as zero).
export function summarizeResults(results) {
  const scored = results.filter((r) => r.status === EVALUATION_STATUS.SCORED && r.scores);

  // Average of each criterion, e.g. { depth: 6.5, clarity: 8, ... }
  const criteriaAverages = {};
  if (scored.length > 0) {
    for (const key of CRITERIA) {
      const sum = scored.reduce((total, r) => total + r.scores[key], 0);
      criteriaAverages[key] = round1(sum / scored.length);
    }
  }

  // Overall score out of 100 = average answer score (out of 10) × 10.
  const overallScore =
    scored.length > 0 ? Math.round((scored.reduce((total, r) => total + r.overallScore, 0) / scored.length) * 10) : null;

  // Backup strengths and improvements if the AI summary fails.
  const firstOfEach = (key) => [...new Set(scored.map((r) => r[key][0]).filter(Boolean))].slice(0, 5);

  return {
    overallScore,
    criteriaAverages,
    scoredCount: scored.length,
    notEvaluableCount: results.filter((r) => r.status === EVALUATION_STATUS.NOT_EVALUABLE).length,
    failedCount: results.filter((r) => r.status === EVALUATION_STATUS.FAILED).length,
    fallbackStrengths: firstOfEach("strengths"),
    fallbackImprovements: firstOfEach("improvements"),
  };
}
