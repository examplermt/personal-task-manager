import cron from "node-cron";
import dayjs from "dayjs";
import Task from "../models/Task.js";
import { sendReminderEmail } from "./emailService.js";

function nextRecurringDate(date, recurring) {
  const d = dayjs(date);
  if (recurring === "daily") return d.add(1, "day").toDate();
  if (recurring === "weekly") return d.add(1, "week").toDate();
  if (recurring === "monthly") return d.add(1, "month").toDate();
  return null;
}

export function startReminderScheduler(io) {
  cron.schedule("* * * * *", async () => {
    const now = new Date();
    const tasks = await Task.find({
      status: { $ne: "completed" },
      "reminder.enabled": true,
      dueAt: { $gte: now }
    }).populate("user");

    await Promise.all(tasks.map(async (task) => {
      const remindAt = dayjs(task.dueAt).subtract(task.reminder.minutesBefore || 0, "minute");
      const alreadySent = task.reminder.lastSentAt && dayjs(task.reminder.lastSentAt).isAfter(remindAt);
      if (dayjs(now).isBefore(remindAt) || alreadySent) return;

      if (task.reminder.browser) {
        io.to(`user:${task.user._id}`).emit("reminder:due", {
          id: task._id,
          title: task.title,
          dueAt: task.dueAt,
          priority: task.priority
        });
      }
      if (task.reminder.email && task.user.notificationEmail) await sendReminderEmail(task.user, task);

      task.reminder.lastSentAt = now;
      await task.save();
    }));

    const overdueRecurring = await Task.find({
      status: { $ne: "completed" },
      recurring: { $ne: "none" },
      dueAt: { $lt: now }
    });

    await Promise.all(overdueRecurring.map(async (task) => {
      const nextDate = nextRecurringDate(task.dueAt, task.recurring);
      if (!nextDate) return;
      task.dueAt = nextDate;
      task.reminder.lastSentAt = undefined;
      await task.save();
    }));
  });
}
