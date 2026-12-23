import { describe, expect, it } from "vitest";
import { TOPIC_IDS } from "../src/constants.js";
import { answerSchema, parseCreateSession, sessionIdSchema } from "../src/validation.js";

describe("parseCreateSession", () => {
  it("fills in defaults and removes duplicates", () => {
    const input = parseCreateSession({ topics: ["react", "react"], role: "  ", skills: ["React", "react"] });
    expect(input).toMatchObject({ topics: ["react"], difficulty: "easy", questionCount: 5, role: null, skills: ["React"] });
  });

  it("mixes all topics when none are chosen", () => {
    expect(parseCreateSession({}).topics).toEqual(TOPIC_IDS);
    expect(parseCreateSession({ skillTopics: ["Docker"] }).topics).toEqual([]);
  });

  it("rejects unknown topics and too many questions", () => {
    expect(() => parseCreateSession({ topics: ["cooking"] })).toThrow();
    expect(() => parseCreateSession({ topics: ["react"], questionCount: 99 })).toThrow();
  });
});

describe("other checks", () => {
  it("only accepts MongoDB ids", () => {
    expect(sessionIdSchema.safeParse("6b2bc6e98b39b05f34d9d805").success).toBe(true);
    expect(sessionIdSchema.safeParse("abc").success).toBe(false);
  });

  it("limits answer length", () => {
    expect(answerSchema.safeParse({ transcript: "x".repeat(10_001) }).success).toBe(false);
    expect(answerSchema.parse({ transcript: "hi" })).toEqual({ transcript: "hi", isPartial: false });
  });
});
