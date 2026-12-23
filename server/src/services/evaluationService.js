// Scores the answers with the AI after an interview ends, writes the summary, and builds the report.
import { askAI, getAIModelName, getAIProvider } from "../ai/index.js";
import {
  AnswerEvaluationSchema,
  EVALUATION_SYSTEM_PROMPT,
  SUMMARY_SYSTEM_PROMPT,
  SummarySchema,
  buildAnswerContent,
  buildSummaryContent,
} from "../ai/prompts.js";
import { EVALUATION_STATUS, QUESTION_STATUS, STATUS } from "../constants.js";
import { Assessment, getQuestionList } from "../models/Assessment.js";
import { cleanScores, reasonNotToEvaluate, summarizeResults, weightedScore } from "./scoring.js";
import { findInterview } from "./sessionService.js";
import { toReportJson } from "./toJson.js";

// After the interview, the AI scores each answer in the background.

const ANSWERS_AT_ONCE = 3; // how many answers we send to the AI at the same time

// An evaluation with no scores (used when an answer isn't scored).
function emptyEvaluation(status, reason, model = null) {
  return {
    status,
    reason,
    model,
    scores: null,
    overallScore: null,
    feedback: null,
    strengths: [],
    improvements: [],
    idealAnswerPoints: [],
    evaluatedAt: new Date(),
  };
}

// Asks the AI to score one answer (errors become "failed").
async function evaluateAnswer(entry, role) {
  const { question, answer } = entry;
  const transcript = answer?.transcript || "";

  // Skipped, empty or very short answers aren't sent to the AI at all.
  const reason = reasonNotToEvaluate(transcript, question.status === QUESTION_STATUS.SKIPPED);
  if (reason) return emptyEvaluation(EVALUATION_STATUS.NOT_EVALUABLE, reason);

  if (!getAIProvider()) {
    return emptyEvaluation(
      EVALUATION_STATUS.FAILED,
      "AI evaluation is not configured on the server (missing GEMINI_API_KEY or ANTHROPIC_API_KEY). Your transcript was saved.",
    );
  }

  const model = getAIModelName();
  try {
    const result = await askAI({
      system: EVALUATION_SYSTEM_PROMPT,
      content: buildAnswerContent({
        role,
        question: question.text,
        topic: question.topic,
        category: question.category,
        difficulty: question.difficulty,
        transcript,
        isPartial: answer.isPartial,
      }),
      schema: AnswerEvaluationSchema,
    });

    // The AI may say it can't judge this answer (e.g. a garbled transcript).
    if (!result.evaluable) {
      return {
        ...emptyEvaluation(
          EVALUATION_STATUS.NOT_EVALUABLE,
          result.notEvaluableReason || "The evaluator could not assess this answer reliably.",
          model,
        ),
        feedback: result.feedback || null,
      };
    }

    const scores = cleanScores(result.scores);
    if (!scores) {
      return emptyEvaluation(EVALUATION_STATUS.FAILED, "The evaluator returned incomplete scores, so no score is shown.", model);
    }

    return {
      status: EVALUATION_STATUS.SCORED,
      scores,
      overallScore: weightedScore(scores),
      feedback: result.feedback,
      strengths: result.strengths.slice(0, 4),
      improvements: result.improvements.slice(0, 4),
      idealAnswerPoints: result.idealAnswerPoints.slice(0, 6),
      reason: answer.isPartial ? "Answer was saved before it was finished; scored on what was captured." : null,
      model,
      evaluatedAt: new Date(),
    };
  } catch (err) {
    console.error("[evaluation] could not evaluate an answer:", err.message);
    // Show our own error messages; hide anything else.
    const message = err.message.startsWith("The AI")
      ? err.message
      : "The AI evaluator could not be reached after several attempts. You can retry evaluation.";
    return emptyEvaluation(EVALUATION_STATUS.FAILED, message, model);
  }
}

