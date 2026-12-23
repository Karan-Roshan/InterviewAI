import { config } from "../config.js";
import { askAI, getAIProvider } from "../ai/index.js";
import { QUESTIONS_SYSTEM_PROMPT, buildQuestionsContent, questionsSchema } from "../ai/prompts.js";
import { topicsForSkills } from "../resume/keywordSkills.js";
import { AppError } from "../utils/errors.js";
import { shuffle } from "../utils/shuffle.js";
import { withTimeout } from "../utils/withTimeout.js";
import { pickFocusAreas } from "./focusAreas.js";
import { MOCK_QUESTIONS } from "./mockDataset.js";

// Questions come from the AI first, then from the question bank if needed.

const AI_TIMEOUT_MS = 25_000; // give up on the AI after 25 seconds and use the bank

// Lower-case text without punctuation, to spot repeats.
function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Spreads the questions evenly over the topics, e.g. [sql, react, sql, react].
function planTopics(topics, count) {
  const order = shuffle(topics);
  const plan = [];
  for (let i = 0; i < count; i++) plan.push(order[i % order.length]);
  return plan;
}

// Asks the AI to write questions and keeps the good ones.
async function questionsFromAI({ topics, skillTopics, skills, difficulty, count, role }, alreadyAsked) {
  const allTopics = [...topics, ...skillTopics];

  const reply = await askAI({
    system: QUESTIONS_SYSTEM_PROMPT,
    content: buildQuestionsContent({
      topics,
      skillTopics,
      skills,
      difficulty,
      count,
      role,
      plan: planTopics(allTopics, count),
      focusAreas: pickFocusAreas(topics),
      avoid: alreadyAsked.slice(0, 60), // keep the prompt small: only the 60 most recent
    }),
    schema: questionsSchema(allTopics),
    fast: true,
  });

  const seen = new Set(alreadyAsked.map(normalize));
  const usedResume = skills.length > 0 || skillTopics.length > 0;
  const good = [];

  for (const q of reply.questions) {
    const text = q.text.trim();
    if (text.length < 10 || text.length > 400) continue; // too short or too long
    if (!allTopics.includes(q.topic)) continue; // not one of the chosen topics
    if (q.difficulty !== difficulty) continue; // the AI itself says it's too easy or too hard
    if (seen.has(normalize(text))) continue; // asked before, or a duplicate

    seen.add(normalize(text));
    good.push({
      externalId: null,
      text,
      // "Resume" questions only make sense when the candidate uploaded a resume.
      category: q.category === "Resume" && !usedResume ? "Technical" : q.category,
      topic: q.topic,
      difficulty,
    });
    if (good.length === count) break;
  }
  return good;
}

// Picks questions from the bank, all at the chosen difficulty, preferring ones not asked before.
function questionsFromBank(topics, difficulty, count, alreadyAsked) {
  const asked = new Set(alreadyAsked.map(normalize));
  const sameLevel = MOCK_QUESTIONS.filter((q) => q.difficulty === difficulty);

  // Questions not asked before come first.
  const notAskedFirst = (list) => shuffle(list).sort((a, b) => asked.has(normalize(a.text)) - asked.has(normalize(b.text)));

  // One list per chosen topic.
  const lists = shuffle(topics).map((topic) => notAskedFirst(sameLevel.filter((q) => q.topic === topic)));

  // Take one question from each topic in turn until we have enough (or run out).
  const picked = [];
  while (picked.length < count && lists.some((list) => list.length > 0)) {
    for (const list of lists) {
      if (list.length > 0 && picked.length < count) picked.push(list.shift());
    }
  }

  // Still short? Use other topics, but never a different difficulty.
  if (topics.length > 0) {
    const others = notAskedFirst(sameLevel.filter((q) => !topics.includes(q.topic)));
    while (picked.length < count && others.length > 0) picked.push(others.shift());
  }

  return picked;
}

// Gets the questions for a new interview and says where they came from.
export async function getQuestions(input, alreadyAsked) {
  const count = input.questionCount;
  let questions = [];
  let source = null;

  // 1. Ask the AI.
  if (config.aiQuestions && getAIProvider()) {
    try {
      questions = await withTimeout(questionsFromAI({ ...input, count }, alreadyAsked), AI_TIMEOUT_MS);
      if (questions.length > 0) {
        source = input.skills.length || input.skillTopics.length ? "ai-resume" : "ai";
      }
    } catch (err) {
      console.warn("[questions] AI failed, using the question bank:", err.message);
    }
  }

  // 2. Fill the rest from the question bank.
  if (questions.length < count) {
    const bankTopics = [...new Set([...input.topics, ...topicsForSkills(input.skillTopics)])];
    const taken = questions.map((q) => q.text);
    const extra = questionsFromBank(bankTopics, input.difficulty, count - questions.length, [
      ...alreadyAsked,
      ...taken,
    ]);
    if (extra.length > 0) {
      questions = [...questions, ...extra];
      source = source ? `${source}+mock` : "mock";
    }
  }

  if (questions.length === 0) {
    throw new AppError(
      503,
      "Couldn't create questions for your chosen skills right now. Try again, or add one of the standard topics.",
    );
  }
  return { questions, source };
}
