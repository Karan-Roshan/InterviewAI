// The live interview screen: reads questions aloud, records answers and saves them.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api.js";
import { useSpeechRecognition, checkMicrophone } from "../../hooks/useSpeechRecognition.js";
import { useSpeechSynthesis } from "../../hooks/useSpeechSynthesis.js";
import { Alert, Button, PageLoading } from "../ui.jsx";
import { IntroScreen } from "./IntroScreen.jsx";
import { QuestionStage } from "./QuestionStage.jsx";
import { AnswerBox } from "./AnswerBox.jsx";
import { EndInterviewButton } from "./EndInterviewButton.jsx";

// Statuses that mean the interview is over, so we go to the report.
const ENDED_STATUSES = ["completed", "evaluating", "evaluated", "evaluation_failed"];

// Pauses for ms milliseconds (used between retries).
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The interview screen: keeps all the state and talks to the server.
export function InterviewRoom({ sessionId }) {
  const navigate = useNavigate();

  const [session, setSession] = useState(null); // the interview from the server
  const [loadError, setLoadError] = useState(null);
  const [started, setStarted] = useState(false); // false = show the intro screen
  const [answer, setAnswer] = useState(""); // what the user has said so far for this question
  const [busy, setBusy] = useState(null); // "starting" | "submitting" | "skipping" | "ending" | null
  const [error, setError] = useState(null);
  const [micError, setMicError] = useState(null);
  const [voiceOn, setVoiceOn] = useState(true);

  // Always holds the newest answer (used after waiting for the mic to stop).
  const latestAnswer = useRef("");
  // Keep a copy of the answer that async code can always read.
  useEffect(() => {
    latestAnswer.current = answer;
  }, [answer]);

  const tts = useSpeechSynthesis(); // the interviewer's voice
  const stt = useSpeechRecognition({
    // Each finished sentence is added to the end of the answer.
    onFinal: (sentence) => setAnswer((previous) => (previous ? `${previous} ${sentence}` : sentence)),
  });

  const position = session?.currentPosition ?? 0;
  const question = session?.questions[position] ?? null; // null when every question is done
  const allDone = Boolean(session) && !question;

  // 1. Load the interview when the page opens.
  async function loadSession() {
    setLoadError(null);
    try {
      const data = await api.getSession(sessionId);
      // An interview that has already ended belongs on the report page.
      if (ENDED_STATUSES.includes(data.status)) navigate(`/interview/${sessionId}/report`, { replace: true });
      else setSession(data);
    } catch (err) {
      setLoadError(err.message);
    }
  }

  // Load the interview when the page opens.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- loading data when the page opens
    loadSession();
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // 2. Read each new question aloud (once per question).
  const lastSpoken = useRef(null);
  // Read each new question aloud once.
  useEffect(() => {
    if (!started || !question || lastSpoken.current === question.position) return;
    lastSpoken.current = question.position;
    if (voiceOn) tts.speak(question.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, question?.position]);

  // ---- Actions ----

  async function begin() {
    setBusy("starting");
    setError(null);
    if (stt.supported) setMicError(await checkMicrophone());
    try {
      setSession(await api.startSession(sessionId));
      setStarted(true);
    } catch (err) {
      setError(err.message);
    }
    setBusy(null);
  }

  // Start recording the answer from the microphone.
  function startListening() {
    tts.cancel(); // don't record the interviewer's own voice
    setMicError(null);
    setError(null);
    stt.start();
  }

  // Stop recording and wait for the last words to arrive.
  async function stopListening() {
    stt.stop();
    await wait(700); // the browser sends the last sentence a moment after stop
  }

  // Read the current question aloud again.
  function repeatQuestion() {
    stt.stop();
    tts.speak(question.text);
  }

  // Turn the interviewer's voice on or off.
  function toggleVoice() {
    setVoiceOn(!voiceOn);
    tts.cancel();
  }

  // Save the answer and move to the next question.
  async function submitAnswer() {
    setBusy("submitting");
    setError(null);
    if (stt.listening) await stopListening();
    tts.cancel();
    try {
      const text = latestAnswer.current.trim();
      if (!text) {
        setError("Your answer is empty. Record an answer first, or skip this question.");
      } else {
        setSession(await api.submitAnswer(sessionId, position, { transcript: text, isPartial: false }));
        setAnswer("");
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy(null);
  }

  // Skip this question (it won't be scored).
  async function skipQuestion() {
    setBusy("skipping");
    setError(null);
    stt.stop();
    tts.cancel();
    try {
      setSession(await api.skipQuestion(sessionId, position));
      setAnswer("");
    } catch (err) {
      setError(err.message);
    }
    setBusy(null);
  }

  // End the interview early (saving any answer in progress) and go to the report.
  async function endInterview() {
    setBusy("ending");
    setError(null);
    if (stt.listening) await stopListening();
    tts.cancel();
    try {
      // Don't throw away a half-finished answer: save it as a "partial" answer first.
      const text = latestAnswer.current.trim();
      if (question && text) {
        await api.submitAnswer(sessionId, position, { transcript: text, isPartial: true });
      }
      await api.endSession(sessionId);
      navigate(`/interview/${sessionId}/report`);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  // ---- What to show ----

  // Couldn't load the interview: show the error with a retry.
  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl">
        <Alert
          tone="error"
          title="Couldn't load interview"
          action={
            <Button variant="secondary" size="sm" onClick={loadSession}>
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      </div>
    );
  }

  // Still loading.
  if (!session) return <PageLoading label="Loading interview…" />;

  // Before starting: the intro screen with the mic check.
  if (!started) {
    return (
      <IntroScreen
        session={session}
        voiceSupported={stt.supported}
        error={error}
        starting={busy === "starting"}
        onBegin={begin}
      />
    );
  }

  // The interviewer's state, shown as a badge and by the animated orb.
  const agentState = busy ? "processing" : stt.listening ? "listening" : tts.speaking ? "speaking" : "ready";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* The question card: progress, the question and the interviewer orb */}
      <QuestionStage
        session={session}
        question={question}
        allDone={allDone}
        agentState={agentState}
        voiceOn={voiceOn}
        onToggleVoice={toggleVoice}
        tts={tts}
        onRepeat={repeatQuestion}
        repeatDisabled={Boolean(busy) || stt.listening}
        error={allDone ? error : null}
        ending={busy === "ending"}
        onFinish={endInterview}
      />

      {/* Where the candidate answers */}
      {!allDone && (
        <AnswerBox
          answer={answer}
          setAnswer={setAnswer}
          stt={stt}
          speechError={stt.error || micError}
          error={error}
          busy={busy}
          onStartListening={startListening}
          onStopListening={stopListening}
          onSubmit={submitAnswer}
          onSkip={skipQuestion}
        />
      )}

      {!allDone && <EndInterviewButton busy={busy} onEnd={endInterview} />}
    </div>
  );
}
