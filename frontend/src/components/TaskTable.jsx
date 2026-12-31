"use client";

import { Calendar, ClipboardList, Pencil, Plus, Search, Trash2, X } from "lucide-react";

const STATUS_OPTIONS = ["Todo", "In Progress", "Done"];

const STATUS_STYLES = {
  Todo: "bg-zinc-100 text-zinc-700 border-zinc-200",
  "In Progress": "bg-amber-100/90 text-amber-800 border-amber-200",
  Done: "bg-emerald-100/90 text-emerald-700 border-emerald-200",
};

const DOT_COLORS = [
  "bg-amber-400",
  "bg-rose-400",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-orange-400",
  "bg-sky-500",
];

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
  search = "",
  onSearchChange,
  statusFilter = "All",
  onClearStatus,
  selectedAssignee = null,
  onClearAssignee,
  onAddClick,
  progressPct = 0,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  return (
    <section
      id="tasks-overview"
      className="glass-card scroll-mt-24 overflow-hidden rounded-3xl"
    >
      {/* Overview header matching reference */}
      <div className="flex flex-col gap-3 border-b border-zinc-200/70 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg font-bold tracking-tight text-zinc-900">
            Tasks overview
          </h2>
          <span className="rounded-full bg-zinc-900/5 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
            {tasks.length} task{tasks.length === 1 ? "" : "s"}
          </span>
          <span className="rounded-full bg-zinc-900/5 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
            {progressPct}% complete
          </span>
          {statusFilter && statusFilter !== "All" && (
            <button
              type="button"
              onClick={onClearStatus}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white transition hover:bg-zinc-700"
            >
              <span>Status: {statusFilter}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedAssignee && (
            <button
              type="button"
              onClick={onClearAssignee}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white transition hover:bg-zinc-700"
            >
              <span>{selectedAssignee.name}</span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onSearchChange && (
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari task..."
                className="w-full rounded-full border border-zinc-200/90 bg-white/90 py-1.5 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>
          )}

          {onAddClick && (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <p className="text-sm text-zinc-500">Memuat daftar task...</p>
        </div>
      ) : !tasks.length ? (
        <div className="p-12 text-center">
          <ClipboardList className="mx-auto mb-3 h-10 w-10 text-zinc-300" />
          <h3 className="text-sm font-semibold text-zinc-900">
            Belum ada task yang sesuai
          </h3>
          <p className="mt-1 text-sm text-zinc-500">
            Klik tombol <span className="font-semibold text-zinc-800">+ Add Task</span> untuk menambahkan task baru.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200/60 text-xs font-medium text-zinc-400">
                <th className="px-6 py-3.5">Task</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Deadline</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/50 text-sm">
              {tasks.map((task) => {
                const overdue = isOverdue(task.deadline, task.status);
                const badgeClass =
                  STATUS_STYLES[task.status] || STATUS_STYLES.Todo;
                const dotColor =
                  DOT_COLORS[((task.assignee_id || 0) - 1 + DOT_COLORS.length) % DOT_COLORS.length];

                return (
                  <tr
                    key={task.id}
                    className="transition hover:bg-white/60"
                  >
                    <td className="max-w-xs px-6 py-4 align-top">
                      <p className="font-semibold text-zinc-900">{task.title}</p>
                      {task.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500">
                          {task.description}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4 align-middle whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`} />
                        <span className="font-medium text-zinc-700">
                          {task.assignee?.name || "-"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-middle whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar
                          className={`h-3.5 w-3.5 ${
                            overdue ? "text-rose-500" : "text-zinc-400"
                          }`}
                        />
                        <span
                          className={
                            overdue
                              ? "font-semibold text-rose-600"
                              : "text-zinc-600"
                          }
                        >
                          {formatDeadline(task.deadline)}
                        </span>
                        {overdue && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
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
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-zinc-900/15 disabled:cursor-wait disabled:opacity-60 ${badgeClass}`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-white text-zinc-900"
                          >
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-6 py-4 text-right align-middle whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(task)}
                          title="Edit Task"
                          className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-900/5 hover:text-zinc-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(task)}
                          title="Hapus Task"
                          className="rounded-full p-2 text-zinc-500 transition hover:bg-rose-50 hover:text-rose-600"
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
      )}
    </section>
  );
}
