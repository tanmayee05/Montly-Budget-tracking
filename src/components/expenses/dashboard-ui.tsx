import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
  CATEGORY_HUE_BADGE_CLASS,
  getCategoryDisplay,
} from "@/src/components/expenses/theme/category-display";

const CARD_HOVER_ELEVATE =
  "lg:motion-safe:transition-shadow lg:motion-safe:duration-200 lg:motion-safe:hover:shadow-xl lg:motion-reduce:transition-none";

const DASHBOARD_CARD_BASE =
  "rounded-3xl border border-emerald-100/80 bg-gradient-to-br from-white via-white to-emerald-50/25 shadow-lg shadow-emerald-900/5 backdrop-blur-sm dark:border-emerald-900/35 dark:from-zinc-950 dark:via-zinc-900 dark:to-emerald-950/20 dark:shadow-emerald-950/20";

/** Shared dashboard card surface with desktop hover elevation. */
export const DASHBOARD_CARD_CLASS = `${DASHBOARD_CARD_BASE} ${CARD_HOVER_ELEVATE}`;

export const DASHBOARD_CARD_DASHED_CLASS =
  "rounded-3xl border-2 border-dashed border-violet-300/90 bg-gradient-to-br from-violet-50/90 via-white to-emerald-50/40 dark:border-violet-600/70 dark:from-violet-950/30 dark:via-zinc-900/80 dark:to-emerald-950/25";

export const SECTION_HELPER_CLASS =
  "text-xs leading-relaxed text-zinc-500 dark:text-zinc-400";

const CARD_VARIANT_EXTRA: Record<
  "default" | "tint-emerald" | "tint-violet",
  string
> = {
  default: "",
  "tint-emerald":
    "border-emerald-200/90 from-emerald-50/50 via-white to-teal-50/30 dark:border-emerald-800/60 dark:from-emerald-950/35 dark:via-zinc-900 dark:to-teal-950/20",
  "tint-violet":
    "border-violet-200/90 from-violet-50/40 via-white to-fuchsia-50/25 dark:border-violet-800/50 dark:from-violet-950/30 dark:via-zinc-900 dark:to-fuchsia-950/20",
};

type DashboardCardProps = ComponentPropsWithoutRef<"section"> & {
  children: ReactNode;
  /** Default padded content; set false for split header/body layouts. */
  padded?: boolean;
  /** Solid cards get subtle hover elevation on large screens. */
  elevateOnHover?: boolean;
  /** Optional gradient tint on top of base card. */
  variant?: keyof typeof CARD_VARIANT_EXTRA;
};

export function DashboardCard({
  children,
  className = "",
  padded = true,
  elevateOnHover = true,
  variant = "default",
  ...rest
}: DashboardCardProps) {
  const base = elevateOnHover ? DASHBOARD_CARD_CLASS : DASHBOARD_CARD_BASE;
  const extra = CARD_VARIANT_EXTRA[variant];
  return (
    <section
      {...rest}
      className={`${base} ${extra} ${padded ? "p-6" : ""} ${className}`.trim()}
    >
      {children}
    </section>
  );
}

type SectionTitleProps = {
  id?: string;
  children: ReactNode;
  className?: string;
};

export function SectionTitle({ id, children, className = "" }: SectionTitleProps) {
  return (
    <h2
      id={id}
      className={`text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 ${className}`.trim()}
    >
      {children}
    </h2>
  );
}

/** Subsection label inside a card (e.g. “By category”). */
export function SectionSubtitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`text-sm font-semibold tracking-tight text-zinc-700 dark:text-zinc-300 ${className}`.trim()}
    >
      {children}
    </h3>
  );
}

const STAT_TILE_VARIANT_SHELL: Record<
  "default" | "spent" | "budget" | "remaining" | "danger",
  string
> = {
  default:
    "border-zinc-200/60 bg-white/80 dark:border-zinc-700/80 dark:bg-zinc-900/50",
  spent:
    "border-rose-200/90 bg-gradient-to-br from-rose-50 to-white dark:border-rose-800/70 dark:from-rose-950/45 dark:to-zinc-900/90",
  budget:
    "border-amber-200/90 bg-gradient-to-br from-amber-50 to-white dark:border-amber-800/70 dark:from-amber-950/40 dark:to-zinc-900/90",
  remaining:
    "border-teal-200/90 bg-gradient-to-br from-teal-50 to-white dark:border-teal-800/70 dark:from-teal-950/40 dark:to-zinc-900/90",
  danger:
    "border-amber-300/90 bg-gradient-to-br from-amber-100 to-amber-50 dark:border-amber-700 dark:from-amber-950/50 dark:to-zinc-900/90",
};

