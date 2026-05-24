"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Badge } from "@repo/ui/badge";
import { useToast } from "@repo/ui/toast";
import { useAuth } from "../../../../lib/hooks/use-auth";
import { linksApi, analyticsApi, API_BASE, type LinkRecord, type AnalyticsResponceDto } from "../../../../lib/api";
import { copyToClipboard } from "../../../../lib/utils";

// Reusable premium chart components
interface BarItem {
  label: string;
  value: number;
}

function DonutChart({
  title,
  data,
  totalClicks,
  emptyMessage = "No clicks recorded yet",
  icon,
}: {
  title: string;
  data: BarItem[];
  totalClicks: number;
  emptyMessage?: string;
  icon?: React.ReactNode;
}) {
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => b.value - a.value).slice(0, 5);
  }, [data]);

  const colors = ["#3b82f6", "#8b5cf6", "#10b981", "#fbbf24", "#ef4444"];
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.327

  let accumulatedPercent = 0;

  return (
    <Card padding="md" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: "340px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
        {icon && <span style={{ color: "var(--color-accent)", display: "flex", alignItems: "center" }}>{icon}</span>}
        <h3 style={{ fontSize: "1.025rem", fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
          {title}
        </h3>
      </div>

      {sortedData.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            color: "var(--color-text-muted)",
            fontSize: "0.875rem",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {emptyMessage}
        </div>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px", flex: 1, justifyContent: "center" }}>
          {/* SVG Donut */}
          <div style={{ position: "relative", width: "130px", height: "130px", flexShrink: 0 }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r={radius} fill="transparent" stroke="var(--color-bg-base)" strokeWidth="12" />
              {sortedData.map((item, idx) => {
                const percent = totalClicks > 0 ? item.value / totalClicks : 0;
                const strokeLength = percent * circumference;
                const strokeOffset = -accumulatedPercent * circumference;
                accumulatedPercent += percent;

                return (
                  <circle
                    key={idx}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke={colors[idx % colors.length]}
                    strokeWidth="12"
                    strokeDasharray={`${strokeLength} ${circumference}`}
                    strokeDashoffset={strokeOffset}
                    transform="rotate(-90 50 50)"
                    style={{
                      transition: "stroke-dashoffset 0.8s ease-out",
                    }}
                  />
                );
              })}
            </svg>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <span style={{ fontSize: "1.25rem", fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--color-text-primary)" }}>
                {totalClicks}
              </span>
              <span style={{ fontSize: "0.625rem", color: "var(--color-text-muted)", textTransform: "uppercase" }}>
                Clicks
              </span>
            </div>
          </div>

          {/* Legends */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1, minWidth: "160px" }}>
            {sortedData.map((item, idx) => {
              const percentage = totalClicks > 0 ? Math.round((item.value / totalClicks) * 100) : 0;
              return (
                <div key={idx} style={{ display: "flex", alignItems: "center", justifyItems: "center", gap: "10px", fontSize: "0.8125rem" }}>
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "3px",
                      backgroundColor: colors[idx % colors.length],
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      color: "var(--color-text-secondary)",
                      flex: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                  <span style={{ color: "var(--color-text-primary)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>
                    {item.value} ({percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

function VerticalBarChart({
  title,
  data,
  totalClicks,
  emptyMessage = "No clicks recorded yet",
  icon,
}: {
  title: string;
  data: BarItem[];
  totalClicks: number;
  emptyMessage?: string;
  icon?: React.ReactNode;
}) {
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => b.value - a.value).slice(0, 5);
  }, [data]);

  const maxVal = useMemo(() => {
    return sortedData.length > 0 ? Math.max(...sortedData.map((d) => d.value)) : 0;
  }, [sortedData]);

  // SVG dimensions
  const svgWidth = 320;
  const svgHeight = 160;
  const paddingLeft = 32;
  const paddingBottom = 20;
  const paddingTop = 14;
  const paddingRight = 10;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  return (
    <Card padding="md" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: "340px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
        {icon && <span style={{ color: "var(--color-accent)", display: "flex", alignItems: "center" }}>{icon}</span>}
        <h3 style={{ fontSize: "1.025rem", fontWeight: 600, color: "var(--color-text-primary)", margin: 0 }}>
          {title}
        </h3>
      </div>

      {sortedData.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            color: "var(--color-text-muted)",
            fontSize: "0.875rem",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {emptyMessage}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1, justifyContent: "space-between" }}>
          <div style={{ width: "100%", height: `${svgHeight}px`, overflow: "hidden" }}>
            <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id="verticalBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="1" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.8" />
                </linearGradient>
              </defs>

              {/* Gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const yVal = paddingTop + chartHeight * (1 - ratio);
                const gridVal = Math.round(maxVal * ratio);
                return (
                  <g key={index}>
                    <line
                      x1={paddingLeft}
                      y1={yVal}
                      x2={svgWidth - paddingRight}
                      y2={yVal}
                      stroke="var(--color-border-subtle)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingLeft - 6}
                      y={yVal + 3}
                      fill="var(--color-text-muted)"
                      fontSize="9"
                      textAnchor="end"
                      fontFamily="var(--font-mono)"
                    >
                      {gridVal}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {sortedData.map((item, idx) => {
                const barSpacing = chartWidth / sortedData.length;
                const barWidth = Math.min(28, barSpacing * 0.6);
                const xVal = paddingLeft + (idx * barSpacing) + (barSpacing - barWidth) / 2;
                const barHeight = maxVal > 0 ? (item.value / maxVal) * chartHeight : 0;
                const yVal = paddingTop + chartHeight - barHeight;

                return (
                  <g key={idx}>
                    <rect
                      x={xVal}
                      y={yVal}
                      width={barWidth}
                      height={Math.max(2, barHeight)}
                      fill="url(#verticalBarGradient)"
                      rx="3"
                    />
                    <text
                      x={xVal + barWidth / 2}
                      y={yVal - 4}
                      fill="var(--color-text-primary)"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                    >
                      {item.value}
                    </text>
                  </g>
                );
              })}

              {/* Baseline */}
              <line
                x1={paddingLeft}
                y1={paddingTop + chartHeight}
                x2={svgWidth - paddingRight}
                y2={paddingTop + chartHeight}
                stroke="var(--color-border-default)"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Labels under chart */}
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${sortedData.length}, 1fr)`, gap: "4px", fontSize: "0.75rem", textAlign: "center" }}>
            {sortedData.map((item, idx) => (
              <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "2px", overflow: "hidden" }}>
                <span
                  style={{
                    color: "var(--color-text-secondary)",
                    fontWeight: 600,
                    textOverflow: "ellipsis",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                  }}
                  title={item.label}
                >
                  {item.label}
                </span>
                <span style={{ color: "var(--color-text-muted)", fontSize: "0.6875rem", fontFamily: "var(--font-mono)" }}>
                  {Math.round((item.value / (totalClicks || 1)) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}


export default function LinkDetailsPage() {
  const { slug } = useParams() as { slug: string };
  const router = useRouter();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [link, setLink] = useState<LinkRecord | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    const loadData = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        // Fetch analytics first - backend will throw 404 if link doesn't exist
        const analyticsRes = await analyticsApi.getAnalytics(slug, token);
        setAnalytics(analyticsRes);

        // Fetch paginated links (limit to first 100 recent ones) to get metadata
        let currentLink: LinkRecord | null = null;
        try {
          const linksRes = await linksApi.getLinks(token, 0, 100);
          currentLink = linksRes.links.find((l) => l.shortCode === slug) || null;
        } catch (e) {
          // Ignore pagination fetch failures for metadata, we have analytics
        }

        if (!currentLink) {
          currentLink = {
            id: 0,
            shortCode: slug,
            redirectUrl: "", // Hide or display placeholder if not found in cache
            expiration: null,
            maxVisits: null,
            visitCount: analyticsRes.totalClicks,
            createdAt: new Date().toISOString(),
            lastUsedAt: null,
            userId: 0,
          };
        }

        setLink(currentLink);
      } catch (err: any) {
        setError(err?.message || "Failed to load link data");
        toast(err?.message || "Failed to load analytics details", "error");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [slug, token, isAuthenticated, authLoading, router, toast]);

  const handleCopy = async () => {
    if (!link) return;
    const success = await copyToClipboard(`${API_BASE}/${link.shortCode}`);
    if (success) {
      toast("Copied short link to clipboard!", "success");
    } else {
      toast("Failed to copy link", "error");
    }
  };

  const getLinkStatus = (l: LinkRecord) => {
    if (l.expiration && new Date(l.expiration) < new Date()) return "expired";
    if (l.maxVisits && l.visitCount >= l.maxVisits) return "maxed";
    return "active";
  };

  if (authLoading || loading) {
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
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
            Loading link details and analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div style={{ maxWidth: "600px", margin: "100px auto", padding: "0 16px", textAlign: "center" }}>
        <Card padding="lg">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "rgba(248,113,113,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="1.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Link details not found</h2>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
              {error || "The link may have been deleted, or you might not have access to it."}
            </p>
            <Button variant="primary" onClick={() => router.push("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const status = getLinkStatus(link);
  const totalClicks = analytics?.totalClicks || 0;
  const uniqueClicks = analytics?.totalUniqueClicks || 0;
  const conversionRate = totalClicks > 0 ? Math.round((uniqueClicks / totalClicks) * 100) : 0;

  // Prepare records for charts, using fallback structures to avoid typos (e.g. TimeZoneClinkRecord vs TimeZoneClickRecord)
  const browserData = (analytics?.BrowserClickRecord || []).map((b) => ({
    label: b.browser || "Unknown Browser",
    value: b.clicks,
  }));

  const osData = (analytics?.OsClickRecord || []).map((o) => ({
    label: o.os || "Unknown OS",
    value: o.clicks,
  }));

  const geoData = (analytics?.GeoClickRecord || []).map((g) => ({
    label: g.country ? `${g.city ? `${g.city}, ` : ""}${g.country}` : "Unknown Location",
    value: g.clicks,
  }));

  const referrerData = (analytics?.ReferrerClickRecord || []).map((r) => ({
    label: r.referrer || "Direct",
    value: r.clicks,
  }));

  const deviceData = (analytics?.DeviceClickRecord || []).map((d) => ({
    label: d.deviceType ? `${d.deviceType}${d.deviceModel ? ` (${d.deviceModel})` : ""}` : "Unknown Device",
    value: d.clicks,
  }));

  const langData = (analytics?.LanguageClickRecord || []).map((l) => ({
    label: l.language || "Unknown Language",
    value: l.clicks,
  }));

  const tzData = (
    analytics?.TimeZoneClinkRecord || 
    (analytics as any)?.TimeZoneClickRecord || 
    []
  ).map((t: any) => ({
    label: t.timezone || "Unknown Timezone",
    value: t.clicks,
  }));

  return (
    <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "32px 16px", animation: "fade-in 0.5s ease-out" }}>
      {/* Back Button */}
      <div style={{ marginBottom: "24px" }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard")}
          icon={
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          }
        >
          Back to Links
        </Button>
      </div>

      {/* Main header block */}
      <Card padding="lg" style={{ marginBottom: "32px", borderLeft: "4px solid var(--color-accent)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "24px" }}>
          <div style={{ flex: 1, minWidth: "280px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "8px" }}>
              <h1 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0, fontFamily: "var(--font-mono)", color: "var(--color-text-primary)" }}>
                /{link.shortCode}
              </h1>
              <Badge
                variant={status === "active" ? "success" : status === "expired" ? "danger" : "warning"}
                pulse={status === "active"}
              >
                {status}
              </Badge>
              {(link as any).passwordHash && (
                <Badge variant="accent">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  locked
                </Badge>
              )}
            </div>
            <p
              style={{
                fontSize: "0.9375rem",
                color: "var(--color-text-secondary)",
                wordBreak: "break-all",
                marginBottom: "16px",
              }}
            >
              Destination:{" "}
              {link.redirectUrl ? (
                <a
                  href={link.redirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--color-accent)", textDecoration: "none" }}
                >
                  {link.redirectUrl}
                </a>
              ) : (
                <span style={{ color: "var(--color-text-muted)", fontStyle: "italic" }}>
                  Not found in recent links
                </span>
              )}
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "20px",
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Created: {new Date(link.createdAt).toLocaleDateString()}
              </span>
              {link.expiration && (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  Expires: {new Date(link.expiration).toLocaleDateString()}
                </span>
              )}
              {link.maxVisits && (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                  Visits limit: {link.maxVisits}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
            <Button
              variant="secondary"
              onClick={handleCopy}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              }
            >
              Copy Link
            </Button>
            <Button
              variant="primary"
              onClick={() => window.open(`${API_BASE}/${link.shortCode}`, "_blank")}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              }
            >
              Visit Link
            </Button>
          </div>
        </div>
      </Card>

      {/* Update notification indicator */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "24px",
          padding: "10px 16px",
          backgroundColor: "var(--color-bg-surface)",
          border: "1px solid var(--color-border-subtle)",
          borderRadius: "var(--radius-md)",
          fontSize: "0.8125rem",
          color: "var(--color-text-secondary)",
          width: "fit-content",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: "var(--color-warning)",
            animation: "pulse 2s infinite",
          }}
        />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ color: "var(--color-text-muted)" }}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span>The Data here Updates Every 10 Mins</span>
      </div>

      {/* KPI Cards Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        <Card padding="md" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-accent)",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", textTransform: "uppercase", margin: 0, letterSpacing: "0.05em" }}>
              Total Clicks
            </p>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: "4px 0 0 0", fontFamily: "var(--font-mono)" }}>
              {totalClicks}
            </h2>
          </div>
        </Card>

        <Card padding="md" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              backgroundColor: "rgba(139, 92, 246, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8b5cf6",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", textTransform: "uppercase", margin: 0, letterSpacing: "0.05em" }}>
              Unique Visitors
            </p>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: "4px 0 0 0", fontFamily: "var(--font-mono)" }}>
              {uniqueClicks}
            </h2>
          </div>
        </Card>

        <Card padding="md" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              backgroundColor: "rgba(52, 211, 153, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-success)",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", textTransform: "uppercase", margin: 0, letterSpacing: "0.05em" }}>
              Unique Ratio
            </p>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: "4px 0 0 0", fontFamily: "var(--font-mono)" }}>
              {conversionRate}%
            </h2>
          </div>
        </Card>
      </div>

      {/* Grid of detailed charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
        <VerticalBarChart
          title="Locations (City / Country)"
          data={geoData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          }
        />

        <VerticalBarChart
          title="Referrers & Sources"
          data={referrerData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          }
        />

        <DonutChart
          title="Web Browsers"
          data={browserData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="4" />
              <line x1="12" y1="2" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="22" />
              <line x1="2" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="22" y2="12" />
            </svg>
          }
        />

        <DonutChart
          title="Operating Systems"
          data={osData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
        />

        <DonutChart
          title="Devices & Models"
          data={deviceData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
          }
        />

        <VerticalBarChart
          title="Timezones"
          data={tzData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          }
        />

        <DonutChart
          title="Languages"
          data={langData}
          totalClicks={totalClicks}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          }
        />
      </div>
    </div>
  );
}
