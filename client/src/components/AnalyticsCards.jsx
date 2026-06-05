import { CheckCircle2, Clock, ListTodo, TimerOff } from "lucide-react";
import { useTasks } from "../context/TaskContext.jsx";

export default function AnalyticsCards() {
  const { analytics } = useTasks();
  const cards = [
    ["Total", analytics?.total ?? 0, ListTodo],
    ["Completed", analytics?.completed ?? 0, CheckCircle2],
    ["Pending", analytics?.pending ?? 0, Clock],
    ["Overdue", analytics?.overdue ?? 0, TimerOff]
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([label, value, Icon]) => (
        <div key={label} className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
            <Icon size={18} className="text-teal-500" />
          </div>
          <div className="mt-3 text-3xl font-bold">{value}</div>
        </div>
      ))}
    </div>
  );
}
