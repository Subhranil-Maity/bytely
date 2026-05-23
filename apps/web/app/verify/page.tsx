"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { useToast } from "@repo/ui/toast";
import { useAuth } from "../../lib/hooks/use-auth";
import { linksApi } from "../../lib/api";

function VerifyForm() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth();
  const { toast } = useToast();

  const formatUrl = (url: string) => {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return "https://" + url;
    }
    return url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) {
      setError("No slug provided in URL.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await linksApi.verify({ slug, password }, token);
      if (res.success && res.data) {
        toast("Password verified! Redirecting...", "success");
        // Redirect to the URL
        window.location.href = formatUrl(res.data);
      } else {
        setError(res.error || "Incorrect password. Please try again.");
        toast(res.error || "Verification failed", "error");
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Verification failed";
      setError(errMsg);
      toast(errMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  if (!slug) {
    return (
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            backgroundColor: "rgba(248,113,113,0.1)",
            color: "var(--color-danger)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px auto",
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
          </svg>
        </div>
        <h1 style={{ fontSize: "1.875rem", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "8px" }}>
          Invalid Link
        </h1>
        <p style={{ color: "var(--color-text-secondary)", marginBottom: "24px" }}>
          No short code was specified for verification.
        </p>
        <Link href="/" style={{ textDecoration: "none" }}>
          <Button variant="secondary">Go Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            backgroundColor: "rgba(59,130,246,0.1)",
            color: "var(--color-accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px auto",
            boxShadow: "0 0 20px rgba(59,130,246,0.15)",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 style={{ fontSize: "1.875rem", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "8px" }}>
          Password Protected
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>
          This Link Is Passward Protected
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Input
            label="Password"
            type="password"
            placeholder="Enter link password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
            error={error || undefined}
            icon={
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            }
          />
          <Button variant="primary" size="lg" loading={loading} style={{ width: "100%", marginTop: "8px" }}>
            Unlock & Redirect
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function VerifyPage() {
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
        <Suspense
          fallback={
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "40px" }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  border: "3px solid var(--color-border-subtle)",
                  borderTopColor: "var(--color-accent)",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              />
            </div>
          }
        >
          <VerifyForm />
        </Suspense>
      </div>
    </div>
  );
}
