import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const baseClasses =
    "w-full rounded-2xl px-4 py-3 text-sm font-semibold transition-colors";
  const variantClasses =
    variant === "primary"
      ? "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
      : "border border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800";

  return (
    <button className={`${baseClasses} ${variantClasses} ${className}`} {...props}>
      {children}
    </button>
  );
}
