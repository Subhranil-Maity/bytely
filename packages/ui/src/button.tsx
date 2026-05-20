"use client";

import { type ReactNode, type ButtonHTMLAttributes, type CSSProperties } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: "var(--color-accent)",
    color: "#ffffff",
    border: "1px solid rgba(59,130,246,0.2)",
  },
  secondary: {
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-primary)",
    border: "1px solid var(--color-border-default)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    border: "1px solid transparent",
  },
  danger: {
    backgroundColor: "rgba(248,113,113,0.1)",
    color: "var(--color-danger)",
    border: "1px solid rgba(248,113,113,0.2)",
  },
};

const hoverStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: "var(--color-accent-hover)",
    boxShadow: "0 0 24px var(--color-accent-glow)",
  },
  secondary: {
    borderColor: "var(--color-border-bright)",
    backgroundColor: "var(--color-bg-overlay)",
  },
  ghost: {
    backgroundColor: "var(--color-bg-surface)",
    color: "var(--color-text-primary)",
  },
  danger: {
    backgroundColor: "rgba(248,113,113,0.2)",
    borderColor: "rgba(248,113,113,0.4)",
  },
};

const sizeStyles: Record<ButtonSize, CSSProperties> = {
  sm: { fontSize: "0.75rem", padding: "6px 12px", height: "32px" },
  md: { fontSize: "0.875rem", padding: "8px 16px", height: "40px" },
  lg: { fontSize: "1rem", padding: "12px 24px", height: "48px" },
};

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  className = "",
  disabled,
  style,
  ...props
}: ButtonProps) => {
  const baseStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    fontWeight: 500,
    borderRadius: "var(--radius-md)",
    transition: "all 0.2s ease-out",
    cursor: disabled || loading ? "not-allowed" : "pointer",
    userSelect: "none",
    opacity: disabled || loading ? 0.4 : 1,
    fontFamily: "inherit",
    whiteSpace: "nowrap",
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return (
    <button
      className={className}
      disabled={disabled || loading}
      style={baseStyle}
      onMouseEnter={(e) => {
        if (disabled || loading) return;
        Object.assign(e.currentTarget.style, hoverStyles[variant]);
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        if (disabled || loading) return;
        Object.assign(e.currentTarget.style, variantStyles[variant]);
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "none";
      }}
      onMouseDown={(e) => {
        if (disabled || loading) return;
        e.currentTarget.style.transform = "scale(0.97)";
      }}
      onMouseUp={(e) => {
        if (disabled || loading) return;
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      {...props}
    >
      {loading ? (
        <svg
          style={{ animation: "spin 1s linear infinite", height: "16px", width: "16px" }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            style={{ opacity: 0.25 }}
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            style={{ opacity: 0.75 }}
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : icon ? (
        <span style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
