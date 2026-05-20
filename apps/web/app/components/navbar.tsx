"use client";

import Link from "next/link";
import { useAuth } from "../../lib/hooks/use-auth";
import { Button } from "@repo/ui/button";
import { usePathname, useRouter } from "next/navigation";

export function Navbar() {
  const { isAuthenticated, user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        borderBottom: "1px solid var(--color-border-subtle)",
        backgroundColor: "rgba(6,9,15,0.8)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      {/* Logo */}
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "var(--radius-sm)",
            background: "linear-gradient(to bottom right, var(--color-accent), #60a5fa)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.3s ease",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </div>
        <span style={{ fontSize: "1.125rem", fontWeight: 700, letterSpacing: "-0.025em", color: "var(--color-text-primary)" }}>
          byte<span style={{ color: "var(--color-accent)" }}>ly</span>
        </span>
      </Link>

      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {isLoading ? (
          <div
            style={{
              width: "80px",
              height: "32px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--color-bg-surface)",
              animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
            }}
          />
        ) : isAuthenticated ? (
          <>
            <Link
              href="/dashboard"
              style={{
                padding: "6px 12px",
                fontSize: "0.875rem",
                borderRadius: "var(--radius-md)",
                transition: "all 0.2s ease",
                textDecoration: "none",
                ...(pathname === "/dashboard"
                  ? {
                      backgroundColor: "rgba(59,130,246,0.1)",
                      color: "var(--color-accent)",
                      fontWeight: 500,
                    }
                  : {
                      color: "var(--color-text-secondary)",
                    }),
              }}
            >
              Dashboard
            </Link>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginLeft: "8px",
                paddingLeft: "12px",
                borderLeft: "1px solid var(--color-border-subtle)",
              }}
            >
              <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                {user?.userName}
              </span>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/login")}
            >
              Sign in
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => router.push("/register")}
            >
              Get started
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}
