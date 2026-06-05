import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { Download, LogOut, Moon, Plus, Search, Sun } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTasks } from "../context/TaskContext.jsx";
import { ensureNotificationPermission, showBrowserReminder } from "../utils/notifications.js";
import AnalyticsCards from "../components/AnalyticsCards.jsx";
import CalendarView from "../components/CalendarView.jsx";
import ProductivityChart from "../components/ProductivityChart.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

export default function Dashboard({ dark, setDark }) {
  const { user, logout } = useAuth();
  const { refresh, loading } = useTasks();
  const [query, setQuery] = useState({ search: "", status: "", priority: "", sort: "order" });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    refresh(query);
  }, [query.status, query.priority, query.sort]);

  useEffect(() => {
    const id = setTimeout(() => refresh(query), 300);
    return () => clearTimeout(id);
  }, [query.search]);

  useEffect(() => {
    ensureNotificationPermission();
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", { withCredentials: true });
    socket.emit("join:user", user.id || user._id);
    socket.on("reminder:due", (task) => {
      toast(`Reminder: ${task.title}`);
      showBrowserReminder(task);
    });
    socket.on("task:created", () => refresh(query));
    socket.on("task:updated", () => refresh(query));
    socket.on("task:deleted", () => refresh(query));
    return () => socket.disconnect();
  }, [user]);

  const filterBar = useMemo(() => (
    <div className="grid gap-3 md:grid-cols-[1fr_150px_150px_140px]">
      <label className="relative">
        <Search className="absolute left-3 top-3 text-slate-400" size={18} />
        <input className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-800" placeholder="Search tasks" value={query.search} onChange={(e) => setQuery({ ...query, search: e.target.value })} />
      </label>
      <select className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800" value={query.status} onChange={(e) => setQuery({ ...query, status: e.target.value })}>
        <option value="">All status</option>
        <option value="todo">To do</option>
        <option value="in-progress">In progress</option>
        <option value="completed">Completed</option>
      </select>
      <select className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800" value={query.priority} onChange={(e) => setQuery({ ...query, priority: e.target.value })}>
        <option value="">All priority</option>
        <option value="urgent">Urgent</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800" value={query.sort} onChange={(e) => setQuery({ ...query, sort: e.target.value })}>
        <option value="order">Manual</option>
        <option value="dueAt">Due date</option>
        <option value="created">Newest</option>
        <option value="priority">Priority</option>
      </select>
    </div>
  ), [query]);

  async function exportTasks() {
    const { data } = await api.get("/tasks/export");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 dark:bg-gray-900 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.name || user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-slate-300 p-2 dark:border-gray-700" onClick={() => setDark(!dark)} title="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="rounded-lg border border-slate-300 p-2 dark:border-gray-700" onClick={exportTasks} title="Export tasks"><Download size={18} /></button>
            <button className="rounded-lg border border-slate-300 p-2 dark:border-gray-700" onClick={logout} title="Log out"><LogOut size={18} /></button>
            <button className="flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white dark:bg-teal-400 dark:text-gray-950" onClick={() => { setEditing(null); setShowForm(true); }}>
              <Plus size={18} /> Task
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 xl:grid-cols-[1fr_360px]">
        <section className="space-y-5">
          <AnalyticsCards />
          {filterBar}
          {loading && <div className="rounded-lg bg-white p-3 text-sm text-slate-500 dark:bg-gray-800">Refreshing...</div>}
          <TaskList onEdit={(task) => { setEditing(task); setShowForm(true); }} />
        </section>
        <aside className="space-y-5">
          <ProductivityChart />
          <CalendarView />
        </aside>
      </div>

      {showForm && <TaskForm task={editing} onClose={() => { setShowForm(false); setEditing(null); }} />}
    </main>
  );
}
