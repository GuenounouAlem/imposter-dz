"use client";

import { useMemo } from "react";

const COLORS = [
  "#a78bfa",
  "#f0abfc",
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#f472b6",
  "#5eead4",
];

// Deterministic pseudo-random value in [0, 1) so no impure calls happen during render.
function deterministic(i: number): number {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

interface ConfettiProps {
  count?: number;
}

export default function Confetti({ count = 45 }: ConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: deterministic(i) * 100,
        delay: deterministic(i + 1) * 1.4,
        duration: 2.6 + deterministic(i + 2) * 2.2,
        color: COLORS[i % COLORS.length],
        width: 6 + deterministic(i + 3) * 6,
        height: 8 + deterministic(i + 4) * 8,
        borderRadius: deterministic(i + 5) > 0.5 ? "50%" : "2px",
      })),
    [count]
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 block opacity-0"
          style={{
            left: `${p.left}%`,
            width: p.width,
            height: p.height,
            backgroundColor: p.color,
            borderRadius: p.borderRadius,
            animation: `confetti-fall ${p.duration}s ${p.delay}s cubic-bezier(0.25,0.46,0.45,0.94) forwards`,
          }}
        />
      ))}
    </div>
  );
}
