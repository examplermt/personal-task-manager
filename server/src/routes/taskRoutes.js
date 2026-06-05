import { Router } from "express";
import Joi from "joi";
import {
  analytics,
  createTask,
  deleteTask,
  exportTasks,
  listTasks,
  reorderTasks,
  suggestPriority,
  updateTask
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const reminderSchema = Joi.object({
  enabled: Joi.boolean().default(false),
  minutesBefore: Joi.number().min(0).default(30),
  email: Joi.boolean().default(false),
  browser: Joi.boolean().default(true)
}).default();

const taskCreateSchema = Joi.object({
  title: Joi.string().max(120).required(),
  description: Joi.string().allow("").max(2000).default(""),
  dueAt: Joi.date().required(),
  priority: Joi.string().valid("low", "medium", "high", "urgent").default("medium"),
  category: Joi.string().allow("").default("General"),
  tags: Joi.array().items(Joi.string()).default([]),
  reminder: reminderSchema,
  recurring: Joi.string().valid("none", "daily", "weekly", "monthly").default("none"),
  status: Joi.string().valid("todo", "in-progress", "completed").default("todo"),
  order: Joi.number()
});

const taskUpdateSchema = Joi.object({
  title: Joi.string().max(120),
  description: Joi.string().allow("").max(2000),
  dueAt: Joi.date(),
  priority: Joi.string().valid("low", "medium", "high", "urgent"),
  category: Joi.string().allow(""),
  tags: Joi.array().items(Joi.string()),
  reminder: reminderSchema.fork(["enabled", "minutesBefore", "email", "browser"], (schema) => schema.optional()).optional(),
  recurring: Joi.string().valid("none", "daily", "weekly", "monthly"),
  status: Joi.string().valid("todo", "in-progress", "completed"),
  order: Joi.number()
}).min(1);

router.use(protect);
router.get("/", listTasks);
router.get("/analytics", analytics);
router.get("/export", exportTasks);
router.post("/suggest-priority", suggestPriority);
router.post("/", validate(taskCreateSchema), createTask);
router.patch("/reorder", validate(Joi.object({ orderedIds: Joi.array().items(Joi.string()).required() })), reorderTasks);
router.patch("/:id", validate(taskUpdateSchema), updateTask);
router.delete("/:id", deleteTask);

export default router;
