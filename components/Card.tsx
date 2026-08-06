import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-3xl border border-white/12 bg-white/[0.06] shadow-xl shadow-black/25 backdrop-blur-md ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
