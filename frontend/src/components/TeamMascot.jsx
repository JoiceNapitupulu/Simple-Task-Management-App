"use client";

export const MASCOT_DOT_COLORS = [
  "bg-amber-400",
  "bg-rose-400",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-orange-400",
  "bg-sky-500",
];

function MascotFace({ x = 60, y = 62, smileY = 69, dark = "#27272A" }) {
  return (
    <g>
      <circle cx={x - 9} cy={y} r="2.7" fill={dark} />
      <circle cx={x + 9} cy={y} r="2.7" fill={dark} />
      <path
        d={`M ${x - 4.5} ${smileY - 1} Q ${x} ${smileY + 4} ${x + 4.5} ${smileY - 1}`}
        fill="none"
        stroke={dark}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  );
}

function MascotFeet({ color, y = 104 }) {
  return (
    <g>
      <ellipse cx="48" cy={y} rx="8" ry="6" fill={color} />
      <ellipse cx="72" cy={y} rx="8" ry="6" fill={color} />
    </g>
  );
}

export default function TeamMascot({ index = 0, size = 104, isSelected = false }) {
  const variant = ((index % 6) + 6) % 6;

  return (
    <div
      className={`transition-all duration-300 ease-out ${
        isSelected ? "scale-110 -translate-y-1.5 drop-shadow-md" : "group-hover:scale-105"
      }`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id={`m-star-${variant}-${size}`} cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="65%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EAB308" />
          </radialGradient>
          <radialGradient id={`m-flower-${variant}-${size}`} cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FECDD3" />
            <stop offset="65%" stopColor="#F4A0AC" />
            <stop offset="100%" stopColor="#E07B8C" />
          </radialGradient>
          <radialGradient id={`m-cloud-${variant}-${size}`} cx="40%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="60%" stopColor="#B8A9CE" />
            <stop offset="100%" stopColor="#8F82AA" />
          </radialGradient>
          <radialGradient id={`m-pear-${variant}-${size}`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#C8E1D3" />
            <stop offset="62%" stopColor="#90B49F" />
            <stop offset="100%" stopColor="#6B8E7A" />
          </radialGradient>
          <radialGradient id={`m-tri-${variant}-${size}`} cx="40%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FED7AA" />
            <stop offset="58%" stopColor="#F58D3D" />
            <stop offset="100%" stopColor="#D9681A" />
          </radialGradient>
          <radialGradient id={`m-cube-${variant}-${size}`} cx="36%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#BFDBFE" />
            <stop offset="60%" stopColor="#7DA5D4" />
            <stop offset="100%" stopColor="#5880B0" />
          </radialGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse cx="60" cy="112" rx="28" ry="6" fill="rgba(15,23,42,0.08)" />

        {variant === 0 && (
          <g>
            <MascotFeet color="#D4A017" y={102} />
            <path
              d="M60 14 C69 14 73 34 79 38 C85 42 104 38 106 47 C108 56 91 65 89 72 C87 79 98 95 90 100 C82 105 68 92 60 92 C52 92 38 105 30 100 C22 95 33 79 31 72 C29 65 12 56 14 47 C16 38 35 42 41 38 C47 34 51 14 60 14 Z"
              fill={`url(#m-star-${variant}-${size})`}
            />
            <circle cx="49" cy="60" r="8.5" fill="rgba(255,255,255,0.22)" stroke="#3F3F46" strokeWidth="2.4" />
            <circle cx="71" cy="60" r="8.5" fill="rgba(255,255,255,0.22)" stroke="#3F3F46" strokeWidth="2.4" />
            <line x1="57.5" y1="60" x2="62.5" y2="60" stroke="#3F3F46" strokeWidth="2.4" />
            <MascotFace x={60} y={60} smileY={70} />
          </g>
        )}

        {variant === 1 && (
          <g>
            <MascotFeet color="#C96A7A" y={101} />
            <circle cx="60" cy="40" r="22" fill={`url(#m-flower-${variant}-${size})`} />
            <circle cx="36" cy="57" r="21" fill={`url(#m-flower-${variant}-${size})`} />
            <circle cx="84" cy="57" r="21" fill={`url(#m-flower-${variant}-${size})`} />
            <circle cx="45" cy="80" r="21" fill={`url(#m-flower-${variant}-${size})`} />
            <circle cx="75" cy="80" r="21" fill={`url(#m-flower-${variant}-${size})`} />
            <circle cx="60" cy="63" r="24" fill={`url(#m-flower-${variant}-${size})`} />
            <ellipse cx="44" cy="69" rx="5" ry="3" fill="rgba(244,63,94,0.24)" />
            <ellipse cx="76" cy="69" rx="5" ry="3" fill="rgba(244,63,94,0.24)" />
            <MascotFace x={60} y={62} smileY={69} />
          </g>
        )}

        {variant === 2 && (
          <g>
            <MascotFeet color="#7C6E96" y={103} />
            {/* Headphone band */}
            <path
              d="M24 66 C24 31 96 31 96 66"
              fill="none"
              stroke="#EDE6D3"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="60" cy="46" r="22" fill={`url(#m-cloud-${variant}-${size})`} />
            <circle cx="38" cy="64" r="21" fill={`url(#m-cloud-${variant}-${size})`} />
            <circle cx="82" cy="64" r="21" fill={`url(#m-cloud-${variant}-${size})`} />
            <rect x="28" y="64" width="64" height="33" rx="16" fill={`url(#m-cloud-${variant}-${size})`} />
            {/* Ear cups */}
            <rect x="14" y="54" width="16" height="28" rx="8" fill="#F5EFE0" stroke="#DDD2BA" strokeWidth="1.5" />
            <rect x="90" y="54" width="16" height="28" rx="8" fill="#F5EFE0" stroke="#DDD2BA" strokeWidth="1.5" />
            <MascotFace x={60} y={68} smileY={75} />
          </g>
        )}

        {variant === 3 && (
          <g>
            <MascotFeet color="#5E7F6B" y={103} />
            {/* Sprout leaves */}
            <path d="M59 24 C50 6 38 11 46 25 Z" fill="#84AD94" />
            <path d="M61 24 C70 6 82 11 74 25 Z" fill="#84AD94" />
            <path
              d="M60 22 C76 22 92 52 94 74 C95 94 79 101 60 101 C41 101 25 94 26 74 C28 52 44 22 60 22 Z"
              fill={`url(#m-pear-${variant}-${size})`}
            />
            {/* Tiny mug */}
            <rect x="52" y="76" width="16" height="14" rx="4" fill="#F5F2EB" stroke="#D6CFC2" strokeWidth="1.5" />
            <path d="M68 80 C73 80 73 87 68 87" fill="none" stroke="#D6CFC2" strokeWidth="2" />
            <MascotFace x={60} y={56} smileY={63} />
          </g>
        )}

        {variant === 4 && (
          <g>
            <MascotFeet color="#C85A17" y={102} />
            <path
              d="M60 26 C72 26 98 68 96 86 C94 98 76 100 60 100 C44 100 26 98 24 86 C22 68 48 26 60 26 Z"
              fill={`url(#m-tri-${variant}-${size})`}
            />
            {/* Cute cap */}
            <path d="M40 34 C46 18 70 18 78 34 Z" fill="#E6D5BD" />
            <path d="M36 33 L76 30 L74 37 L38 39 Z" fill="#D5BFA2" />
            <MascotFace x={60} y={64} smileY={72} />
          </g>
        )}

        {variant === 5 && (
          <g>
            <MascotFeet color="#4C72A0" y={103} />
            <rect x="24" y="28" width="72" height="72" rx="22" fill={`url(#m-cube-${variant}-${size})`} />
            {/* Tiny notebook */}
            <rect x="46" y="72" width="28" height="22" rx="4" fill="#1E3A5F" />
            <line x1="60" y1="73" x2="60" y2="93" stroke="#93C5FD" strokeWidth="1.2" />
            <MascotFace x={60} y={53} smileY={60} />
          </g>
        )}
      </svg>
    </div>
  );
}
