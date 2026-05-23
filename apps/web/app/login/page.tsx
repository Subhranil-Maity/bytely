"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { useToast } from "@repo/ui/toast";
import { useAuth } from "../../lib/hooks/use-auth";
import { authApi } from "../../lib/api";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ userName?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const validate = () => {
    const e: typeof errors = {};
    if (userName.length < 3) e.userName = "Username must be at least 3 characters";
    if (password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setFormError(null);
    try {
      const res = await authApi.login({ userName, password });
      login(res.access_token);
      toast("Welcome back!", "success");
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setFormError(msg);
      toast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 64px)",
        padding: "48px 16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "448px", animation: "scale-in 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "8px" }}>
            Welcome back
          </h1>
          <p style={{ color: "var(--color-text-secondary)" }}>
            Sign in to manage your shortened links
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {formError && (
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "rgba(248,113,113,0.1)",
                  border: "1px solid rgba(248,113,113,0.2)",
                  color: "var(--color-danger)",
                  fontSize: "0.875rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {formError}
              </div>
            )}
            <Input
              label="Username"
              placeholder="Enter your username"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              error={errors.userName}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              }
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              }
            />
            <Button variant="primary" size="lg" loading={loading} style={{ width: "100%", marginTop: "8px" }}>
              Sign in
            </Button>
          </form>
        </Card>

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: "24px" }}>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            style={{
              color: "var(--color-accent)",
              fontWeight: 500,
              textDecoration: "none",
              transition: "color 0.2s ease",
            }}
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
