"use client";

import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = "", id, style, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
        {label && (
          <label
            htmlFor={inputId}
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "var(--color-text-secondary)",
              paddingLeft: "2px",
            }}
          >
            {label}
          </label>
        )}
        <div style={{ position: "relative" }}>
          {icon && (
            <span
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-text-muted)",
                display: "flex",
                alignItems: "center",
                pointerEvents: "none",
              }}
            >
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={className}
            style={{
              width: "100%",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--color-bg-surface)",
              border: `1px solid ${error ? "var(--color-danger)" : "var(--color-border-subtle)"}`,
              color: "var(--color-text-primary)",
              padding: "10px 16px",
              paddingLeft: icon ? "40px" : "16px",
              fontSize: "0.875rem",
              outline: "none",
              transition: "all 0.2s ease",
              fontFamily: "inherit",
              ...style,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--color-accent)";
              e.currentTarget.style.boxShadow = "0 0 0 3px var(--color-accent-glow)";
              // Update icon color
              const iconEl = e.currentTarget.parentElement?.querySelector("span") as HTMLElement;
              if (iconEl) iconEl.style.color = "var(--color-accent)";
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = error ? "var(--color-danger)" : "var(--color-border-subtle)";
              e.currentTarget.style.boxShadow = "none";
              const iconEl = e.currentTarget.parentElement?.querySelector("span") as HTMLElement;
              if (iconEl) iconEl.style.color = "var(--color-text-muted)";
              props.onBlur?.(e);
            }}
            {...props}
          />
        </div>
        {error && (
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--color-danger)",
              paddingLeft: "2px",
            }}
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
