"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ListTodo,
  Mail,
  Plus,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import TeamMascot, { MASCOT_DOT_COLORS } from "@/components/TeamMascot";
import TaskTable from "@/components/TaskTable";
import TaskModal from "@/components/TaskModal";
import ConfirmModal from "@/components/ConfirmModal";
import ChatWidget from "@/components/ChatWidget";
import {
  clearAuth,
  createTask,
  deleteTask,
  getStoredUser,
  getTasks,
  getToken,
  getUsers,
  updateTask,
  updateTaskStatus,
} from "@/lib/api";

function formatShortDate(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

function formatHeroDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedAssigneeId, setSelectedAssigneeId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultAssigneeId, setDefaultAssigneeId] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const [todayLabel, setTodayLabel] = useState("");

  function showToast(message) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [usersData, tasksData] = await Promise.all([
        getUsers(),
        getTasks(),
      ]);
      setUsers(usersData);
      setTasks(tasksData);
    } catch (err) {
      setError(err.message || "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setTodayLabel(formatHeroDate());
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setUser(getStoredUser());
    loadData();
  }, [router, loadData]);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedAssigneeId) || null,
    [users, selectedAssigneeId]
  );

  // Tasks scoped to selected team member (or entire team if none selected)
  const scopedTasks = useMemo(() => {
    if (!selectedAssigneeId) return tasks;
    return tasks.filter((t) => t.assignee_id === selectedAssigneeId);
  }, [tasks, selectedAssigneeId]);

  const teamStats = useMemo(() => {
    const done = tasks.filter((t) => t.status === "Done").length;
    return {
      total: tasks.length,
      done,
      remaining: tasks.length - done,
    };
  }, [tasks]);

  const scopedStats = useMemo(() => {
    const total = scopedTasks.length;
    const todo = scopedTasks.filter((t) => t.status === "Todo").length;
    const inProgress = scopedTasks.filter((t) => t.status === "In Progress").length;
    const done = scopedTasks.filter((t) => t.status === "Done").length;
    const remaining = total - done;
    const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;
    const filledSegments = Math.round((progressPct / 100) * 8);
    return { total, todo, inProgress, done, remaining, progressPct, filledSegments };
  }, [scopedTasks]);

  const upcomingTasks = useMemo(() => {
    const base =
      statusFilter === "All"
        ? scopedTasks
        : scopedTasks.filter((t) => t.status === statusFilter);
    return [...base]
      .sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""))
      .slice(0, 4);
  }, [scopedTasks, statusFilter]);

  const remainingTasks = useMemo(() => {
    return scopedTasks.filter((t) => t.status !== "Done").slice(0, 3);
  }, [scopedTasks]);

  const filteredTasks = useMemo(() => {
    return scopedTasks.filter((task) => {
      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;
      const keyword = search.trim().toLowerCase();
      const matchesSearch =
        !keyword ||
        task.title.toLowerCase().includes(keyword) ||
        (task.description || "").toLowerCase().includes(keyword) ||
        (task.assignee?.name || "").toLowerCase().includes(keyword);
      return matchesStatus && matchesSearch;
    });
  }, [scopedTasks, statusFilter, search]);

  function handleFilterChange(tab) {
    setStatusFilter(tab);
    const section = document.getElementById("tasks-overview");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleLogout() {
    clearAuth();
    router.replace("/login");
  }

  function openCreateModal(presetAssigneeId = null) {
    setEditingTask(null);
    setDefaultAssigneeId(presetAssigneeId || selectedAssigneeId || null);
    setIsModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setDefaultAssigneeId(null);
    setIsModalOpen(true);
  }

  function toggleAssignee(userId) {
    setSelectedAssigneeId((prev) => (prev === userId ? null : userId));
  }

  async function handleSaveTask(payload) {
    if (editingTask) {
      const updated = await updateTask(editingTask.id, payload);
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast("Perubahan task disimpan");
    } else {
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
      showToast("Task baru ditambahkan");
    }
  }

  async function handleStatusChange(taskId, newStatus) {
    setUpdatingId(taskId);
    setError("");
    try {
      const updated = await updateTaskStatus(taskId, newStatus);
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast(`Status diubah ke ${newStatus}`);
    } catch (err) {
      setError(err.message || "Gagal mengubah status task.");
    } finally {
      setUpdatingId(null);
    }
  }

  function handleDeleteTask(task) {
    setDeletingTask(task);
  }

  async function confirmDeleteTask() {
    if (!deletingTask) return;
    setDeletingLoading(true);
    setError("");
    try {
      await deleteTask(deletingTask.id);
      setTasks((prev) => prev.filter((item) => item.id !== deletingTask.id));
      setDeletingTask(null);
      showToast("Task berhasil dihapus");
    } catch (err) {
      setError(err.message || "Gagal menghapus task.");
      setDeletingTask(null);
    } finally {
      setDeletingLoading(false);
    }
  }

  const selectedUserIndex = selectedUser
    ? users.findIndex((u) => u.id === selectedUser.id)
    : 0;

  return (
    <div className="aura-bg min-h-screen pb-24">
      <Navbar
        user={user}
        activeFilter={statusFilter}
        counts={{
          All: scopedStats.total,
          Todo: scopedStats.todo,
          "In Progress": scopedStats.inProgress,
          Done: scopedStats.done,
        }}
        onFilterChange={handleFilterChange}
        onAddClick={() => openCreateModal()}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        {/* Hero Header */}
        <section className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/75 px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur-md">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>{todayLabel || "Loading date..."}</span>
          </div>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
            Your tasks today
          </h1>
          <p className="mt-2.5 text-sm font-medium text-zinc-500">
            {users.length} people
            <span className="mx-2 text-zinc-300">/</span>
            {teamStats.done} of {teamStats.total} tasks complete
            <span className="mx-2 text-zinc-300">/</span>
            {teamStats.remaining} left
          </p>
        </section>

        {/* Team Mascot Row */}
        {users.length > 0 && (
          <section className="mt-7 overflow-x-auto pb-1">
            <div className="flex min-w-max items-end justify-center gap-6 px-2 sm:gap-10">
              {users.map((member, idx) => {
                const isSelected = selectedAssigneeId === member.id;
                const isCurrentUser = user?.id === member.id;
                const dotClass = MASCOT_DOT_COLORS[idx % MASCOT_DOT_COLORS.length];
                const memberTaskCount = tasks.filter(
                  (t) => t.assignee_id === member.id
                ).length;

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleAssignee(member.id)}
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <div
                      className={`mb-1 rounded-2xl border px-3.5 py-2 text-left transition-all ${
                        isSelected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-lg"
                          : "border-white/90 bg-white/80 text-zinc-900 shadow-sm backdrop-blur-md group-hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                        <span className="text-xs font-bold leading-tight">
                          {member.name}
                        </span>
                        {isCurrentUser && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-zinc-900/5 text-zinc-500"
                            }`}
                          >
                            You
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-0.5 pl-3.5 text-[11px] leading-tight ${
                          isSelected ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {memberTaskCount} task{memberTaskCount === 1 ? "" : "s"}
                      </p>
                    </div>
                    <TeamMascot index={idx} size={168} isSelected={isSelected} />
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* 3 Frosted Bento Cards */}
        <section className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Assignee / Team Focus */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-zinc-900">
                    {selectedUser ? selectedUser.name : "Team focus"}
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    {selectedUser
                      ? selectedUser.id === user?.id
                        ? "You · Selected assignee"
                        : "Selected assignee"
                      : `${users.length} active members`}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        selectedUser
                          ? MASCOT_DOT_COLORS[selectedUserIndex % MASCOT_DOT_COLORS.length]
                          : "bg-violet-500"
                      }`}
                    />
                    <span>
                      {scopedStats.done} done · {scopedStats.remaining} remaining
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openCreateModal(selectedUser?.id || null)}
                  title="Tambah task baru"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-zinc-200/60 pt-4 text-xs text-zinc-600">
                {selectedUser ? (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 text-zinc-400" />
                      <span>{selectedUser.email}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <ListTodo className="h-4 w-4 text-zinc-400" />
                      <span>
                        {scopedStats.todo} Todo · {scopedStats.inProgress} In Progress ·{" "}
                        {scopedStats.done} Done
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 text-zinc-400" />
                      <span>Klik karakter tim di atas untuk filter per assignee</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <ListTodo className="h-4 w-4 text-zinc-400" />
                      <span>
                        {scopedStats.todo} Todo · {scopedStats.inProgress} In Progress ·{" "}
                        {scopedStats.done} Done
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {selectedUser && (
              <button
                type="button"
                onClick={() => setSelectedAssigneeId(null)}
                className="mt-4 self-start rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-900 hover:text-white"
              >
                Show all team
              </button>
            )}
          </div>

          {/* Card 2: Upcoming Deadlines */}
          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight text-zinc-900">
                {statusFilter === "All"
                  ? "Upcoming deadlines"
                  : `${statusFilter} tasks`}
              </h2>
              <Calendar className="h-4 w-4 text-zinc-400" />
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                Belum ada deadline mendatang.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((t) => {
                  const isDone = t.status === "Done";
                  const isInProg = t.status === "In Progress";
                  const iconBg = isDone
                    ? "bg-emerald-100/90 text-emerald-700"
                    : isInProg
                    ? "bg-amber-100/90 text-amber-700"
                    : "bg-sky-100/90 text-sky-700";

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openEditModal(t)}
                      className="flex w-full items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-white/80"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {t.title}
                        </p>
                        <p className="truncate text-xs text-zinc-500">
                          {t.assignee?.name || "-"} · {t.status}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-zinc-400">
                        {formatShortDate(t.deadline)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Card 3: Task Progress */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight text-zinc-900">
                Task progress
              </h2>
              <BarChart2 className="h-4 w-4 text-zinc-400" />
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-4xl font-extrabold tracking-tight text-zinc-900">
                {scopedStats.progressPct}%
              </span>
              <span className="text-xs font-medium text-zinc-500">
                {scopedStats.done} of {scopedStats.total} completed
              </span>
            </div>

            {/* 8-segment rounded pill bar */}
            <div className="mt-3.5 grid grid-cols-8 gap-1.5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2.5 rounded-full transition-colors duration-300 ${
                    idx < scopedStats.filledSegments
                      ? "bg-violet-500"
                      : "bg-zinc-200/80"
                  }`}
                />
              ))}
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-xs font-bold text-zinc-800">
                Remaining ({scopedStats.remaining})
              </p>

              {remainingTasks.length === 0 ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Semua task selesai!
                </div>
              ) : (
                <div className="space-y-2">
                  {remainingTasks.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={updatingId === t.id}
                      onClick={() => handleStatusChange(t.id, "Done")}
                      className="group flex w-full items-center gap-2.5 rounded-xl py-1 text-left text-xs text-zinc-700 transition hover:text-zinc-900 disabled:opacity-50"
                      title="Klik untuk tandai selesai"
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white transition group-hover:border-violet-500 group-hover:bg-violet-500 group-hover:text-white">
                        <Check className="h-2.5 w-2.5 opacity-0 transition group-hover:opacity-100" />
                      </span>
                      <span className="truncate font-medium">{t.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Bottom Tasks Overview Table */}
        <div className="mt-6">
          <TaskTable
            tasks={filteredTasks}
            loading={loading}
            updatingId={updatingId}
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onClearStatus={() => setStatusFilter("All")}
            selectedAssignee={selectedUser}
            onClearAssignee={() => setSelectedAssigneeId(null)}
            onAddClick={() => openCreateModal()}
            progressPct={scopedStats.progressPct}
            onStatusChange={handleStatusChange}
            onEdit={openEditModal}
            onDelete={handleDeleteTask}
          />
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        users={users}
        defaultAssigneeId={defaultAssigneeId}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        title="Hapus task ini?"
        description={
          deletingTask
            ? `Task "${deletingTask.title}" akan dihapus secara permanen.`
            : ""
        }
        confirmLabel="Ya, Hapus"
        loading={deletingLoading}
        onCancel={() => setDeletingTask(null)}
        onConfirm={confirmDeleteTask}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-zinc-900/95 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <ChatWidget />
    </div>
  );
}
