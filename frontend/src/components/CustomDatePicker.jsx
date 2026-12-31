"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayStr() {
  const d = new Date();
  return toDateStr(d.getFullYear(), d.getMonth(), d.getDate());
}

function getTomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateStr(d.getFullYear(), d.getMonth(), d.getDate());
}

function parseDateStr(str) {
  if (str && /^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split("-").map(Number);
    return { year: y, month: m - 1, day: d };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

function formatDisplay(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return "";
  const date = new Date(`${str}T00:00:00`);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CustomDatePicker({
  id,
  value,
  onChange,
  placeholder = "Pilih tanggal...",
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState(() => {
    const p = parseDateStr(value);
    return { year: p.year, month: p.month };
  });
  const [menuStyle, setMenuStyle] = useState({});
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const todayStr = getTodayStr();

  function updatePosition() {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = 280;
    const estimatedHeight = 336;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    const style = {
      width,
      left: Math.max(
        8,
        Math.min(rect.right - width, window.innerWidth - width - 8)
      ),
    };
    if (openUp) {
      style.bottom = window.innerHeight - rect.top + 6;
    } else {
      style.top = rect.bottom + 6;
    }
    setMenuStyle(style);
  }

  function handleToggle() {
    if (disabled) return;
    if (!isOpen) {
      const p = parseDateStr(value);
      setView({ year: p.year, month: p.month });
      updatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setIsOpen(false);
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") setIsOpen(false);
    }

    function handleClose() {
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleClose, true);
    window.addEventListener("resize", handleClose);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleClose, true);
      window.removeEventListener("resize", handleClose);
    };
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const daysInPrev = new Date(view.year, view.month, 0).getDate();

    const prevMonth = view.month === 0 ? 11 : view.month - 1;
    const prevYear = view.month === 0 ? view.year - 1 : view.year;
    const nextMonth = view.month === 11 ? 0 : view.month + 1;
    const nextYear = view.month === 11 ? view.year + 1 : view.year;

    const cells = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrev - i;
      cells.push({
        label: d,
        dateStr: toDateStr(prevYear, prevMonth, d),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        label: d,
        dateStr: toDateStr(view.year, view.month, d),
        inMonth: true,
      });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        label: d,
        dateStr: toDateStr(nextYear, nextMonth, d),
        inMonth: false,
      });
    }
    return cells;
  }, [view]);

  function changeMonth(delta) {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function selectDate(dateStr) {
    onChange(dateStr);
    setIsOpen(false);
  }

  return (
    <>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-900 transition hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-violet-400/35 disabled:cursor-wait disabled:opacity-60"
      >
        <span className={value ? "text-zinc-900" : "text-zinc-400"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <Calendar
          className={`h-4 w-4 shrink-0 transition ${
            isOpen ? "text-violet-500" : "text-zinc-400"
          }`}
        />
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="dialog"
            style={menuStyle}
            className="fixed z-[60] rounded-2xl border border-zinc-200/80 bg-white/95 p-3.5 shadow-[0_14px_38px_rgba(99,102,241,0.18)] backdrop-blur-xl"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
              <span className="pl-1 text-sm font-bold text-zinc-900">
                {MONTH_NAMES[view.month]} {view.year}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Bulan sebelumnya"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition hover:bg-violet-100/80 hover:text-violet-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Bulan berikutnya"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition hover:bg-violet-100/80 hover:text-violet-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekdays */}
            <div className="mb-1 grid grid-cols-7 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="py-1 text-[11px] font-semibold text-zinc-400"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {calendarDays.map((cell) => {
                const isSelected = cell.dateStr === value;
                const isToday = cell.dateStr === todayStr;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => selectDate(cell.dateStr)}
                    className={`mx-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xs transition ${
                      isSelected
                        ? "bg-zinc-900 font-semibold text-white shadow-sm"
                        : isToday
                        ? "font-semibold text-violet-700 ring-1 ring-violet-400 hover:bg-violet-100/80"
                        : cell.inMonth
                        ? "font-medium text-zinc-700 hover:bg-violet-100/80 hover:text-violet-950"
                        : "font-normal text-zinc-300 hover:bg-zinc-100 hover:text-zinc-600"
                    }`}
                  >
                    {cell.label}
                  </button>
                );
              })}
            </div>

            {/* Quick picks */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
              <button
                type="button"
                onClick={() => selectDate(todayStr)}
                className="flex-1 cursor-pointer rounded-full bg-violet-50 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => selectDate(getTomorrowStr())}
                className="flex-1 cursor-pointer rounded-full bg-zinc-100 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-200"
              >
                Besok
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
