"use client";

import { LogOut, Plus } from "lucide-react";

const TABS = ["All", "Todo", "In Progress", "Done"];

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-zinc-900"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="4.2" y1="7.5" x2="19.8" y2="16.5" />
      <line x1="19.8" y1="7.5" x2="4.2" y2="16.5" />
    </svg>
  );
}

export default function Navbar({
  user,
  activeFilter = "All",
  counts = null,
  onFilterChange,
  onAddClick,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <BrandMark />
          <span className="text-xl font-extrabold tracking-tight text-zinc-900">
            taskflow
          </span>
        </div>

        {/* Center floating pill tabs */}
        <nav
          aria-label="Filter status task"
          className="hidden items-center gap-1 rounded-full border border-white/90 bg-white/75 p-1 shadow-[0_6px_24px_rgba(15,23,42,0.05)] backdrop-blur-md md:flex"
        >
          {TABS.map((tab) => {
            const active = activeFilter === tab;
            const count = counts ? counts[tab] : null;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onFilterChange && onFilterChange(tab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <span>{tab}</span>
                {count !== null && count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-zinc-900/5 text-zinc-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {onAddClick && (
            <button
              type="button"
              onClick={onAddClick}
              title="Tambah Task"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/90 bg-white/80 text-zinc-700 shadow-sm backdrop-blur-md transition hover:bg-zinc-900 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}

          {user && (
            <div
              title={`${user.name} (${user.email})`}
              className="flex h-10 items-center gap-2 rounded-full border border-white/90 bg-white/80 py-1 pl-1 pr-3 shadow-sm backdrop-blur-md"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
                {getInitials(user.name)}
              </span>
              <span className="hidden text-sm font-semibold text-zinc-800 sm:inline">
                {user.name}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/90 bg-white/80 text-zinc-600 shadow-sm backdrop-blur-md transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile pill tabs */}
      <div className="mx-auto mt-3 flex max-w-6xl justify-center px-4 md:hidden">
        <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-white/90 bg-white/80 p-1 shadow-sm backdrop-blur-md">
          {TABS.map((tab) => {
            const active = activeFilter === tab;
            const count = counts ? counts[tab] : null;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onFilterChange && onFilterChange(tab)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <span>{tab}</span>
                {count !== null && count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-zinc-900/5 text-zinc-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
