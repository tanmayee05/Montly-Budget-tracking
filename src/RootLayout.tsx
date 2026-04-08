import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AppNav } from "@/src/components/layout/AppNav";

const DOC_TITLE = "Expense dashboard — INR category budgets";

export function RootLayout() {
  useEffect(() => {
    document.title = DOC_TITLE;
  }, []);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-gradient-to-b from-emerald-50/70 via-slate-50 to-violet-50/40 dark:from-zinc-950 dark:via-zinc-900 dark:to-emerald-950/30">
      <AppNav />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </div>
    </div>
  );
}
