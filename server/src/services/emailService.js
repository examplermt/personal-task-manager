import nodemailer from "nodemailer";

export function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

export async function sendReminderEmail(user, task) {
  const transporter = getTransporter();
  if (!transporter) return;
  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Task Manager <noreply@example.com>",
    to: user.email,
    subject: `Reminder: ${task.title}`,
    text: `${task.title} is due at ${task.dueAt.toLocaleString()}.\n\n${task.description || ""}`
  });
}
