// Small status badge in the interview: Ready, Speaking, Listening or Processing.
// Label and colours for each status.
const STATES = {
  ready: { label: "Ready", dot: "bg-emerald-400", className: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30" },
  speaking: {
    label: "Speaking",
    dot: "bg-indigo-300",
    className: "bg-indigo-400/15 text-indigo-100 ring-indigo-300/30",
  },
  listening: { label: "Listening", dot: "bg-rose-400", className: "bg-rose-400/15 text-rose-100 ring-rose-300/30" },
  processing: {
    label: "Processing",
    dot: "bg-amber-300",
    className: "bg-amber-300/15 text-amber-100 ring-amber-300/30",
  },
};

// Small badge: Ready, Speaking, Listening or Processing.
export function AgentStatus({ state }) {
  const s = STATES[state];
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 backdrop-blur ${s.className}`}
    >
      <span
        className={`relative inline-flex h-2 w-2 ${state !== "ready" ? "pulse-ring" : ""}`}
        style={{ color: "currentColor" }}
      >
        <span className={`relative h-2 w-2 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  );
}
