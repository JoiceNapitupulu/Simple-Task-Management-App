"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export default function CustomSelect({
  id,
  value,
  options = [],
  onChange,
  placeholder = "Pilih...",
  disabled = false,
  buttonClassName = "",
  align = "left",
  minMenuWidth = 176,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const selected = options.find((opt) => String(opt.value) === String(value));

  function updatePosition() {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 44 + 16, 260);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const width = Math.max(rect.width, minMenuWidth);

    const style = {
      width,
      left:
        align === "right"
          ? Math.max(8, rect.right - width)
          : Math.min(rect.left, window.innerWidth - width - 8),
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

  return (
    <>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`inline-flex cursor-pointer items-center justify-between gap-2 transition focus:outline-none focus:ring-2 focus:ring-violet-400/35 disabled:cursor-wait disabled:opacity-60 ${buttonClassName}`}
      >
        <span className="truncate">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-violet-500" : "opacity-60"
          }`}
        />
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            className="fixed z-[60] max-h-64 overflow-y-auto rounded-2xl border border-zinc-200/80 bg-white/95 p-1.5 shadow-[0_14px_38px_rgba(99,102,241,0.18)] backdrop-blur-xl"
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? "bg-violet-100/90 font-semibold text-violet-950"
                      : "font-medium text-zinc-700 hover:bg-violet-100/80 hover:text-violet-950"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {opt.dotClass && (
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass}`}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
