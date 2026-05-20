"use client";

import { type ReactNode, type CSSProperties } from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "accent";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  pulse?: boolean;
  style?: CSSProperties;
}

const variantStyles: Record<BadgeVariant, CSSProperties> = {
  default: {
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-secondary)",
    borderColor: "var(--color-border-subtle)",
  },
  success: {
    backgroundColor: "rgba(52,211,153,0.1)",
    color: "var(--color-success)",
    borderColor: "rgba(52,211,153,0.2)",
  },
  warning: {
    backgroundColor: "rgba(251,191,36,0.1)",
    color: "var(--color-warning)",
    borderColor: "rgba(251,191,36,0.2)",
  },
  danger: {
    backgroundColor: "rgba(248,113,113,0.1)",
    color: "var(--color-danger)",
    borderColor: "rgba(248,113,113,0.2)",
  },
  accent: {
    backgroundColor: "rgba(59,130,246,0.1)",
    color: "var(--color-accent)",
    borderColor: "rgba(59,130,246,0.2)",
  },
};

export function Badge({
  children,
  variant = "default",
  className = "",
  pulse = false,
  style,
}: BadgeProps) {
  const baseStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 10px",
    fontSize: "0.75rem",
    fontWeight: 500,
    borderRadius: "9999px",
    border: "1px solid",
    ...variantStyles[variant],
    ...style,
  };

  return (
    <span className={className} style={baseStyle}>
      {pulse && (
        <span style={{ position: "relative", display: "flex", height: "6px", width: "6px" }}>
          <span
            style={{
              position: "absolute",
              display: "inline-flex",
              height: "100%",
              width: "100%",
              borderRadius: "9999px",
              backgroundColor: "currentColor",
              opacity: 0.75,
              animation: "ping 1s cubic-bezier(0,0,0.2,1) infinite",
            }}
          />
          <span
            style={{
              position: "relative",
              display: "inline-flex",
              borderRadius: "9999px",
              height: "6px",
              width: "6px",
              backgroundColor: "currentColor",
            }}
          />
        </span>
      )}
      {children}
    </span>
  );
}
