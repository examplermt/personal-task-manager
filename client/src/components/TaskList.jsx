import { closestCenter, DndContext } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatDistanceToNowStrict, isPast } from "date-fns";
import { Check, GripVertical, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTasks } from "../context/TaskContext.jsx";

const priorityClass = {
  low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200",
  medium: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200",
  urgent: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200"
};

function TaskRow({ task, onEdit }) {
  const { saveTask, removeTask } = useTasks();
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task._id });
  const overdue = task.status !== "completed" && isPast(new Date(task.dueAt));

  return (
    <motion.div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      layout
      className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800"
    >
      <div className="flex gap-3">
        <button className="mt-1 cursor-grab text-slate-400" {...attributes} {...listeners} title="Drag"><GripVertical size={18} /></button>
        <button
          className={`mt-1 grid h-6 w-6 place-items-center rounded-full border ${task.status === "completed" ? "border-teal-500 bg-teal-500 text-white" : "border-slate-300 dark:border-gray-600"}`}
          onClick={() => saveTask({ ...task, status: task.status === "completed" ? "todo" : "completed" }, task._id)}
          title="Toggle complete"
        >
          {task.status === "completed" && <Check size={14} />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-semibold ${task.status === "completed" ? "text-slate-400 line-through" : ""}`}>{task.title}</h3>
            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${priorityClass[task.priority]}`}>{task.priority}</span>
            {overdue && <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white">overdue</span>}
          </div>
          {task.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{task.description}</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{task.category}</span>
            <span>Due {formatDistanceToNowStrict(new Date(task.dueAt), { addSuffix: true })}</span>
            <span>{task.status}</span>
            {task.recurring !== "none" && <span>{task.recurring}</span>}
            {task.tags?.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 dark:bg-gray-700">#{tag}</span>)}
          </div>
        </div>
        <div className="flex items-start gap-1">
          <button className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-gray-700" onClick={() => onEdit(task)} title="Edit"><Pencil size={16} /></button>
          <button className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" onClick={() => removeTask(task._id)} title="Delete"><Trash2 size={16} /></button>
        </div>
      </div>
    </motion.div>
  );
}

export default function TaskList({ onEdit }) {
  const { tasks, setTasks, reorder } = useTasks();

  function onDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = tasks.findIndex((task) => task._id === active.id);
    const newIndex = tasks.findIndex((task) => task._id === over.id);
    const next = arrayMove(tasks, oldIndex, newIndex);
    setTasks(next);
    reorder(next.map((task) => task._id));
  }

  if (!tasks.length) {
    return <div className="rounded-lg bg-white p-8 text-center text-slate-500 shadow-sm dark:bg-gray-800 dark:text-slate-400">No tasks match the current view.</div>;
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={tasks.map((task) => task._id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {tasks.map((task) => <TaskRow key={task._id} task={task} onEdit={onEdit} />)}
        </div>
      </SortableContext>
    </DndContext>
  );
}
