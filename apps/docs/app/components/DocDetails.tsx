"use client";

import React from "react";
import { Badge } from "@repo/ui/badge";
import { Card } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { SwaggerDoc, Endpoint } from "../types";
import { resolveSchema, getMethodBadgeVariant } from "../utils/schema";

interface DocDetailsProps {
  doc: SwaggerDoc;
  selectedEndpoint: Endpoint;
  copyToClipboard: (text: string, message?: string) => void;
}

export function DocDetails({ doc, selectedEndpoint, copyToClipboard }: DocDetailsProps) {
  const renderSchemaFields = (schema: any): React.ReactNode => {
    const resolved = resolveSchema(schema, doc);
    if (!resolved) return <span style={{ color: "var(--color-text-muted)" }}>None</span>;

    if (resolved.type === "object") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
          {Object.entries(resolved.properties || {}).map(([key, val]) => {
            const prop = val as any;
            const isRequired = resolved.required?.includes(key);
            const resolvedProp = resolveSchema(prop, doc);
            return (
              <div
                key={key}
                style={{
                  padding: "8px 12px",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--color-bg-surface)",
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--color-text-primary)", fontSize: "0.85rem" }}>
                    {key}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-accent)", fontFamily: "var(--font-mono)" }}>
                    {resolvedProp?.type || "any"}
                  </span>
                  {isRequired && (
                    <span style={{ fontSize: "0.7rem", color: "var(--color-danger)", fontWeight: 600 }}>
                      required
                    </span>
                  )}
                </div>
                {resolvedProp?.description && (
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginTop: "4px" }}>
                    {resolvedProp.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    if (resolved.type === "array") {
      return (
        <div style={{ marginTop: "8px" }}>
          <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "4px" }}>
            Array of:
          </div>
          <div style={{ paddingLeft: "12px", borderLeft: "2px solid var(--color-border-bright)" }}>
            {renderSchemaFields(resolved.items)}
          </div>
        </div>
      );
    }

    return (
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: "var(--color-text-primary)" }}>
        {resolved.type || "any"}
      </span>
    );
  };

  return (
    <section
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "32px",
        borderRight: "1px solid var(--color-border-subtle)",
        display: "flex",
        flexDirection: "column",
        gap: "28px",
      }}
    >
      {/* API Endpoint Title & Method Path */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.8rem", textTransform: "uppercase", color: "var(--color-text-secondary)", fontWeight: 600 }}>
            {selectedEndpoint.tags?.[0]}
          </span>
          <span style={{ color: "var(--color-text-muted)" }}>•</span>
          <span style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", fontFamily: "var(--font-mono)" }}>
            {selectedEndpoint.operationId}
          </span>
        </div>

        <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0, letterSpacing: "-0.03em" }}>
          {selectedEndpoint.summary || "Endpoint Details"}
        </h2>

        {selectedEndpoint.description && (
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, margin: 0 }}>
            {selectedEndpoint.description}
          </p>
        )}

        {/* Badged Endpoint Path Display */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px 16px",
            borderRadius: "var(--radius-md)",
            backgroundColor: "var(--color-bg-raised)",
            border: "1px solid var(--color-border-subtle)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.9rem",
            marginTop: "8px",
          }}
        >
          <Badge variant={getMethodBadgeVariant(selectedEndpoint.method)} style={{ fontWeight: 800, padding: "4px 8px" }}>
            {selectedEndpoint.method.toUpperCase()}
          </Badge>
          <span style={{ color: "var(--color-text-primary)", flex: 1, overflow: "hidden", textOverflow: "ellipsis" }}>
            {selectedEndpoint.path}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(selectedEndpoint.path, "Endpoint path copied")}
            style={{ height: "28px", padding: "0 8px" }}
          >
            Copy
          </Button>
        </div>
      </div>

      {/* Path and Query Parameters Documentation */}
      {selectedEndpoint.parameters && selectedEndpoint.parameters.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>Parameters</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {selectedEndpoint.parameters.map((param) => (
              <div
                key={param.name}
                style={{
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--color-bg-raised)",
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--color-text-primary)" }}>
                    {param.name}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
                    {param.in}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-accent)", fontFamily: "var(--font-mono)" }}>
                    {param.schema?.type || "string"}
                  </span>
                  {param.required && (
                    <span style={{ fontSize: "0.7rem", color: "var(--color-danger)", fontWeight: 600 }}>
                      required
                    </span>
                  )}
                </div>
                {param.description && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", marginTop: "6px", margin: 0 }}>
                    {param.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request Body Documentation */}
      {selectedEndpoint.requestBody && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>Request Body</h3>
            <Badge variant="accent" style={{ fontSize: "0.65rem", padding: "1px 6px" }}>
              application/json
            </Badge>
          </div>
          <Card style={{ padding: "16px" }}>
            {renderSchemaFields(selectedEndpoint.requestBody.content?.["application/json"]?.schema)}
          </Card>
        </div>
      )}

      {/* Response Schemas Documentation */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600, margin: 0 }}>Responses</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {Object.entries(selectedEndpoint.responses).map(([statusCode, resp]: [string, any]) => {
            const isSuccess = statusCode.startsWith("2");
            const schema = resp.content?.["application/json"]?.schema;

            return (
              <Card key={statusCode} style={{ padding: "18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <Badge variant={isSuccess ? "success" : "danger"} style={{ fontWeight: 700 }}>
                    {statusCode}
                  </Badge>
                  <span style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
                    {resp.description || (isSuccess ? "Success" : "Error Response")}
                  </span>
                </div>
                {schema && (
                  <div style={{ borderTop: "1px solid var(--color-border-subtle)", paddingTop: "12px" }}>
                    {renderSchemaFields(schema)}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
