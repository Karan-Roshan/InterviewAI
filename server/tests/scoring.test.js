import { describe, expect, it } from "vitest";
import { cleanScores, reasonNotToEvaluate, summarizeResults, weightedScore } from "../src/services/scoring.js";

const scores = { technicalAccuracy: 8, depth: 6, clarity: 7, relevance: 9, communication: 7 };
const scored = (overallScore, extra = {}) => ({
  status: "scored",
  scores,
  overallScore,
  strengths: ["Clear"],
  improvements: ["More depth"],
  ...extra,
});

describe("reasonNotToEvaluate", () => {
  it("gives a reason for skipped, empty and too-short answers", () => {
    expect(reasonNotToEvaluate("", true)).toMatch(/skipped/);
    expect(reasonNotToEvaluate("   ", false)).toMatch(/No answer/);
    expect(reasonNotToEvaluate("too short", false)).toMatch(/too short \(2 words\)/);
  });

  it("returns null for a real answer", () => {
    expect(reasonNotToEvaluate("let and const are block scoped while var is function scoped", false)).toBeNull();
  });
});

describe("cleanScores", () => {
  it("rounds scores and keeps them between 1 and 10", () => {
    expect(cleanScores({ ...scores, depth: 12, clarity: 0, relevance: 6.6 })).toEqual({
      ...scores,
      depth: 10,
      clarity: 1,
      relevance: 7,
    });
  });

  it("returns null when a score is missing (never guesses)", () => {
    expect(cleanScores({ ...scores, depth: undefined })).toBeNull();
    expect(cleanScores(null)).toBeNull();
  });
});

describe("weightedScore", () => {
  it("weights technical accuracy most", () => {
    // 8×0.3 + 6×0.2 + 9×0.2 + 7×0.15 + 7×0.15 = 7.5
    expect(weightedScore(scores)).toBe(7.5);
  });
});

describe("summarizeResults", () => {
  it("averages only scored answers and counts the others separately", () => {
    const totals = summarizeResults([
      scored(7),
      scored(9),
      { status: "not_evaluable", strengths: [], improvements: [] },
      { status: "failed", strengths: [], improvements: [] },
    ]);
    expect(totals.overallScore).toBe(80); // (7 + 9) / 2 × 10
    expect(totals.criteriaAverages.depth).toBe(6);
    expect(totals).toMatchObject({ scoredCount: 2, notEvaluableCount: 1, failedCount: 1 });
    expect(totals.fallbackStrengths).toEqual(["Clear"]);
  });

  it("gives no overall score when nothing could be scored", () => {
    const totals = summarizeResults([{ status: "not_evaluable", strengths: [], improvements: [] }]);
    expect(totals.overallScore).toBeNull();
    expect(totals.criteriaAverages).toEqual({});
  });
});
