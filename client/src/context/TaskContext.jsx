import { createContext, useContext, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  async function refresh(query = {}) {
    setLoading(true);
    try {
      const [taskRes, analyticsRes] = await Promise.all([api.get("/tasks", { params: query }), api.get("/tasks/analytics")]);
      setTasks(taskRes.data);
      setAnalytics(analyticsRes.data);
    } finally {
      setLoading(false);
    }
  }

  async function saveTask(payload, id) {
    const { data } = id ? await api.patch(`/tasks/${id}`, payload) : await api.post("/tasks", payload);
    setTasks((prev) => (id ? prev.map((t) => (t._id === id ? data : t)) : [data, ...prev]));
    toast.success(id ? "Task updated" : "Task created");
    refresh();
  }

  async function removeTask(id) {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    toast.success("Task deleted");
    refresh();
  }

  async function reorder(orderedIds) {
    await api.patch("/tasks/reorder", { orderedIds });
  }

  const value = useMemo(
    () => ({ tasks, setTasks, analytics, loading, refresh, saveTask, removeTask, reorder }),
    [tasks, analytics, loading]
  );
  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export const useTasks = () => useContext(TaskContext);
