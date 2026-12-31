"use client";

import { Calendar, ClipboardList, Pencil, Trash2 } from "lucide-react";

const STATUS_OPTIONS = ["Todo", "In Progress", "Done"];

const STATUS_STYLES = {
  Todo: "bg-slate-100 text-slate-700 border-slate-200",
  "In Progress": "bg-amber-100 text-amber-800 border-amber-200",
  Done: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDeadline(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === "Done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(`${dateStr}T00:00:00`);
  return deadline < today;
}

export default function TaskTable({
  tasks,
  loading,
  updatingId,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
        <p className="text-sm text-slate-500">Memuat daftar task...</p>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
        <ClipboardList className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <h3 className="text-sm font-semibold text-slate-900">
          Belum ada task yang sesuai
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Klik tombol <span className="font-medium">+ Add Task</span> untuk menambahkan task baru.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3.5">Task</th>
              <th className="px-4 py-3.5">Assignee</th>
              <th className="px-4 py-3.5">Deadline</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const overdue = isOverdue(task.deadline, task.status);
              const badgeClass =
                STATUS_STYLES[task.status] || STATUS_STYLES.Todo;

              return (
                <tr
                  key={task.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="max-w-xs px-5 py-4 align-top">
                    <p className="font-semibold text-slate-900">{task.title}</p>
                    {task.description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                        {task.description}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4 align-middle">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-semibold text-sky-700">
                        {getInitials(task.assignee?.name)}
                      </span>
                      <span className="text-slate-700">
                        {task.assignee?.name || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-middle whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Calendar
                        className={`h-3.5 w-3.5 ${
                          overdue ? "text-red-500" : "text-slate-400"
                        }`}
                      />
                      <span
                        className={
                          overdue
                            ? "font-medium text-red-600"
                            : "text-slate-600"
                        }
                      >
                        {formatDeadline(task.deadline)}
                      </span>
                      {overdue && (
                        <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-600">
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-middle">
                    <select
                      aria-label={`Ubah status ${task.title}`}
                      value={task.status}
                      disabled={updatingId === task.id}
                      onChange={(e) => onStatusChange(task.id, e.target.value)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-600/30 disabled:cursor-wait disabled:opacity-60 ${badgeClass}`}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-white text-slate-900"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-5 py-4 text-right align-middle whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        title="Edit Task"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-sky-50 hover:text-sky-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        title="Hapus Task"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
