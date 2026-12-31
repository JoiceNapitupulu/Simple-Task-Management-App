"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, Sparkles } from "lucide-react";
import TeamMascot from "@/components/TeamMascot";
import { getToken, login, setAuth } from "@/lib/api";

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-zinc-900" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="4.2" y1="7.5" x2="19.8" y2="16.5" />
      <line x1="19.8" y1="7.5" x2="4.2" y2="16.5" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) {
      router.replace("/");
    }
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(email, password);
      setAuth(result.access_token, result.user);
      router.replace("/");
    } catch (err) {
      setError(err.message || "Gagal login. Periksa email dan password Anda.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount() {
    setEmail("admin@taskflow.app");
    setPassword("password123");
    setError("");
  }

  return (
    <main className="aura-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-5 text-center">
          <div className="inline-flex items-center gap-2">
            <BrandMark />
            <span className="text-2xl font-extrabold tracking-tight text-zinc-900">
              taskflow
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            Simple Task Management App
          </p>
        </div>

        {/* Cute peeking mascots */}
        <div className="-mb-4 flex items-end justify-center gap-2">
          <TeamMascot index={0} size={80} />
          <TeamMascot index={2} size={96} isSelected />
          <TeamMascot index={3} size={80} />
        </div>

        <div className="glass-card rounded-3xl p-7 sm:p-8">
          <h2 className="mb-1 text-xl font-bold tracking-tight text-zinc-900">
            Masuk ke akun Anda
          </h2>
          <p className="mb-6 text-sm text-zinc-500">
            Kelola task tim dengan tenang, rapi, dan menyenangkan.
          </p>

          {error && (
            <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-zinc-700"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@taskflow.app"
                className="w-full rounded-2xl border border-zinc-200/90 bg-white/90 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-zinc-700"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-zinc-200/90 bg-white/90 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Memproses..." : "Login"}
            </button>
          </form>

          <div className="mt-6 rounded-2xl border border-violet-200/60 bg-white/75 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-600">
                  <Sparkles className="h-3.5 w-3.5" />
                  Akun Demo
                </p>
                <p className="mt-1.5 text-xs text-zinc-700">
                  Email: <span className="font-mono font-medium">admin@taskflow.app</span>
                </p>
                <p className="text-xs text-zinc-700">
                  Password: <span className="font-mono font-medium">password123</span>
                </p>
              </div>
              <button
                type="button"
                onClick={fillDemoAccount}
                className="shrink-0 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 shadow-xs transition hover:bg-zinc-900 hover:text-white"
              >
                Gunakan
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
