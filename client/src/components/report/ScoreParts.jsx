import { useId } from "react";
import { CircleCheck, TrendingUp } from "lucide-react";
import { scoreColors } from "./scoreHelpers.js";

// Small parts used by the report page.

// A bar that shows a score out of 10.
export function ScoreBar({ label, value, dark = false }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className={dark ? "text-white/70" : "text-slate-600"}>{label}</span>
        <span className={`font-bold ${dark ? "text-white" : "text-slate-900"}`}>
          {value}
          <span className={dark ? "text-white/40" : "text-slate-400"}>/10</span>
        </span>
      </div>
      <div
        className={`mt-1.5 h-2 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-slate-100"}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuenow={value}
        aria-label={label}
      >
        <div className={`h-full rounded-full bg-gradient-to-r ${scoreColors(value).bar}`} style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  );
}

// The round score circle (0–100).
export function ScoreRing({ score }) {
  const gradientId = useId();

  if (score === null) {
    return (
      <div className="grid h-[168px] w-[168px] shrink-0 place-items-center rounded-full ring-[14px] ring-white/10">
        <span className="px-6 text-center text-sm font-medium text-white/60">No score available</span>
      </div>
    );
  }

  const size = 168;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.round(score);

  return (
    <div className="relative grid shrink-0 place-items-center" role="img" aria-label={`Overall score ${percent} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth={stroke} />
        {/* Only `percent` of this circle is drawn. */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-5xl font-extrabold tracking-tight">{percent}</p>
        <p className="text-xs font-medium uppercase tracking-wider text-white/50">out of 100</p>
      </div>
    </div>
  );
}

// A list with an icon in front of each item.
export function BulletList({ items, kind }) {
  const good = kind === "good";
  const Icon = good ? CircleCheck : TrendingUp;
  return (
    <ul className="space-y-2.5">
      {items.map((text, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${good ? "text-emerald-500" : "text-amber-500"}`} aria-hidden />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
