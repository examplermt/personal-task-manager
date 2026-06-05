import { useEffect, useState } from "react";
import AuthPage from "./pages/AuthPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function App() {
  const { user, loading } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-700 dark:bg-gray-900 dark:text-slate-100">Loading...</div>;
  return user ? <Dashboard dark={dark} setDark={setDark} /> : <AuthPage dark={dark} setDark={setDark} />;
}
