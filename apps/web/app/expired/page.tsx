"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@repo/ui/card";
import { Button } from "@repo/ui/button";

export default function ExpiredPage() {
  const router = useRouter();

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 64px)",
        padding: "16px",
        background: "var(--color-bg-base)",
      }}
    >
      <Card
        padding="lg"
        style={{
          maxWidth: "480px",
          width: "100%",
          textAlign: "center",
          animation: "scale-in 0.4s var(--ease-spring)",
          border: "1px solid var(--color-border-default)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
          {/* Animated Hourglass / Clock Icon */}
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              backgroundColor: "rgba(251, 191, 36, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-warning)",
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ animation: "float 4s ease-in-out infinite" }}
            >
              <path d="M5 2h14" />
              <path d="M5 22h14" />
              <path d="M19 2v4c0 3.3-2.7 6-6 6h-2c-3.3 0-6-2.7-6-6V2" />
              <path d="M5 22v-4c0-3.3 2.7-6 6-6h2c3.3 0 6 2.7 6 6v4" />
              <path d="M12 12v4" />
              <circle cx="12" cy="18" r="1" fill="currentColor" />
            </svg>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <h1
              style={{
                fontSize: "1.75rem",
                fontWeight: 700,
                color: "var(--color-text-primary)",
                letterSpacing: "-0.02em",
              }}
            >
              Link Expired
            </h1>
            <p
              style={{
                fontSize: "1rem",
                color: "var(--color-text-secondary)",
                lineHeight: "1.5",
              }}
            >
              The Link you Are tyring To Use Has Expired
            </p>
          </div>

          <div style={{ width: "100%", height: "1px", backgroundColor: "var(--color-border-subtle)" }} />

          <Button
            variant="primary"
            onClick={() => router.push("/")}
            style={{ width: "100%" }}
          >
            Go to Homepage
          </Button>
        </div>
      </Card>
    </div>
  );
}
