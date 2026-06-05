import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios.js";
import { useTasks } from "../context/TaskContext.jsx";

const emptyTask = {
  title: "",
  description: "",
  dueAt: "",
  priority: "medium",
  category: "General",
  tags: "",
  reminder: { enabled: true, minutesBefore: 30, browser: true, email: false },
  recurring: "none",
  status: "todo"
};

function toInputDate(value) {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function TaskForm({ task, onClose }) {
  const { saveTask } = useTasks();
  const [form, setForm] = useState(emptyTask);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!task) return setForm({ ...emptyTask, dueAt: toInputDate(new Date(Date.now() + 60 * 60 * 1000)) });
    setForm({
      ...task,
      dueAt: toInputDate(task.dueAt),
      tags: task.tags?.join(", ") || "",
      reminder: { enabled: false, minutesBefore: 30, browser: true, email: false, ...task.reminder }
    });
  }, [task]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveTask({
        ...form,
        dueAt: new Date(form.dueAt).toISOString(),
        tags: String(form.tags).split(",").map((tag) => tag.trim()).filter(Boolean)
      }, task?._id);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save task");
    } finally {
      setBusy(false);
    }
  }

  async function suggestPriority() {
    const { data } = await api.post("/tasks/suggest-priority", form);
    setForm((prev) => ({ ...prev, priority: data.priority }));
    toast.success(data.reason);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-lg bg-white p-5 shadow-soft dark:bg-gray-800"
        onSubmit={submit}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{task ? "Edit task" : "New task"}</h2>
          <button type="button" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-gray-700" onClick={onClose} title="Close"><X size={18} /></button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2 text-sm font-medium">
            Title
            <input className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={120} />
          </label>
          <label className="md:col-span-2 text-sm font-medium">
            Description
            <textarea className="mt-1 min-h-24 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            Due date and time
            <input type="datetime-local" className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.dueAt} onChange={(e) => setForm({ ...form, dueAt: e.target.value })} required />
          </label>
          <label className="text-sm font-medium">
            Priority
            <div className="mt-1 flex gap-2">
              <select className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              <button type="button" className="rounded-lg border border-slate-300 p-2 dark:border-gray-700" onClick={suggestPriority} title="Suggest priority"><Sparkles size={18} /></button>
            </div>
          </label>
          <label className="text-sm font-medium">
            Category
            <input className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            Tags
            <input className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" placeholder="work, health" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          </label>
          <label className="text-sm font-medium">
            Status
            <select className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label className="text-sm font-medium">
            Recurring
            <select className="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.value })}>
              <option value="none">None</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </label>
          <div className="md:col-span-2 rounded-lg border border-slate-200 p-4 dark:border-gray-700">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={form.reminder.enabled} onChange={(e) => setForm({ ...form, reminder: { ...form.reminder, enabled: e.target.checked } })} />
              Reminder
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input type="number" min="0" className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-gray-700" value={form.reminder.minutesBefore} onChange={(e) => setForm({ ...form, reminder: { ...form.reminder, minutesBefore: Number(e.target.value) } })} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.reminder.browser} onChange={(e) => setForm({ ...form, reminder: { ...form.reminder, browser: e.target.checked } })} /> Browser</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.reminder.email} onChange={(e) => setForm({ ...form, reminder: { ...form.reminder, email: e.target.checked } })} /> Email</label>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 dark:border-gray-700" onClick={onClose}>Cancel</button>
          <button disabled={busy} className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white disabled:opacity-60 dark:bg-teal-400 dark:text-gray-950">{busy ? "Saving..." : "Save"}</button>
        </div>
      </motion.form>
    </div>
  );
}
