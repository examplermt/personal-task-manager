import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    minutesBefore: { type: Number, default: 30, min: 0 },
    email: { type: Boolean, default: false },
    browser: { type: Boolean, default: true },
    lastSentAt: Date
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 2000 },
    dueAt: { type: Date, required: true, index: true },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium", index: true },
    category: { type: String, default: "General", trim: true },
    tags: [{ type: String, trim: true }],
    reminder: { type: reminderSchema, default: () => ({}) },
    recurring: { type: String, enum: ["none", "daily", "weekly", "monthly"], default: "none" },
    status: { type: String, enum: ["todo", "in-progress", "completed"], default: "todo", index: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

taskSchema.virtual("isOverdue").get(function isOverdue() {
  return this.status !== "completed" && this.dueAt < new Date();
});

taskSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Task", taskSchema);
