"use client";

import { type ReactNode, type HTMLAttributes, type CSSProperties } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
  glow?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const padValues = {
  none: "0",
  sm: "12px",
  md: "20px",
  lg: "28px",
};

export function Card({
  children,
  hover = false,
  glow = false,
  padding = "md",
  className = "",
  style,
  ...props
}: CardProps) {
  const baseStyle: CSSProperties = {
    borderRadius: "var(--radius-lg)",
    backgroundColor: "var(--color-bg-raised)",
    border: "1px solid var(--color-border-subtle)",
    transition: "all 0.3s ease-out",
    padding: padValues[padding],
    ...(glow
      ? { animation: "glow-pulse 3s ease-in-out infinite" }
      : {}),
    ...style,
  };

  return (
    <div
      className={className}
      style={baseStyle}
      onMouseEnter={(e) => {
        if (!hover) return;
        e.currentTarget.style.borderColor = "var(--color-border-bright)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(59,130,246,0.08)";
      }}
      onMouseLeave={(e) => {
        if (!hover) return;
        e.currentTarget.style.borderColor = "var(--color-border-subtle)";
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "none";
      }}
      {...props}
    >
      {children}
    </div>
  );
}
