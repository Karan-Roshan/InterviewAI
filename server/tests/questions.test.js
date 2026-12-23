import { beforeEach, describe, expect, it, vi } from "vitest";

// Use a fake AI so the test needs no internet.
vi.mock("../src/ai/index.js", () => ({
  getAIProvider: vi.fn(() => "gemini"),
  askAI: vi.fn(),
}));

const { askAI, getAIProvider } = await import("../src/ai/index.js");
const { getQuestions } = await import("../src/questions/getQuestions.js");
const { MOCK_QUESTIONS } = await import("../src/questions/mockDataset.js");

const input = (extra = {}) => ({
  topics: ["react", "sql"],
  skillTopics: [],
  skills: [],
  difficulty: "easy",
  questionCount: 4,
  role: null,
  ...extra,
});
const aiQuestion = (text, extra = {}) => ({ text, topic: "react", difficulty: "easy", category: "Technical", ...extra });

beforeEach(() => {
  vi.mocked(askAI).mockReset();
  vi.mocked(getAIProvider).mockReturnValue("gemini");
});

describe("question bank", () => {
  it("has at least 5 questions for every topic and difficulty", () => {
    for (const topic of new Set(MOCK_QUESTIONS.map((q) => q.topic))) {
      for (const difficulty of ["easy", "medium", "hard"]) {
        const count = MOCK_QUESTIONS.filter((q) => q.topic === topic && q.difficulty === difficulty).length;
        expect(count, `${topic} ${difficulty}`).toBeGreaterThanOrEqual(5);
      }
    }
  });
});

describe("getQuestions without AI", () => {
  beforeEach(() => vi.mocked(getAIProvider).mockReturnValue(null));

  it("picks the requested number from the bank, spread across topics, at the right difficulty", async () => {
    const { questions, source } = await getQuestions(input(), []);
    expect(source).toBe("mock");
    expect(questions).toHaveLength(4);
    expect(questions.filter((q) => q.topic === "react")).toHaveLength(2);
    expect(questions.filter((q) => q.topic === "sql")).toHaveLength(2);
    expect(questions.every((q) => q.difficulty === "easy")).toBe(true);
    expect(new Set(questions.map((q) => q.text)).size).toBe(4); // no duplicates
  });

  it("keeps every question at the chosen level, even when a topic runs out", async () => {
    for (const difficulty of ["easy", "medium", "hard"]) {
      const { questions } = await getQuestions(input({ topics: ["react"], difficulty, questionCount: 15 }), []);
      expect(questions).toHaveLength(15);
      expect(questions.every((q) => q.difficulty === difficulty)).toBe(true);
    }
  });

  it("prefers questions the candidate hasn't been asked before", async () => {
    const reactEasy = MOCK_QUESTIONS.filter((q) => q.topic === "react" && q.difficulty === "easy");
    const asked = reactEasy.slice(0, -1).map((q) => q.text); // all but one
    const { questions } = await getQuestions(input({ topics: ["react"], questionCount: 1 }), asked);
    expect(questions[0].text).toBe(reactEasy.at(-1).text);
  });
});

describe("getQuestions with AI", () => {
  it("uses the AI's questions", async () => {
    vi.mocked(askAI).mockResolvedValue({
      questions: [
        aiQuestion("What are React hooks used for?"),
        aiQuestion("What is a primary key in SQL?", { topic: "sql" }),
        aiQuestion("What is JSX and why does React use it?"),
        aiQuestion("What does a SQL JOIN do?", { topic: "sql" }),
      ],
    });
    const { questions, source } = await getQuestions(input(), []);
    expect(source).toBe("ai");
    expect(questions.map((q) => q.text)).toContain("What are React hooks used for?");
  });

  it("drops off-topic, wrong-difficulty and repeated questions, then fills up from the bank", async () => {
    vi.mocked(askAI).mockResolvedValue({
      questions: [
        aiQuestion("What are React hooks used for?"),
        aiQuestion("What are react hooks used for"), // duplicate (different case/punctuation)
        aiQuestion("How does reconciliation work internally?", { difficulty: "hard" }), // wrong difficulty
        aiQuestion("What is a closure in JavaScript?", { topic: "javascript" }), // not a chosen topic
        aiQuestion("What is the virtual DOM?"), // asked in an earlier interview
      ],
    });
    const { questions, source } = await getQuestions(input(), ["What is the virtual DOM?"]);
    expect(source).toBe("ai+mock");
    expect(questions).toHaveLength(4);
    expect(questions[0].text).toBe("What are React hooks used for?");
    expect(questions.slice(1).every((q) => q.externalId)).toBe(true); // the rest came from the bank
  });

  it("uses the bank when the AI fails", async () => {
    vi.mocked(askAI).mockRejectedValue(new Error("AI is down"));
    const { questions, source } = await getQuestions(input(), []);
    expect(source).toBe("mock");
    expect(questions).toHaveLength(4);
  });

  it("maps resume skills to the nearest bank topic when the AI fails", async () => {
    vi.mocked(askAI).mockRejectedValue(new Error("AI is down"));
    const { questions } = await getQuestions(input({ topics: [], skillTopics: ["PostgreSQL"], questionCount: 2 }), []);
    expect(questions.every((q) => q.topic === "sql")).toBe(true);
  });

  it("gives a clear error when there's nothing to fall back to", async () => {
    vi.mocked(askAI).mockRejectedValue(new Error("AI is down"));
    await expect(getQuestions(input({ topics: [], skillTopics: ["Figma"] }), [])).rejects.toMatchObject({ status: 503 });
  });

  it("tells the AI which topics, skills and past questions to use", async () => {
    vi.mocked(askAI).mockResolvedValue({ questions: [] });
    await getQuestions(input({ skills: ["PostgreSQL"], skillTopics: ["Docker"] }), ["Old question?"]);
    const { content } = vi.mocked(askAI).mock.calls[0][0];
    expect(content).toContain("Topics: react, sql");
    expect(content).toContain("<skill_topics>\nDocker");
    expect(content).toContain("PostgreSQL");
    expect(content).toContain("- Old question?");
  });
});
