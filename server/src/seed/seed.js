import "dotenv/config";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

await connectDB();

await User.deleteMany({ email: "demo@example.com" });
const user = await User.create({
  name: "Demo User",
  email: "demo@example.com",
  password: "Password123!",
  notificationEmail: false
});

await Task.deleteMany({ user: user._id });
await Task.insertMany([
  {
    user: user._id,
    title: "Plan weekly priorities",
    description: "Review deadlines and choose the top three outcomes.",
    dueAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
    priority: "high",
    category: "Planning",
    tags: ["weekly", "focus"],
    reminder: { enabled: true, minutesBefore: 30, browser: true },
    recurring: "weekly",
    status: "todo",
    order: 0
  },
  {
    user: user._id,
    title: "Submit invoice",
    description: "Export timesheet and send invoice.",
    dueAt: new Date(Date.now() + 26 * 60 * 60 * 1000),
    priority: "urgent",
    category: "Finance",
    tags: ["admin"],
    reminder: { enabled: true, minutesBefore: 60, browser: true },
    status: "in-progress",
    order: 1
  },
  {
    user: user._id,
    title: "Read design notes",
    description: "Skim notes before tomorrow's review.",
    dueAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    priority: "medium",
    category: "Learning",
    tags: ["reading"],
    status: "completed",
    order: 2
  }
]);

console.log("Seeded demo@example.com / Password123!");
process.exit(0);
