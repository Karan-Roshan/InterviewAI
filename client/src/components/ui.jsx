// Small reusable UI pieces: Button, Card, Alert, Badge, Spinner and page loader.
import { LoaderCircle, Info, TriangleAlert, CircleX, CircleCheck } from "lucide-react";

// Button colour styles.
const VARIANTS = {
  primary:
    "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 hover:brightness-110 disabled:from-indigo-300 disabled:to-violet-300 disabled:shadow-none",
  secondary:
    "bg-white text-slate-800 ring-1 ring-slate-200 shadow-sm hover:bg-slate-50 hover:ring-slate-300 disabled:text-slate-400",
  danger: "bg-white text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50 disabled:text-rose-300",
  ghost: "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 disabled:text-slate-400",
  light:
    "bg-white text-slate-900 shadow-xl shadow-black/20 hover:bg-indigo-50 disabled:bg-white/60 disabled:text-slate-500",
  dark: "bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20 disabled:text-white/40",
};

// Button sizes.
const SIZES = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2.5 text-sm rounded-xl",
  lg: "px-6 py-3.5 text-base rounded-2xl",
};

// A button with a colour style, a size and an optional loading spinner.
export function Button({ variant = "primary", size = "md", className = "", loading = false, children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

// A spinning loading icon.
export function Spinner({ className = "h-5 w-5" }) {
  return <LoaderCircle className={`animate-spin ${className}`} aria-hidden />;
}

// A white rounded box that groups related content.
export function Card({ children, className = "", as: Tag = "section" }) {
  return (
    <Tag
      className={`rounded-3xl bg-white/80 p-6 shadow-[0_1px_2px_rgb(15_23_42/0.04),0_12px_32px_-12px_rgb(15_23_42/0.12)] ring-1 ring-slate-900/5 backdrop-blur-xl sm:p-7 ${className}`}
    >
      {children}
    </Tag>
  );
}

// Colours and icon for each kind of alert.
const TONES = {
  info: { box: "bg-sky-50/80 text-sky-900 ring-sky-200", icon: Info, iconColor: "text-sky-500" },
  warning: { box: "bg-amber-50/80 text-amber-900 ring-amber-200", icon: TriangleAlert, iconColor: "text-amber-500" },
  error: { box: "bg-rose-50/80 text-rose-900 ring-rose-200", icon: CircleX, iconColor: "text-rose-500" },
  success: {
    box: "bg-emerald-50/80 text-emerald-900 ring-emerald-200",
    icon: CircleCheck,
    iconColor: "text-emerald-500",
  },
};

// A coloured message box (info, warning, error or success) with an optional action.
export function Alert({ tone = "info", title, children, action }) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-2xl px-4 py-3.5 text-sm ring-1 ${t.box}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${t.iconColor}`} aria-hidden />
          <div>
            {title && <p className="font-semibold">{title}</p>}
            {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

// A small rounded label.
export function Badge({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${className || "bg-slate-100 text-slate-700"}`}
    >
      {children}
    </span>
  );
}

// Full-page loading message shown while data loads.
export function PageLoading({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-32 text-slate-500" role="status">
      <Spinner className="h-8 w-8 text-indigo-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

// Small uppercase label used above section headings.
export function Eyebrow({ children, className = "" }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 ${className}`}>{children}</p>;
}
