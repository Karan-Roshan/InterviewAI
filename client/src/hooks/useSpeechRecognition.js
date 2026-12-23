import { useEffect, useRef, useState } from "react";

// Turns speech into text using the browser (Chrome, Edge, Safari).

const ERROR_MESSAGES = {
  permission: "Microphone access is blocked. Allow the microphone from the address bar, then try again.",
  "no-device": "No working microphone was found. Connect one (and check it isn't muted), then try again.",
  busy: "The microphone is being used by another tab or app. Close it and try again.",
  network: "The speech service couldn't be reached. Check your internet connection and try again.",
  unsupported: "Voice answers aren't supported in this browser. Use Chrome, Edge or Safari, or type your answer.",
  service: "Speech recognition stopped unexpectedly. Tap the mic to continue.",
};

// Builds an error object with a friendly message for the given problem.
function speechError(kind) {
  return { kind, message: ERROR_MESSAGES[kind] };
}

// Chrome calls it webkitSpeechRecognition.
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

// Asks for mic permission; returns an error or null.
export async function checkMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia) return speechError("unsupported");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop()); // we only wanted the permission
    return null;
  } catch (err) {
    if (err.name === "NotAllowedError" || err.name === "SecurityError") return speechError("permission");
    if (err.name === "NotFoundError") return speechError("no-device");
    if (err.name === "NotReadableError") return speechError("busy");
    return speechError("service");
  }
}

// Listens to the mic and calls onFinal with each finished sentence.
export function useSpeechRecognition({ onFinal }) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const keepListening = useRef(false); // true while the user wants the mic on
  const onFinalRef = useRef(onFinal);
  // Always call the newest onFinal callback.
  useEffect(() => {
    onFinalRef.current = onFinal; // always call the newest onFinal
  }, [onFinal]);

  // Stop the mic if the page is closed while listening.
  useEffect(() => () => recognitionRef.current?.abort(), []);

  // Stop listening and show what went wrong.
  function fail(kind) {
    keepListening.current = false;
    setError(speechError(kind));
    setListening(false);
    setInterim("");
  }

  // Sets up the browser's speech recognizer and its event handlers.
  function createRecognition() {
    const recognition = new SpeechRecognition();
    recognition.continuous = true; // keep listening across pauses
    recognition.interimResults = true; // show words while the user is still speaking
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          if (text.trim()) onFinalRef.current(text.trim());
        } else {
          interimText += text;
        }
      }
      setInterim(interimText);
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return; // harmless
      if (event.error === "not-allowed" || event.error === "service-not-allowed") fail("permission");
      else if (event.error === "audio-capture") fail("no-device");
      else if (event.error === "network") fail("network");
      else fail("service");
    };

    // Chrome stops after a pause, so start again if the user didn't stop.
    recognition.onend = () => {
      setInterim("");
      if (keepListening.current) {
        try {
          recognition.start();
          return;
        } catch {
          fail("service");
        }
      }
      setListening(false);
    };

    return recognition;
  }

  // Start listening (shows an error if the browser has no voice input).
  function start() {
    if (!SpeechRecognition) {
      setError(speechError("unsupported"));
      return;
    }
    if (!recognitionRef.current) recognitionRef.current = createRecognition();
    setError(null);
    keepListening.current = true;
    try {
      recognitionRef.current.start();
    } catch {
      // start() throws if it is already running; that's fine.
    }
    setListening(true);
  }

  // Stops the mic.
  function stop() {
    keepListening.current = false;
    recognitionRef.current?.stop();
    setListening(false);
  }

  return { supported: Boolean(SpeechRecognition), listening, interim, error, start, stop };
}