// Builds the overall report from all the answer evaluations.
async function buildReport(entries, role) {
  const results = entries.map((e) => e.evaluation);
  const totals = summarizeResults(results);

  let summary = null;
  let strengths = totals.fallbackStrengths;
  let improvements = totals.fallbackImprovements;

  // Ask the AI for a written summary (only if at least one answer was scored).
  if (getAIProvider() && totals.scoredCount > 0) {
    try {
      const result = await askAI({
        system: SUMMARY_SYSTEM_PROMPT,
        content: buildSummaryContent({
          role,
          items: entries.map((e) => ({
            question: e.question.text,
            topic: e.question.topic,
            overallScore: e.evaluation.overallScore,
            feedback: e.evaluation.feedback || e.evaluation.reason,
            strengths: e.evaluation.strengths,
            improvements: e.evaluation.improvements,
          })),
        }),
        schema: SummarySchema,
      });
      summary = result.summary;
      strengths = result.strengths.slice(0, 4);
      improvements = result.improvements.slice(0, 4);
    } catch (err) {
      console.error("[evaluation] summary failed, using a simple one instead:", err.message);
    }
  }

  if (!summary) {
    summary =
      totals.scoredCount === 0
        ? "None of your answers could be scored reliably, so no overall score is given. See each question for the reason."
        : `Scored ${totals.scoredCount} of ${entries.length} answers. See per-question feedback for details.`;
  }

  return {
    overallScore: totals.overallScore,
    summary,
    strengths,
    improvements,
    criteriaAverages: totals.criteriaAverages,
    scoredCount: totals.scoredCount,
    notEvaluableCount: totals.notEvaluableCount,
    failedCount: totals.failedCount,
    model: getAIModelName(),
    generatedAt: new Date(),
  };
}

// Scores every answer, then saves the report.
async function evaluateInterview(id) {
  const interview = await Assessment.findById(id);
  try {
    const entries = getQuestionList(interview);
    const role = interview.assessment.role;
    const todo = entries.filter((e) => !e.evaluation || e.evaluation.status === EVALUATION_STATUS.FAILED);

    // Evaluate a few answers at a time (all at once could hit the AI's rate limit).
    for (let i = 0; i < todo.length; i += ANSWERS_AT_ONCE) {
      const batch = todo.slice(i, i + ANSWERS_AT_ONCE);
      await Promise.all(
        batch.map(async (entry) => {
          entry.evaluation = await evaluateAnswer(entry, role);
        }),
      );
    }

    interview.report = await buildReport(entries, role);

    // If nothing could be scored, mark the whole thing as failed.
    const nothingScored = interview.report.failedCount > 0 && interview.report.scoredCount === 0;
    interview.assessment.status = nothingScored ? STATUS.EVALUATION_FAILED : STATUS.EVALUATED;
    interview.assessment.evaluationError = nothingScored
      ? entries.find((e) => e.evaluation.status === EVALUATION_STATUS.FAILED).evaluation.reason
      : null;
  } catch (err) {
    console.error("[evaluation] failed:", err);
    interview.assessment.status = STATUS.EVALUATION_FAILED;
    interview.assessment.evaluationError = "Evaluation could not be completed. Your answers are saved — please retry.";
  }
  interview.timeline.evaluatedAt = new Date();
  await interview.save();
}

// Starts scoring an ended interview in the background.
export async function startEvaluation(clientId, id, { retry = false } = {}) {
  const interview = await findInterview(clientId, id);

  const canStart = [STATUS.COMPLETED, STATUS.EVALUATION_FAILED];
  if (retry) canStart.push(STATUS.EVALUATED);

  if (canStart.includes(interview.assessment.status)) {
    interview.assessment.status = STATUS.EVALUATING;
    interview.assessment.evaluationError = null;
    await interview.save();

    // Not awaited on purpose: it keeps running after we've answered the request.
    evaluateInterview(interview._id).catch((err) => console.error("[evaluation] crashed:", err));
  }
  return toReportJson(interview);
}

// The report for one interview of this browser (scores, feedback, summary).
export async function getReport(clientId, id) {
  return toReportJson(await findInterview(clientId, id));
}

// On startup, reset interviews stuck in "evaluating" so they can run again.
export async function resetUnfinishedEvaluations() {
  await Assessment.updateMany(
    { "assessment.status": STATUS.EVALUATING },
    { $set: { "assessment.status": STATUS.COMPLETED } },
  );
}
