"use client";

import React, { useState } from "react";
import { Input } from "@repo/ui/input";
import { Badge } from "@repo/ui/badge";
import { useToast } from "@repo/ui/toast";
import { SwaggerDoc, Endpoint } from "../types";
import { getMethodBadgeVariant } from "../utils/schema";

interface SidebarProps {
  doc: SwaggerDoc;
  selectedEndpoint: Endpoint | null;
  onSelectEndpoint: (path: string, method: string, details: any) => void;
  apiServer: string;
  onChangeApiServer: (val: string) => void;
  bearerToken: string;
  onChangeBearerToken: (val: string) => void;
}

export function Sidebar({
  doc,
  selectedEndpoint,
  onSelectEndpoint,
  apiServer,
  onChangeApiServer,
  bearerToken,
  onChangeBearerToken,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const handleSaveToken = (token: string) => {
    onChangeBearerToken(token);
    localStorage.setItem("bytely_docs_token", token);
    toast("Bearer Token Saved", "success");
  };

  // Group paths by tag
  const groups: Record<string, { path: string; method: string; details: any }[]> = {};
  Object.entries(doc.paths).forEach(([path, pathObj]) => {
    Object.entries(pathObj).forEach(([method, methodObj]) => {
      const tag = methodObj.tags?.[0] || "General";
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push({ path, method, details: methodObj });
    });
  });

  // Filter endpoints by query
  const filteredGroups: Record<string, typeof groups[string]> = {};
  Object.entries(groups).forEach(([tag, list]) => {
    const matched = list.filter(
      (item) =>
        item.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.details.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.method.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (matched.length > 0) {
      filteredGroups[tag] = matched;
    }
  });

  return (
    <aside
      style={{
        width: "320px",
        borderRight: "1px solid var(--color-border-subtle)",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--color-bg-raised)",
        flexShrink: 0,
      }}
    >
      {/* Sidebar Header */}
      <div
        style={{
          padding: "20px",
          borderBottom: "1px solid var(--color-border-subtle)",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              backgroundColor: "var(--color-accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              color: "#fff",
              fontSize: "0.85rem",
            }}
          >
            B
          </div>
          <div>
            <h1 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
              Bytely API Reference
            </h1>
            <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
              v{doc.info?.version || "1.0.0"}
            </span>
          </div>
        </div>

        <Input
          placeholder="Search API endpoints..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ height: "36px", padding: "8px 12px" }}
        />
      </div>

      {/* Navigation list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 12px" }}>
        {Object.entries(filteredGroups).map(([tag, list]) => (
          <div key={tag} style={{ marginBottom: "20px" }}>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                color: "var(--color-text-muted)",
                padding: "0 8px 8px 8px",
                letterSpacing: "0.05em",
              }}
            >
              {tag}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {list.map((item) => {
                const isSelected =
                  selectedEndpoint?.path === item.path && selectedEndpoint?.method === item.method;
                return (
                  <div
                    key={`${item.method}-${item.path}`}
                    onClick={() => onSelectEndpoint(item.path, item.method, item.details)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: "var(--radius-sm)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      backgroundColor: isSelected ? "var(--color-bg-overlay)" : "transparent",
                      border: isSelected ? "1px solid var(--color-border-bright)" : "1px solid transparent",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "var(--color-bg-surface)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }
                    }}
                  >
                    <Badge
                      variant={getMethodBadgeVariant(item.method)}
                      style={{
                        minWidth: "55px",
                        justifyContent: "center",
                        fontSize: "0.65rem",
                        padding: "2px 6px",
                        fontWeight: "bold",
                      }}
                    >
                      {item.method.toUpperCase()}
                    </Badge>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: 500,
                        color: isSelected ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      {item.path}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div
        style={{
          padding: "16px",
          borderTop: "1px solid var(--color-border-subtle)",
          backgroundColor: "var(--color-bg-base)",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <Input
          label="API Server URL"
          value={apiServer}
          onChange={(e) => onChangeApiServer(e.target.value)}
          style={{ height: "32px", padding: "6px 10px", fontSize: "0.8rem" }}
        />

        <Input
          label="Bearer Token"
          type="password"
          value={bearerToken}
          onChange={(e) => handleSaveToken(e.target.value)}
          placeholder="Authorization Token"
          style={{ height: "32px", padding: "6px 10px", fontSize: "0.8rem" }}
        />
      </div>
    </aside>
  );
}
