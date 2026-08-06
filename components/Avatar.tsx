import { playerGradient } from "@/lib/playerColors";

interface AvatarProps {
  name: string;
  index: number;
  className?: string;
}

export default function Avatar({ name, index, className = "" }: AvatarProps) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${playerGradient(
        index
      )} text-base font-bold text-white shadow-lg shadow-black/20 ${className}`}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}
