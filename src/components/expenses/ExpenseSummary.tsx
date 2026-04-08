"use client";

import type { Expense } from "@/src/components/expenses/storage";
import { formatInr } from "@/src/components/expenses/format-inr";
import {
  DashboardCard,
  SECTION_HELPER_CLASS,
  SectionTitle,
  StatTile,
} from "@/src/components/expenses/dashboard-ui";

type Props = {
  expenses: Expense[];
};

export function ExpenseSummary({ expenses }: Props) {
  const count = expenses.length;
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const formatted = formatInr(total);

  return (
    <DashboardCard aria-labelledby="summary-heading">
      <SectionTitle id="summary-heading">Totals</SectionTitle>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <StatTile label="Expenses" value={count} />
        <StatTile label="Sum (INR)" value={formatted} />
      </div>
      <p className={`mt-4 ${SECTION_HELPER_CLASS}`}>
        Totals include all stored expenses, not only the recent list below.
      </p>
    </DashboardCard>
  );
}