const STAT_VARIANT_EMOJI: Record<
  Exclude<keyof typeof STAT_TILE_VARIANT_SHELL, "default">,
  string
> = {
  spent: "💸",
  budget: "💰",
  remaining: "✅",
  danger: "⚠️",
};

export type StatTileVariant = keyof typeof STAT_TILE_VARIANT_SHELL;

/** KPI metric tile — tabular hero value + label (optional emoji prefix from variant). */
export function StatTile({
  label,
  value,
  valueClassName = "",
  variant = "default",
}: {
  label: string;
  value: ReactNode;
  /** Applied to the value line (e.g. red when remaining is negative). */
  valueClassName?: string;
  variant?: StatTileVariant;
}) {
  const shell = STAT_TILE_VARIANT_SHELL[variant];
  const emoji =
    variant !== "default" ? STAT_VARIANT_EMOJI[variant] : null;
  const labelText = emoji ? `${emoji} ${label}` : label;
  return (
    <div
      className={`rounded-xl border px-4 py-3 shadow-sm ${shell} motion-safe:transition-shadow motion-safe:duration-200 motion-reduce:transition-none`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
        {labelText}
      </p>
      <p
        className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50 ${valueClassName}`.trim()}
      >
        {value}
      </p>
    </div>
  );
}

/** Pill label for category names. Use `fromCategory` for emoji + hue from theme helper. */
export function CategoryBadge({
  children,
  size = "md",
  tone = "neutral",
  fromCategory,
}: {
  children?: ReactNode;
  size?: "sm" | "md";
  tone?: "neutral" | "emphasis";
  /** When set, applies stable emoji + color from `getCategoryDisplay`. */
  fromCategory?: string;
}) {
  const sizeClass =
    size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs";

  if (fromCategory?.trim()) {
    const d = getCategoryDisplay(fromCategory);
    const text = children ?? fromCategory;
    const hueClass = CATEGORY_HUE_BADGE_CLASS[d.hue];
    return (
      <span
        className={`inline-flex max-w-full items-center gap-0.5 truncate rounded-full border font-medium ${sizeClass} ${hueClass}`}
      >
        <span aria-hidden>{d.emoji}</span>
        <span className="min-w-0 truncate">{text}</span>
      </span>
    );
  }

  const toneClass =
    tone === "emphasis"
      ? "border border-emerald-200/90 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100"
      : "border border-transparent bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200";
  return (
    <span
      className={`inline-flex max-w-full items-center truncate rounded-full font-medium ${sizeClass} ${toneClass}`}
    >
      {children}
    </span>
  );
}

/** Progress toward plan: 0–100% fill; `over` tints amber for over-plan utilization. */
export function BudgetProgressBar({
  percent,
  over,
}: {
  /** 0–100 display width; values &gt; 100 still pass over=true for color */
  percent: number;
  over?: boolean;
}) {
  const w = Math.min(100, Math.max(0, percent));
  return (
    <div
      className="h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      role="presentation"
    >
      <div
        className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-200 motion-reduce:transition-none ${
          over
            ? "bg-amber-500 dark:bg-amber-600"
            : "bg-emerald-600 dark:bg-emerald-500"
        }`}
        style={{ width: `${w}%` }}
      />
    </div>
  );
}

/** Alias for “share of spend” bars using same semantics. */
export const SpendShareBar = BudgetProgressBar;

const BUTTON_MOTION =
  "motion-safe:active:scale-[0.98] motion-safe:transition-all motion-safe:duration-200 motion-reduce:transition-none motion-reduce:active:scale-100";

/** Form controls: touch-friendly height + emerald focus ring. */
export const formControlClass =
  "min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:ring-offset-zinc-950";

export const primaryButtonClass =
  `inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition-colors duration-200 hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-900/20 hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-60 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 dark:shadow-emerald-950/30 dark:focus-visible:ring-offset-zinc-950 ${BUTTON_MOTION}`;

export const secondaryButtonClass =
  `inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-violet-200/80 bg-white/90 px-4 py-2.5 text-sm font-medium text-violet-950 transition-colors duration-200 hover:border-violet-300 hover:bg-violet-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-violet-700 dark:bg-zinc-900 dark:text-violet-100 dark:hover:bg-violet-950/40 dark:focus-visible:ring-offset-zinc-950 ${BUTTON_MOTION}`;

export const destructiveButtonClass =
  `inline-flex min-h-11 items-center justify-center rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-900/20 transition-colors duration-200 hover:bg-red-700 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950 ${BUTTON_MOTION}`;
