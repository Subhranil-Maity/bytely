"use client";

import { type ReactNode, useEffect, useCallback, type CSSProperties } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "480px",
}: ModalProps) {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, handleEscape]);

  if (!open) return null;

  const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 50,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
  };

  const backdropStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    backdropFilter: "blur(4px)",
    WebkitBackdropFilter: "blur(4px)",
    animation: "fade-in 0.2s ease-out",
  };

  const panelStyle: CSSProperties = {
    position: "relative",
    width: "100%",
    maxWidth,
    animation: "scale-in 0.3s cubic-bezier(0.34,1.56,0.64,1)",
    borderRadius: "var(--radius-xl)",
    backgroundColor: "var(--color-bg-raised)",
    border: "1px solid var(--color-border-subtle)",
    boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
  };

  const headerStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 24px",
    borderBottom: "1px solid var(--color-border-subtle)",
  };

  const closeBtnStyle: CSSProperties = {
    color: "var(--color-text-muted)",
    transition: "color 0.2s ease",
    padding: "4px",
    borderRadius: "var(--radius-sm)",
    cursor: "pointer",
    background: "none",
    border: "none",
    display: "flex",
    alignItems: "center",
  };

  return (
    <div style={overlayStyle}>
      {/* Backdrop */}
      <div style={backdropStyle} onClick={onClose} />

      {/* Panel */}
      <div style={panelStyle}>
        {title && (
          <div style={headerStyle}>
            <h2
              style={{
                fontSize: "1.125rem",
                fontWeight: 600,
                color: "var(--color-text-primary)",
                margin: 0,
              }}
            >
              {title}
            </h2>
            <button
              onClick={onClose}
              style={closeBtnStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--color-text-primary)";
                e.currentTarget.style.backgroundColor = "var(--color-bg-surface)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "var(--color-text-muted)";
                e.currentTarget.style.backgroundColor = "transparent";
              }}
              aria-label="Close"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        <div style={{ padding: "24px" }}>{children}</div>
      </div>
    </div>
  );
}
