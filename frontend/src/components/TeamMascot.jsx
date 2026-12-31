"use client";

export const MASCOT_DOT_COLORS = [
  "bg-sky-400",
  "bg-amber-400",
  "bg-blue-500",
  "bg-indigo-800",
];

const MASCOT_IMAGES = [
  "/mascots/jackfrost-0.png?v=2",
  "/mascots/jackfrost-1.png?v=2",
  "/mascots/jackfrost-2.png?v=2",
  "/mascots/jackfrost-3.png?v=2",
];

export default function TeamMascot({ index = 0, size = 104, isSelected = false }) {
  const variant = ((index % MASCOT_IMAGES.length) + MASCOT_IMAGES.length) % MASCOT_IMAGES.length;

  return (
    <div
      className={`transition-all duration-300 ease-out ${
        isSelected
          ? "scale-110 -translate-y-1.5"
          : "group-hover:scale-105 group-hover:-translate-y-0.5"
      }`}
      style={{ width: size, height: size }}
    >
      <img
        src={MASCOT_IMAGES[variant]}
        alt="Jack Frost mascot"
        width={size}
        height={size}
        draggable={false}
        className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.14)]"
      />
    </div>
  );
}
