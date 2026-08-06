import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg";
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  const baseClasses =
    "inline-flex w-full items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:saturate-50";

  const sizeClasses = size === "lg" ? "px-5 py-4 text-base" : "px-4 py-3 text-sm";

  const variantClasses = {
    primary:
      "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-lg shadow-fuchsia-500/30 hover:brightness-110 hover:shadow-fuchsia-500/50",
    secondary:
      "border border-white/15 bg-white/[0.06] text-white backdrop-blur-sm hover:bg-white/10 active:bg-white/[0.14]",
    ghost: "bg-transparent text-zinc-200 hover:bg-white/10",
    danger:
      "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-lg shadow-rose-600/30 hover:brightness-110",
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

