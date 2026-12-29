"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export function PybotWorkstation({
  variant = "python",
  caption,
  className,
}: {
  variant?: "python" | "ai" | "data";
  caption?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const accent = variant === "ai" ? "#8b5cf6" : variant === "data" ? "#38bdf8" : "#34d399";
  const accentSoft = variant === "ai" ? "#c4b5fd" : variant === "data" ? "#bae6fd" : "#a7f3d0";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-b from-[#171933] to-[#0f1024] px-3 pt-2.5 pb-2 shadow-inner",
        className
      )}
    >
      <svg
        viewBox="0 0 380 124"
        className="mx-auto block h-auto w-full max-w-[28rem]"
        role="img"
        aria-label="PyBot en su estación interactiva"
      >
        <defs>
          <radialGradient id={`ws-glow-${variant}`} cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient glow behind workstation */}
        <ellipse cx="190" cy="72" rx="140" ry="48" fill={`url(#ws-glow-${variant})`} />

        {/* Desk base */}
        <rect x="44" y="106" width="292" height="6" rx="3" fill="#334155" />

        {/* Left screen: code / prompt lines */}
        <g transform="translate(56, 36)">
          <rect x="0" y="0" width="76" height="62" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <rect x="8" y="8" width="60" height="46" rx="6" fill="#0b1220" />
          {/* Indicator button on top */}
          <motion.rect
            x="24"
            y="-7"
            width="28"
            height="7"
            rx="3.5"
            fill={accent}
            animate={reduce ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {/* Animated code / prompt lines */}
          {[
            { y: 18, w: 36, c: accentSoft, d: 0 },
            { y: 27, w: 46, c: "#8b5cf6", d: 0.2 },
            { y: 36, w: 28, c: "#38bdf8", d: 0.4 },
            { y: 45, w: 42, c: accent, d: 0.6 },
          ].map((line, i) => (
            <motion.rect
              key={i}
              x="14"
              y={line.y}
              height="4"
              rx="2"
              fill={line.c}
              initial={false}
              animate={
                reduce
                  ? { width: line.w }
                  : { width: [line.w * 0.65, line.w, line.w * 0.65] }
              }
              transition={{ duration: 2.6, delay: line.d, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </g>

        {/* Center desk console */}
        <rect x="142" y="68" width="96" height="38" rx="8" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="152" y="79" width="22" height="3" rx="1.5" fill="#64748b" />
        <rect x="152" y="86" width="22" height="3" rx="1.5" fill="#64748b" />
        <rect x="152" y="93" width="22" height="3" rx="1.5" fill="#64748b" />
        <circle cx="212" cy="92" r="3" fill="#fb7185" />
        <circle cx="222" cy="92" r="3" fill="#34d399" />

        {/* PyBot mascot peeking behind center console */}
        <motion.g
          transform="translate(158, 12)"
          animate={reduce ? undefined : { y: [0, -3.5, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Antenna */}
          <line x1="32" y1="0" x2="32" y2="10" stroke="#258d7d" strokeWidth="3" strokeLinecap="round" />
          <motion.circle
            cx="32"
            cy="-2"
            r="5"
            fill="#ffd34f"
            stroke="#e5af25"
            strokeWidth="1.5"
            animate={reduce ? undefined : { scale: [1, 1.18, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ transformOrigin: "32px -2px" }}
          />
          {/* Ear pods */}
          <rect x="2" y="25" width="8" height="18" rx="4" fill="#35ad94" />
          <rect x="54" y="25" width="8" height="18" rx="4" fill="#35ad94" />
          {/* Head */}
          <rect x="7" y="10" width="50" height="44" rx="16" fill="#83ebc7" stroke="#218b79" strokeWidth="2" />
          {/* Screen face */}
          <rect x="13" y="17" width="38" height="30" rx="11" fill="#152c40" />
          {/* Eyes */}
          <motion.rect
            x="21"
            y="25"
            width="6"
            height="9"
            rx="3"
            fill="#a5ffe1"
            animate={reduce ? undefined : { scaleY: [1, 1, 0.15, 1, 1] }}
            transition={{ duration: 3.6, times: [0, 0.46, 0.5, 0.54, 1], repeat: Infinity }}
            style={{ transformOrigin: "24px 29.5px" }}
          />
          <motion.rect
            x="37"
            y="25"
            width="6"
            height="9"
            rx="3"
            fill="#a5ffe1"
            animate={reduce ? undefined : { scaleY: [1, 1, 0.15, 1, 1] }}
            transition={{ duration: 3.6, times: [0, 0.46, 0.5, 0.54, 1], repeat: Infinity }}
            style={{ transformOrigin: "40px 29.5px" }}
          />
          {/* Cheeks */}
          <ellipse cx="19" cy="36" rx="3" ry="1.8" fill="#ee91a5" />
          <ellipse cx="45" cy="36" rx="3" ry="1.8" fill="#ee91a5" />
          {/* Smile */}
          <path d="M26 39 Q32 43 38 39" stroke="#a5ffe1" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </motion.g>

        {/* Right screen: live chart / probability wave */}
        <g transform="translate(248, 30)">
          <rect x="0" y="0" width="76" height="68" rx="10" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
          <rect x="8" y="8" width="60" height="52" rx="6" fill="#0f172a" />
          {/* Axes */}
          <path d="M16 18 V50 H60" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          {/* Animated bars / curve */}
          {variant === "ai" ? (
            <motion.path
              d="M18 46 Q32 44 40 30 T58 18"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="64"
              animate={reduce ? undefined : { strokeDashoffset: [64, 0, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : (
            [
              { x: 20, h: 14, d: 0 },
              { x: 31, h: 24, d: 0.2 },
              { x: 42, h: 19, d: 0.4 },
              { x: 53, h: 30, d: 0.6 },
            ].map((bar) => (
              <motion.rect
                key={bar.x}
                x={bar.x}
                width="7"
                rx="2"
                fill={accent}
                animate={
                  reduce
                    ? { y: 48 - bar.h, height: bar.h }
                    : {
                        y: [48 - bar.h * 0.5, 48 - bar.h, 48 - bar.h * 0.5],
                        height: [bar.h * 0.5, bar.h, bar.h * 0.5],
                      }
                }
                transition={{ duration: 2.4, delay: bar.d, repeat: Infinity, ease: "easeInOut" }}
              />
            ))
          )}
        </g>

        {/* Floating golden sparkles */}
        {[
          { cx: 236, cy: 18, s: 1, d: 0 },
          { cx: 246, cy: 26, s: 0.7, d: 0.6 },
          { cx: 136, cy: 22, s: 0.85, d: 0.3 },
        ].map((sp, i) => (
          <motion.path
            key={i}
            d={`M ${sp.cx} ${sp.cy - 6 * sp.s} L ${sp.cx + 2 * sp.s} ${sp.cy - 2 * sp.s} L ${sp.cx + 6 * sp.s} ${sp.cy} L ${sp.cx + 2 * sp.s} ${sp.cy + 2 * sp.s} L ${sp.cx} ${sp.cy + 6 * sp.s} L ${sp.cx - 2 * sp.s} ${sp.cy + 2 * sp.s} L ${sp.cx - 6 * sp.s} ${sp.cy} L ${sp.cx - 2 * sp.s} ${sp.cy - 2 * sp.s} Z`}
            fill="#ffd34f"
            animate={reduce ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.85, 1.15, 0.85] }}
            transition={{ duration: 2.1, delay: sp.d, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: `${sp.cx}px ${sp.cy}px` }}
          />
        ))}
      </svg>

      {caption ? (
        <p className="mt-1 text-center text-[11px] font-bold text-slate-300">{caption}</p>
      ) : null}
    </div>
  );
}
