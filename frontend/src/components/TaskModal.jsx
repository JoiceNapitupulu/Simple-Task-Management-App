"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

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

export default function TaskModal({ isOpen, task, users, onClose, onSave }) {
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
      setFormData({
        ...INITIAL_FORM,
        deadline: getTodayString(),
        assignee_id: users[0]?.id ? String(users[0].id) : "",
      });
    }
  }, [isOpen, task, users]);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditMode ? "Edit Task" : "Tambah Task Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Judul <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="Contoh: Integrasi API Payment"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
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
              className="w-full resize-none rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="deadline"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Deadline <span className="text-red-500">*</span>
              </label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                required
                value={formData.deadline}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="assignee_id"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Assignee <span className="text-red-500">*</span>
            </label>
            <select
              id="assignee_id"
              name="assignee_id"
              required
              value={formData.assignee_id}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            >
              <option value="" disabled>
                Pilih penanggung jawab
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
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
