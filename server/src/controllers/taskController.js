import dayjs from "dayjs";
import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const sortMap = {
  dueAt: { dueAt: 1 },
  priority: { priority: -1, dueAt: 1 },
  created: { createdAt: -1 },
  order: { order: 1, dueAt: 1 }
};

export const listTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, category, tag, sort = "order" } = req.query;
  const query = { user: req.user._id };
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (tag) query.tags = tag;
  if (search) {
    const pattern = new RegExp(search, "i");
    query.$or = [{ title: pattern }, { description: pattern }, { category: pattern }, { tags: pattern }];
  }

  const tasks = await Task.find(query).sort(sortMap[sort] || sortMap.order);
  res.json(tasks);
});

export const createTask = asyncHandler(async (req, res) => {
  const count = await Task.countDocuments({ user: req.user._id });
  const task = await Task.create({ ...req.body, user: req.user._id, order: count });
  req.app.get("io")?.to(`user:${req.user._id}`).emit("task:created", task);
  res.status(201).json(task);
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, {
    new: true,
    runValidators: true
  });
  if (!task) return res.status(404).json({ message: "Task not found" });
  req.app.get("io")?.to(`user:${req.user._id}`).emit("task:updated", task);
  res.json(task);
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  req.app.get("io")?.to(`user:${req.user._id}`).emit("task:deleted", task._id);
  res.json({ id: task._id });
});

export const reorderTasks = asyncHandler(async (req, res) => {
  await Promise.all(req.body.orderedIds.map((id, index) => Task.updateOne({ _id: id, user: req.user._id }, { order: index })));
  res.json({ ok: true });
});

export const analytics = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id });
  const now = new Date();
  const completed = tasks.filter((t) => t.status === "completed");
  const overdue = tasks.filter((t) => t.status !== "completed" && t.dueAt < now);
  const next7 = Array.from({ length: 7 }).map((_, i) => {
    const day = dayjs().add(i, "day");
    return {
      day: day.format("ddd"),
      completed: tasks.filter((t) => t.status === "completed" && dayjs(t.updatedAt).isSame(day, "day")).length,
      due: tasks.filter((t) => dayjs(t.dueAt).isSame(day, "day")).length
    };
  });

  res.json({
    total: tasks.length,
    completed: completed.length,
    pending: tasks.length - completed.length,
    overdue: overdue.length,
    next7
  });
});

export const suggestPriority = (req, res) => {
  const dueAt = dayjs(req.body.dueAt);
  const text = `${req.body.title || ""} ${req.body.description || ""}`.toLowerCase();
  let priority = "medium";
  if (dueAt.diff(dayjs(), "hour") <= 24 || /urgent|asap|critical|today/.test(text)) priority = "urgent";
  else if (dueAt.diff(dayjs(), "day") <= 3 || /important|review|deadline/.test(text)) priority = "high";
  else if (dueAt.diff(dayjs(), "day") > 14) priority = "low";
  res.json({ priority, reason: "Suggested from due date proximity and task wording." });
};

export const exportTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ dueAt: 1 }).lean();
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Content-Disposition", "attachment; filename=tasks-export.json");
  res.json(tasks);
});
