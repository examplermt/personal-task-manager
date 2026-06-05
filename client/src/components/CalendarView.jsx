import { format, isSameDay, startOfToday, addDays } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useTasks } from "../context/TaskContext.jsx";

export default function CalendarView() {
  const { tasks } = useTasks();
  const days = Array.from({ length: 14 }, (_, i) => addDays(startOfToday(), i));

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800">
      <div className="mb-4 flex items-center gap-2">
        <CalendarDays size={18} className="text-teal-500" />
        <h2 className="font-semibold">Upcoming</h2>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const count = tasks.filter((task) => isSameDay(new Date(task.dueAt), day)).length;
          return (
            <div key={day.toISOString()} className="min-h-16 rounded-lg border border-slate-200 p-2 text-center dark:border-gray-700">
              <div className="text-xs text-slate-500">{format(day, "EEE")}</div>
              <div className="font-semibold">{format(day, "d")}</div>
              {count > 0 && <div className="mx-auto mt-1 h-2 w-2 rounded-full bg-teal-500" title={`${count} task(s)`} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
