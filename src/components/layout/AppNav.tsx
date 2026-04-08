import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/expenses", label: "Expenses", end: false },
  { to: "/add", label: "Add", end: false },
  { to: "/budget", label: "Budget", end: false },
  { to: "/receipts", label: "Receipts", end: false },
] as const;

export function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-200/50 bg-white/75 shadow-sm shadow-emerald-900/5 backdrop-blur-md dark:border-emerald-900/30 dark:bg-zinc-950/80 dark:shadow-emerald-950/20">
      <nav
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-4 py-3 sm:gap-4"
        aria-label="Main"
      >
        <span className="mr-auto flex items-center gap-1.5 text-sm font-bold text-zinc-900 dark:text-zinc-50">
          <span aria-hidden>💰</span>
          <span>INR tracker</span>
        </span>
        <ul className="flex flex-wrap gap-1.5 sm:gap-2">
          {LINKS.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex rounded-full px-3.5 py-2 text-sm font-semibold motion-safe:transition-all motion-safe:duration-200 motion-reduce:transition-none ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-900/25 dark:from-emerald-500 dark:to-teal-500 dark:text-emerald-950"
                      : "text-zinc-700 hover:bg-white/90 hover:shadow-sm dark:text-zinc-300 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
