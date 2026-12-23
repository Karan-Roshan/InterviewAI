import { QUESTION_STATUS, STATUS } from "../constants.js";
import { Assessment, getQuestionEntry, getQuestionList } from "../models/Assessment.js";
import { getQuestions } from "../questions/getQuestions.js";
import { AppError } from "../utils/errors.js";
import { toSessionJson, toSummaryJson } from "./toJson.js";

// Create, start, answer, skip and end an interview.

// Loads one interview, but only if it belongs to this browser.
export async function findInterview(clientId, id) {
  const interview = await Assessment.findOne({ _id: id, "assessment.clientId": clientId });
  if (!interview) throw new AppError(404, "Interview session not found.");
  return interview;
}

// True while the candidate can still answer questions.
function isActive(interview) {
  return [STATUS.CREATED, STATUS.IN_PROGRESS].includes(interview.assessment.status);
}

// Stops changes to an interview that has already ended.
function mustBeActive(interview) {
  if (!isActive(interview)) {
    throw new AppError(409, "This interview has already ended, so answers can no longer be changed.");
  }
}

// Marks the interview as started (the first time only).
function markStarted(interview) {
  if (interview.assessment.status === STATUS.CREATED) {
    interview.assessment.status = STATUS.IN_PROGRESS;
    interview.timeline.startedAt = new Date();
  }
}

// Finds the next question that is still unanswered.
function nextPendingPosition(interview, position) {
  const pending = getQuestionList(interview)
    .map((entry) => entry.question)
    .filter((q) => q.status === QUESTION_STATUS.PENDING)
    .map((q) => q.number - 1);

  const after = pending.find((p) => p > position);
  if (after !== undefined) return after;
  if (pending.length > 0) return pending[0];
  return interview.assessment.questionCount;
}

// Questions this browser was asked before (to avoid repeats).
async function recentQuestionTexts(clientId) {
  const interviews = await Assessment.find({ "assessment.clientId": clientId })
    .sort({ "timeline.createdAt": -1 })
    .limit(20);
  return interviews.flatMap((interview) => getQuestionList(interview).map((e) => e.question.text));
}

// ---------------------------------------------------------------------------

// Creates a new interview with its questions.
export async function createInterview(clientId, input) {
  const alreadyAsked = await recentQuestionTexts(clientId);
  const { questions, source } = await getQuestions(input, alreadyAsked);

  // Store the questions as { question_1: {...}, question_2: {...}, ... }
  const questionMap = {};
  questions.forEach((q, i) => {
    questionMap[`question_${i + 1}`] = {
      question: { number: i + 1, ...q, status: QUESTION_STATUS.PENDING },
    };
  });

  const interview = await Assessment.create({
    assessment: {
      clientId,
      role: input.role,
      topics: input.topics,
      skillTopics: input.skillTopics,
      skills: input.skills,
      difficulty: input.difficulty,
      questionCount: questions.length,
      questionSource: source,
      status: STATUS.CREATED,
      currentPosition: 0,
    },
    questions: questionMap,
  });
  return toSessionJson(interview);
}

// One interview of this browser, with its questions and saved answers.
export async function getInterview(clientId, id) {
  return toSessionJson(await findInterview(clientId, id));
}

// This browser's last 50 interviews, newest first.
export async function listInterviews(clientId) {
  const interviews = await Assessment.find({ "assessment.clientId": clientId })
    .sort({ "timeline.createdAt": -1 })
    .limit(50);
  return interviews.map(toSummaryJson);
}

// The candidate pressed "Begin interview". Calling it twice is harmless.
export async function startInterview(clientId, id) {
  const interview = await findInterview(clientId, id);
  mustBeActive(interview);
  markStarted(interview);
  await interview.save();
  return toSessionJson(interview);
}

// Saves an answer and moves to the next question.
export async function submitAnswer(clientId, id, position, { transcript, isPartial }) {
  const text = transcript.trim();
  if (!text && !isPartial) {
    throw new AppError(422, "The answer is empty. Record or type an answer, or skip the question.");
  }

  const interview = await findInterview(clientId, id);
  mustBeActive(interview);
  const entry = getQuestionEntry(interview, position);
  if (!entry) throw new AppError(404, "Question not found.");

  if (text) {
    entry.answer = { transcript: text, isPartial, submittedAt: new Date() };
    entry.question.status = QUESTION_STATUS.ANSWERED;
    markStarted(interview);
    interview.assessment.currentPosition = nextPendingPosition(interview, position);
    await interview.save();
  }
  return toSessionJson(interview);
}

// Skips a question. An already answered question keeps its answer.
export async function skipQuestion(clientId, id, position) {
  const interview = await findInterview(clientId, id);
  mustBeActive(interview);
  const entry = getQuestionEntry(interview, position);
  if (!entry) throw new AppError(404, "Question not found.");

  if (entry.question.status === QUESTION_STATUS.PENDING) {
    entry.question.status = QUESTION_STATUS.SKIPPED;
  }
  markStarted(interview);
  interview.assessment.currentPosition = nextPendingPosition(interview, position);
  await interview.save();
  return toSessionJson(interview);
}

// Ends the interview; unanswered questions become "skipped".
export async function endInterview(clientId, id) {
  const interview = await findInterview(clientId, id);
  if (!isActive(interview)) return; // already ended — nothing to do

  for (const entry of getQuestionList(interview)) {
    if (entry.question.status === QUESTION_STATUS.PENDING) entry.question.status = QUESTION_STATUS.SKIPPED;
  }
  const now = new Date();
  interview.assessment.status = STATUS.COMPLETED;
  interview.assessment.currentPosition = interview.assessment.questionCount;
  interview.timeline.startedAt = interview.timeline.startedAt || now;
  interview.timeline.endedAt = now;
  await interview.save();
}
