// Fixed values used across the server.

export const DIFFICULTIES = ["easy", "medium", "hard"];

// The 8 standard interview topics.
export const TOPIC_IDS = ["react", "javascript", "nodejs", "dsa", "system-design", "sql", "behavioral", "hr"];

export const MIN_QUESTIONS = 1;
export const MAX_QUESTIONS = 15;

// At most this many resume skills can be chosen as interview topics.
export const MAX_SKILL_TOPICS = 10;

// The steps an interview goes through.
export const STATUS = {
  CREATED: "created",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  EVALUATING: "evaluating",
  EVALUATED: "evaluated",
  EVALUATION_FAILED: "evaluation_failed",
};

// The state of one question.
export const QUESTION_STATUS = {
  PENDING: "pending",
  ANSWERED: "answered",
  SKIPPED: "skipped",
};

// The result of evaluating one answer.
export const EVALUATION_STATUS = {
  SCORED: "scored", // the AI gave it scores
  NOT_EVALUABLE: "not_evaluable", // skipped, too short, or the AI couldn't judge it
  FAILED: "failed", // the AI call failed; can be retried
};

// Every answer is scored 1–10 on these five criteria.
export const CRITERIA = ["technicalAccuracy", "depth", "clarity", "relevance", "communication"];
