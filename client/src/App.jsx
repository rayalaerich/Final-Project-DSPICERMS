
import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import { ToastProvider } from "./components/Toast.jsx";
import TransactionsPage from "./pages/TransactionsPage.jsx";
import TransactionDetailPage from "./pages/TransactionDetailPage.jsx";
import AddTransactionPage from "./pages/AddTransactionPage.jsx";
import EditTransactionPage from "./pages/EditTransactionPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ToastProvider>
      <Header />
      <main id="main" className="wrap" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<TransactionsPage />} />
          <Route path="/transactions/new" element={<AddTransactionPage />} />
          <Route path="/transactions/:id" element={<TransactionDetailPage />} />
          <Route path="/transactions/:id/edit" element={<EditTransactionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </ToastProvider>
  );
}
