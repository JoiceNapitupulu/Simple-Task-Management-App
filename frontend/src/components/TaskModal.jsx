"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import CustomSelect from "@/components/CustomSelect";

const STATUS_OPTIONS = [
  { value: "Todo", label: "Todo", dotClass: "bg-zinc-400" },
  { value: "In Progress", label: "In Progress", dotClass: "bg-amber-400" },
  { value: "Done", label: "Done", dotClass: "bg-emerald-500" },
];

const ASSIGNEE_DOTS = [
  "bg-sky-400",
  "bg-amber-400",
  "bg-blue-500",
  "bg-indigo-800",
];

const INITIAL_FORM = {
  title: "",
  description: "",
  status: "Todo",
  deadline: "",
  assignee_id: "",
};

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function TaskModal({
  isOpen,
  task,
  users,
  defaultAssigneeId = null,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(task);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        status: task.status || "Todo",
        deadline: task.deadline || getTodayString(),
        assignee_id: task.assignee_id ? String(task.assignee_id) : "",
      });
    } else {
      const initialAssignee =
        defaultAssigneeId || (users[0]?.id ? users[0].id : "");
      setFormData({
        ...INITIAL_FORM,
        deadline: getTodayString(),
        assignee_id: initialAssignee ? String(initialAssignee) : "",
      });
    }
  }, [isOpen, task, users, defaultAssigneeId]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Judul task wajib diisi.");
      return;
    }
    if (!formData.deadline) {
      setError("Deadline wajib diisi.");
      return;
    }
    if (!formData.assignee_id) {
      setError("Silakan pilih assignee.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        title: formData.title.trim(),
        description: formData.description.trim(),
        status: formData.status,
        deadline: formData.deadline,
        assignee_id: Number(formData.assignee_id),
      });
      onClose();
    } catch (err) {
      setError(err.message || "Gagal menyimpan task.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/35 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-white bg-white/95 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
          <h2 className="text-lg font-bold tracking-tight text-zinc-900">
            {isEditMode ? "Edit Task" : "Tambah Task Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-semibold text-zinc-700"
            >
              Judul <span className="text-rose-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="Contoh: Integrasi API Payment"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-semibold text-zinc-700"
            >
              Deskripsi
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Detail singkat mengenai task ini..."
              className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-semibold text-zinc-700"
              >
                Status
              </label>
              <CustomSelect
                id="status"
                value={formData.status}
                options={STATUS_OPTIONS}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, status: val }))
                }
                buttonClassName="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-900 hover:border-zinc-300"
              />
            </div>

            <div>
              <label
                htmlFor="deadline"
                className="mb-1.5 block text-sm font-semibold text-zinc-700"
              >
                Deadline <span className="text-rose-500">*</span>
              </label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                required
                value={formData.deadline}
                onChange={handleChange}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="assignee_id"
              className="mb-1.5 block text-sm font-semibold text-zinc-700"
            >
              Assignee <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              id="assignee_id"
              value={formData.assignee_id}
              placeholder="Pilih penanggung jawab"
              options={users.map((user, idx) => ({
                value: String(user.id),
                label: user.name,
                dotClass: ASSIGNEE_DOTS[idx % ASSIGNEE_DOTS.length],
              }))}
              onChange={(val) =>
                setFormData((prev) => ({ ...prev, assignee_id: val }))
              }
              buttonClassName="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-900 hover:border-zinc-300"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Menyimpan..."
                : isEditMode
                ? "Simpan Perubahan"
                : "Tambah Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
