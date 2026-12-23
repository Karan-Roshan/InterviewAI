// Grid of the 8 standard topics; click a card to select or unselect it.
import { Atom, Braces, Check, Database, Layers, MessageCircle, Network, Server, Users } from "lucide-react";
import { TOPICS } from "../../lib/constants.js";

// Icon shown on each topic card.
const TOPIC_ICONS = {
  react: Atom,
  javascript: Braces,
  nodejs: Server,
  dsa: Network,
  "system-design": Layers,
  sql: Database,
  behavioral: Users,
  hr: MessageCircle,
};

// A grid of topic cards to pick from.
export function TopicPicker({ topics, onToggle }) {
  return (
    <div className="mt-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOPICS.map((t) => {
          const checked = topics.includes(t.id);
          const Icon = TOPIC_ICONS[t.id];
          return (
            <label
              key={t.id}
              className={`group relative flex min-h-[60px] cursor-pointer items-center gap-2.5 rounded-2xl p-3 transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-500 ${
                checked
                  ? "bg-gradient-to-br from-indigo-50 to-violet-50 ring-2 ring-indigo-500 shadow-lg shadow-indigo-500/10"
                  : "bg-white ring-1 ring-slate-200 hover:-translate-y-0.5 hover:ring-slate-300 hover:shadow-md"
              }`}
            >
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => onToggle(t.id)} />
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${
                  checked ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-slate-900">{t.label}</span>
              {checked && (
                <span
                  className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-white shadow-md ring-2 ring-white"
                  aria-hidden
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
