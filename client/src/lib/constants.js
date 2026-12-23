// Fixed values used across the app.
export const DIFFICULTIES = ["easy", "medium", "hard"];

// Ids of the 8 standard topics (same list as the server).
export const TOPIC_IDS = ["react", "javascript", "nodejs", "dsa", "system-design", "sql", "behavioral", "hr"];

export const MIN_QUESTIONS = 1;

export const MAX_QUESTIONS = 15;

export const DEFAULT_QUESTIONS = 5;

// Evaluation criteria. Each is scored 1–10 per answer.
export const CRITERIA = [
  {
    key: "technicalAccuracy",
    label: "Technical accuracy",
    description: "Are the facts, concepts and terminology correct? Penalises errors and misconceptions.",
  },
  {
    key: "depth",
    label: "Depth",
    description: "Does the answer go beyond definitions — trade-offs, edge cases, examples, the 'why'?",
  },
  {
    key: "clarity",
    label: "Clarity & structure",
    description: "Is the answer organised logically (e.g. context → approach → result) and easy to follow?",
  },
  {
    key: "relevance",
    label: "Relevance",
    description: "Does it actually answer the question asked, without drifting off-topic?",
  },
  {
    key: "communication",
    label: "Communication",
    description:
      "Concise, confident spoken delivery. Judged from the transcript only, so filler words caused by speech recognition are not penalised heavily.",
  },
];

// The 8 standard topics with their display names.
export const TOPICS = [
  { id: "react", label: "React", description: "Hooks, rendering, state, performance" },
  { id: "javascript", label: "JavaScript", description: "Closures, async, the event loop" },
  { id: "nodejs", label: "Node.js", description: "Runtime, streams, APIs, scaling" },
  { id: "dsa", label: "DSA", description: "Data structures, algorithms, complexity" },
  { id: "system-design", label: "System Design", description: "Scalability, caching, trade-offs" },
  { id: "sql", label: "SQL", description: "Queries, indexes, transactions, modelling" },
  { id: "behavioral", label: "Behavioral", description: "STAR stories, teamwork, conflict" },
  { id: "hr", label: "HR", description: "Motivation, goals, culture fit" },
];

export const TOPIC_LABELS = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));

// Suggested topic bundles for common target roles.
export const ROLE_PRESETS = [
  { role: "Frontend Developer", topics: ["react", "javascript", "behavioral"] },
  { role: "Backend Developer", topics: ["nodejs", "sql", "system-design"] },
  { role: "Full Stack Developer", topics: ["react", "nodejs", "sql", "behavioral"] },
  { role: "Software Engineer (New Grad)", topics: ["dsa", "javascript", "hr"] },
];

// Most resume skills that can be picked as topics.
export const MAX_SKILL_TOPICS = 10;

// Other ways to write a standard topic's name (e.g. "reactjs" means React).
const TOPIC_ALIASES = {
  react: "react",
  reactjs: "react",
  javascript: "javascript",
  js: "javascript",
  node: "nodejs",
  nodejs: "nodejs",
  dsa: "dsa",
  datastructuresalgorithms: "dsa",
  datastructuresandalgorithms: "dsa",
  systemdesign: "system-design",
  sql: "sql",
  behavioral: "behavioral",
  behavioural: "behavioral",
  hr: "hr",
};

// Turns a skill name into a topic, e.g. "React.js" → "react".
export function standardTopicFor(skill) {
  const key = skill
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/\.js$/, "js")
    .replace(/[^a-z]/g, "");
  return TOPIC_ALIASES[key] ?? null;
}

// Badge colours for each difficulty.
export const DIFFICULTY_STYLES = {
  easy: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  medium: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  hard: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};
