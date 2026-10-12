import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RootLayout } from "./RootLayout";
import { AddExpensePage } from "@/src/components/expenses/pages/AddExpensePage";
import { BudgetPage } from "@/src/components/expenses/pages/BudgetPage";
import { DashboardHome } from "@/src/components/expenses/pages/DashboardHome";
import { ExpenseListPage } from "@/src/components/expenses/pages/ExpenseListPage";
import { ReceiptsPage } from "@/src/components/receipts/pages/ReceiptsPage";

export function App() {
  return (
    <BrowserRouter basename="/Montly-Budget-tracking">
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/add" element={<AddExpensePage />} />
          <Route path="/expenses" element={<ExpenseListPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/receipts" element={<ReceiptsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
