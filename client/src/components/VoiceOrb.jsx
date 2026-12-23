import { AudioLines, LoaderCircle, Sparkles } from "lucide-react";
import { MicSolid } from "./icons.jsx";

// Colours and icon of the orb for each interviewer state.
const ORB = {
  ready: { gradient: "from-indigo-400 via-violet-500 to-fuchsia-500", ring: "bg-violet-400", Icon: Sparkles },
  speaking: { gradient: "from-sky-400 via-indigo-500 to-violet-600", ring: "bg-indigo-400", Icon: AudioLines },
  listening: { gradient: "from-rose-400 via-pink-500 to-fuchsia-600", ring: "bg-rose-400", Icon: MicSolid },
  processing: { gradient: "from-amber-300 via-orange-400 to-pink-500", ring: "bg-amber-300", Icon: LoaderCircle },
};

// The animated circle that shows what the interviewer is doing.
export function VoiceOrb({ state, size = "lg" }) {
  const o = ORB[state];
  const dims = size === "lg" ? "h-28 w-28 sm:h-32 sm:w-32" : "h-16 w-16";
  const active = state === "speaking" || state === "listening";
  return (
    <div className={`relative grid shrink-0 place-items-center ${dims}`} aria-hidden>
      {active && (
        <>
          <span className={`absolute inset-0 rounded-full ${o.ring} animate-ripple`} />
          <span
            className={`absolute inset-0 rounded-full ${o.ring} animate-ripple`}
            style={{ animationDelay: "0.7s" }}
          />
          <span
            className={`absolute inset-0 rounded-full ${o.ring} animate-ripple`}
            style={{ animationDelay: "1.4s" }}
          />
        </>
      )}
      {state === "processing" && (
        <span className="absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,transparent,rgb(252_211_77),transparent_60%)] animate-spin-slow" />
      )}
      <span
        className={`relative grid h-full w-full place-items-center rounded-full bg-gradient-to-br ${o.gradient} shadow-2xl shadow-indigo-900/50 ${state === "ready" ? "animate-breathe" : ""}`}
      >
        <span className="absolute inset-1 rounded-full bg-gradient-to-b from-white/30 to-transparent" />
        {state === "listening" ? (
          <span className="relative flex h-8 items-center gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="h-full w-1.5 rounded-full bg-white animate-bar"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
        ) : (
          <o.Icon className={`relative h-9 w-9 text-white ${state === "processing" ? "animate-spin" : ""}`} />
        )}
      </span>
    </div>
  );
}
