import { useEffect, useRef, useState } from "react";

// Reads text aloud using the browser's voice.

const supported = "speechSynthesis" in window;

// Picks "Google UK English Female", or a similar voice.
function pickVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  return (
    voices.find((v) => v.name === "Google UK English Female") ||
    voices.find((v) => v.lang === "en-GB" && /female|sonia|libby|serena|kate|martha/i.test(v.name)) ||
    voices.find((v) => v.lang === "en-GB") ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

// Hook that reads text aloud and tells you when it's speaking.
export function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);
  const voiceRef = useRef(null);

  // Pick a good English voice once the browser's voices have loaded.
  useEffect(() => {
    if (!supported) return;
    // Chrome loads voices a bit later, so pick again when they arrive.
    const loadVoice = () => (voiceRef.current = pickVoice());
    loadVoice();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoice);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoice);
      window.speechSynthesis.cancel(); // stop talking when the page closes
    };
  }, []);

  // Read text aloud (stops anything already being read).
  function speak(text) {
    if (!supported) return;
    window.speechSynthesis.cancel(); // stop anything still being read
    setError(null);

    const utterance = new SpeechSynthesisUtterance(text);
    if (voiceRef.current) utterance.voice = voiceRef.current;
    utterance.lang = voiceRef.current?.lang || "en-GB";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      setSpeaking(false);
      // "interrupted" / "canceled" just mean we stopped it on purpose.
      if (event.error !== "interrupted" && event.error !== "canceled") {
        setError("The voice couldn't play this question. Read it on screen, or press Repeat.");
      }
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  // Stop reading aloud.
  function cancel() {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return { supported, speaking, error, speak, cancel };
}
