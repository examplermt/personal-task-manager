export async function ensureNotificationPermission() {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  return (await Notification.requestPermission()) === "granted";
}

export function showBrowserReminder(task) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  new Notification(`Reminder: ${task.title}`, {
    body: `Due ${new Date(task.dueAt).toLocaleString()} • ${task.priority}`,
    icon: "/icon.svg"
  });
}
