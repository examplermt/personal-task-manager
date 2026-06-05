import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ dark, setDark }) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "demo@example.com", password: "Password123!", notificationEmail: false });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      mode === "login" ? await login(form) : await signup(form);
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 dark:bg-gray-900 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-normal">Personal Task Manager</h1>
            <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-300">Plan work, receive reminders, and keep priorities visible across devices.</p>
          </div>
          <button className="rounded-lg border border-slate-300 p-3 dark:border-gray-700" onClick={() => setDark(!dark)} title="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <section className="grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-lg bg-white p-6 shadow-soft dark:bg-gray-800">
            <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 dark:bg-gray-900">
              {["login", "signup"].map((item) => (
                <button
                  key={item}
                  className={`rounded-md px-4 py-2 text-sm font-semibold capitalize ${mode === item ? "bg-white shadow-sm dark:bg-gray-700" : "text-slate-500"}`}
                  onClick={() => setMode(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <form className="space-y-4" onSubmit={submit}>
              {mode === "signup" && (
                <label className="block text-sm font-medium">
                  Name
                  <input className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </label>
              )}
              <label className="block text-sm font-medium">
                Email
                <input type="email" className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </label>
              <label className="block text-sm font-medium">
                Password
                <input type="password" className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
              </label>
              {mode === "signup" && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.notificationEmail} onChange={(e) => setForm({ ...form, notificationEmail: e.target.checked })} />
                  Enable email reminders
                </label>
              )}
              <button disabled={busy} className="w-full rounded-lg bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-teal-400 dark:text-gray-950">
                {busy ? "Working..." : mode === "login" ? "Log in" : "Create account"}
              </button>
            </form>
          </div>
          <div className="rounded-lg bg-slate-950 p-6 text-white shadow-soft dark:bg-teal-500 dark:text-gray-950">
            <h2 className="text-xl font-semibold">Built for local focus</h2>
            <div className="mt-6 grid gap-4">
              {["JWT auth and protected APIs", "Recurring browser and email reminders", "Drag-and-drop task ordering", "Analytics, chart, calendar, and export"].map((text) => (
                <div key={text} className="rounded-lg bg-white/10 p-4 text-sm dark:bg-gray-950/10">{text}</div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
