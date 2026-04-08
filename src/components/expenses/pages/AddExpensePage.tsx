import { Link } from "react-router-dom";
import { AddExpenseForm } from "@/src/components/expenses/AddExpenseForm";
import { SECTION_HELPER_CLASS } from "@/src/components/expenses/dashboard-ui";

const linkClass =
  "font-medium text-emerald-700 underline-offset-2 transition-colors hover:underline dark:text-emerald-400";

export function AddExpensePage() {
  return (
    <main className="flex flex-col gap-8 sm:gap-10" aria-label="Add expense">
      <header className="border-b border-emerald-200/60 pb-8 dark:border-emerald-900/40">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          💰 INR
        </p>
        <h1 className="mt-2 bg-gradient-to-r from-emerald-700 via-teal-600 to-violet-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-violet-400">
          Add expense
        </h1>
        <p className={`mt-3 max-w-2xl text-sm leading-relaxed ${SECTION_HELPER_CLASS}`}>
          📅 Amount, date, category, and description — same validation as before. After saving,
          you will see a short confirmation below the form.
        </p>
        <p className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
          <Link to="/expenses" className={linkClass}>
            📋 View all expenses
          </Link>
          <Link to="/" className={linkClass}>
            🏠 Dashboard
          </Link>
        </p>
      </header>

      <AddExpenseForm />

      <p className={`text-sm ${SECTION_HELPER_CLASS}`}>
        Tip: after you save, open{" "}
        <Link to="/expenses" className={linkClass}>
          Expenses
        </Link>{" "}
        to confirm the new row, or return{" "}
        <Link to="/" className={linkClass}>
          home
        </Link>{" "}
        for the recent list.
      </p>
    </main>
  );
}
