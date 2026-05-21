"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@repo/ui/input";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { useToast } from "@repo/ui/toast";
import { useAuth } from "../lib/hooks/use-auth";
import { linksApi, API_BASE } from "../lib/api";
import { copyToClipboard } from "../lib/utils";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [shortLink, setShortLink] = useState<{ slug: string; expiresAt?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { token, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleShorten = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const result = await linksApi.create({ redirectUrl: url }, token);
      setShortLink({ slug: result.shortCode, expiresAt: result.expiration || undefined });
      setUrl("");
      toast("Link shortened successfully!", "success");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to shorten link", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const link = `${API_BASE}/${shortLink?.slug}`;
    const success = await copyToClipboard(link);
    if (success) {
      setCopied(true);
      toast("Copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast("Failed to copy link", "error");
    }
  };

  if (isLoading || isAuthenticated) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "calc(100vh - 64px)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "2px solid var(--color-accent)",
              borderTopColor: "transparent",
              animation: "spin 1s linear infinite",
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 64px)",
        padding: "80px 16px",
      }}
    >
      {/* Ambient glow orbs */}
      <div
        style={{
          position: "absolute",
          top: "25%",
          left: "25%",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          backgroundColor: "rgba(59,130,246,0.05)",
          filter: "blur(120px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "25%",
          right: "33%",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          backgroundColor: "rgba(37,99,235,0.05)",
          filter: "blur(100px)",
          pointerEvents: "none",
        }}
      />

      {/* Hero */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          textAlign: "center",
          maxWidth: "672px",
          animation: "fade-in 0.6s ease-out",
        }}
      >
        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            fontWeight: 900,
            letterSpacing: "-0.025em",
            lineHeight: 0.95,
            marginBottom: "20px",
          }}
        >
          <span style={{ color: "var(--color-text-primary)" }}>Shorten.</span>
          <br />
          <span
            style={{
              background: "linear-gradient(to right, var(--color-accent), #60a5fa, #67e8f9)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Share. Track.
          </span>
        </h1>

        <p
          style={{
            fontSize: "1.125rem",
            color: "var(--color-text-secondary)",
            maxWidth: "448px",
            margin: "0 auto 40px",
            lineHeight: 1.6,
          }}
        >
          Drop a link, get a short one. No sign-up required — or create an account to manage everything.
        </p>
      </div>

      {/* Input area */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: "576px",
          animation: "slide-up 0.7s ease-out 0.1s both",
        }}
      >
        <Card hover padding="lg">
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <Input
                placeholder="Paste your long URL here..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleShorten()}
                icon={
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                }
              />
            </div>
            <Button
              variant="primary"
              size="lg"
              loading={loading}
              onClick={handleShorten}
              style={{ flexShrink: 0 }}
            >
              Shorten
            </Button>
          </div>

          {/* Result */}
          {shortLink && (
            <div
              style={{
                marginTop: "20px",
                paddingTop: "20px",
                borderTop: "1px solid var(--color-border-subtle)",
                animation: "slide-up 0.3s ease-out",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(52,211,153,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <a
                      href={`${API_BASE}/${shortLink.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "var(--color-accent)",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        textDecoration: "none",
                        display: "block",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        transition: "color 0.2s ease",
                      }}
                    >
                      {API_BASE.replace(/^https?:\/\//, "")}/{shortLink.slug}
                    </a>
                    {shortLink.expiresAt && (
                      <CountdownTimer expiresAt={shortLink.expiresAt} />
                    )}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopy}
                  icon={
                    copied ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    )
                  }
                >
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Feature pills */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "12px",
          marginTop: "40px",
          animation: "fade-in 0.8s ease-out 0.3s both",
        }}
      >
        {[
          { icon: "⚡", text: "Instant redirects" },
          { icon: "🔒", text: "Password protection" },
          { icon: "📊", text: "Visit tracking" },
          { icon: "⏱️", text: "Expiration control" },
        ].map((f) => (
          <Badge key={f.text} variant="default">
            <span>{f.icon}</span>
            {f.text}
          </Badge>
        ))}
      </div>
    </div>
  );
}

/* ── Countdown Timer sub-component ── */
function CountdownTimer({ expiresAt }: { expiresAt: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const update = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft("Expired");
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <p
      style={{
        fontSize: "0.75rem",
        color: "var(--color-text-muted)",
        marginTop: "2px",
        display: "flex",
        alignItems: "center",
        gap: "6px",
      }}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
      Expires in {timeLeft}
    </p>
  );
}
