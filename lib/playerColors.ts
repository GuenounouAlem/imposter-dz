const PALETTE = [
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-cyan-400",
  "from-emerald-500 to-teal-400",
  "from-amber-500 to-orange-500",
  "from-pink-500 to-rose-500",
  "from-indigo-500 to-blue-500",
  "from-lime-500 to-emerald-400",
  "from-rose-500 to-pink-600",
];

export function playerGradient(index: number): string {
  return PALETTE[index % PALETTE.length];
}
