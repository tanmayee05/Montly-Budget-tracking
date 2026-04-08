import type { ReactNode } from "react";
import { DashboardCard } from "@/src/components/expenses/dashboard-ui";

type Props = {
  children: ReactNode;
  title?: ReactNode;
  className?: string;
  variant?: "default" | "tint-emerald" | "tint-violet";
  /** Forward to section for a11y */
  "aria-labelledby"?: string;
};

export function Card({
  children,
  title,
  className = "",
  variant = "default",
  "aria-labelledby": ariaLabelledBy,
}: Props) {
  return (
    <DashboardCard
      variant={variant}
      className={className}
      aria-labelledby={ariaLabelledBy}
    >
      {title ? (
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {title}
        </h2>
      ) : null}
      {title ? <div className="mt-4">{children}</div> : children}
    </DashboardCard>
  );
}
