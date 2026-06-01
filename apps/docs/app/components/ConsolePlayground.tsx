"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Badge } from "@repo/ui/badge";
import { useToast } from "@repo/ui/toast";
import { SwaggerDoc, Endpoint } from "../types";
import { generateMockJson, resolveSchema } from "../utils/schema";

interface ConsolePlaygroundProps {
  doc: SwaggerDoc;
  selectedEndpoint: Endpoint;
  apiServer: string;
  bearerToken: string;
  copyToClipboard: (text: string, message?: string) => void;
}

const parseRawValue = (valStr: string | undefined, type: string | undefined): any => {
  const str = valStr || "";
  if (!str) {
    if (type === "number" || type === "integer") return 0;
    if (type === "boolean") return false;
    if (type === "array") return [];
    return "";
  }
  if (type === "number" || type === "integer") {
    const num = Number(str);
    return isNaN(num) ? 0 : num;
  }
  if (type === "boolean") {
    return str.toLowerCase() === "true";
  }
  if (type === "array" || type === "object") {
    try {
      return JSON.parse(str);
    } catch {
      return str;
    }
  }
  return str;
};

export function ConsolePlayground({
  doc,
  selectedEndpoint,
  apiServer,
  bearerToken,
  copyToClipboard,
}: ConsolePlaygroundProps) {
  // Tester states
  const [testerPathParams, setTesterPathParams] = useState<Record<string, string>>({});
  const [testerQueryParams, setTesterQueryParams] = useState<Record<string, string>>({});
  const [testerBody, setTesterBody] = useState("");
  
  // Interactive request body fields
  const [enabledFields, setEnabledFields] = useState<Record<string, boolean>>({});
  const [bodyFields, setBodyFields] = useState<Record<string, string>>({});

  const [testResponse, setTestResponse] = useState<{
    status: number;
    statusText: string;
    time: number;
    headers: Record<string, string>;
    body: any;
  } | null>(null);
  const [testing, setTesting] = useState(false);

  const { toast } = useToast();

  const schema = selectedEndpoint.requestBody?.content?.["application/json"]?.schema;
  const resolvedSchema = schema ? resolveSchema(schema, doc) : null;
  const schemaProperties = resolvedSchema?.properties || {};

  // Synchronize field forms -> JSON string
  const updateJsonFromFields = (
    currentEnabled: Record<string, boolean>,
    currentValues: Record<string, string>
  ) => {
    if (!resolvedSchema) return;
    const activeObj: any = {};
    Object.entries(currentEnabled).forEach(([key, enabled]) => {
      if (enabled) {
        const rawVal = currentValues[key];
        const propType = resolvedSchema.properties?.[key]?.type;
        activeObj[key] = parseRawValue(rawVal, propType);
      }
    });
    setTesterBody(JSON.stringify(activeObj, null, 2));
  };

  useEffect(() => {
    // Reinitialize params and body when selected endpoint changes
    const pathParams: Record<string, string> = {};
    selectedEndpoint.parameters?.forEach((p) => {
      if (p.in === "path") pathParams[p.name] = "";
    });
    setTesterPathParams(pathParams);

    const queryParams: Record<string, string> = {};
    selectedEndpoint.parameters?.forEach((p) => {
      if (p.in === "query") queryParams[p.name] = "";
    });
    setTesterQueryParams(queryParams);

    // Initialize fields form config
    const initialEnabled: Record<string, boolean> = {};
    const initialValues: Record<string, string> = {};

    if (resolvedSchema && resolvedSchema.type === "object") {
      const requiredFields = resolvedSchema.required || [];
      Object.entries(resolvedSchema.properties || {}).forEach(([key, val]: [string, any]) => {
        const isRequired = requiredFields.includes(key);
        const isNullable = val.nullable === true;
        // Optional or nullable fields are disabled by default
        const enabled = isRequired && !isNullable;
        initialEnabled[key] = enabled;

        let valStr = "";
        if (val.type === "string") {
          if (val.format === "date-time") {
            valStr = new Date().toISOString();
          } else {
            valStr = val.example || "";
          }
        } else if (val.type === "number" || val.type === "integer") {
          valStr = String(val.example || 0);
        } else if (val.type === "boolean") {
          valStr = String(val.example || false);
        } else if (val.type === "array") {
          valStr = "[]";
        } else {
          valStr = "";
        }
        initialValues[key] = valStr;
      });
    }

    setEnabledFields(initialEnabled);
    setBodyFields(initialValues);

    if (selectedEndpoint.requestBody) {
      // Build starting JSON containing only required & non-nullable fields
      const activeObj: any = {};
      Object.entries(initialEnabled).forEach(([key, enabled]) => {
        if (enabled) {
          const rawVal = initialValues[key];
          const propType = resolvedSchema?.properties?.[key]?.type;
          activeObj[key] = parseRawValue(rawVal, propType);
        }
      });
      setTesterBody(JSON.stringify(activeObj, null, 2));
    } else {
      setTesterBody("");
    }

    setTestResponse(null);
  }, [selectedEndpoint, doc]);

  // Handle direct modifications in the JSON text area with backward sync to input controls
  const handleJsonChange = (val: string) => {
    setTesterBody(val);
    try {
      const parsed = JSON.parse(val);
      if (parsed && typeof parsed === "object") {
        const nextEnabled = { ...enabledFields };
        const nextValues = { ...bodyFields };

        Object.keys(schemaProperties).forEach((key) => {
          if (key in parsed) {
            nextEnabled[key] = true;
            const parsedVal = parsed[key];
            nextValues[key] = typeof parsedVal === "object" ? JSON.stringify(parsedVal) : String(parsedVal);
          } else {
            nextEnabled[key] = false;
          }
        });

        setEnabledFields(nextEnabled);
        setBodyFields(nextValues);
      }
    } catch {
      // Ignore parsing errors while user is actively typing in the JSON box
    }
  };

  const handleToggleField = (key: string) => {
    const nextEnabled = {
      ...enabledFields,
      [key]: !enabledFields[key],
    };
    setEnabledFields(nextEnabled);
    updateJsonFromFields(nextEnabled, bodyFields);
  };

  const handleFieldChange = (key: string, val: string) => {
    const nextValues = {
      ...bodyFields,
      [key]: val,
    };
    setBodyFields(nextValues);

    // Auto-enable when typing
    let nextEnabled = enabledFields;
    if (!enabledFields[key]) {
      nextEnabled = {
        ...enabledFields,
        [key]: true,
      };
      setEnabledFields(nextEnabled);
    }

    updateJsonFromFields(nextEnabled, nextValues);
  };

  const executeRequest = async () => {
    setTesting(true);
    setTestResponse(null);
    const start = performance.now();

    try {
      // Build URL
      let url = `${apiServer}${selectedEndpoint.path}`;
      Object.entries(testerPathParams).forEach(([key, val]) => {
        url = url.replace(`{${key}}`, val || `:${key}`);
      });

      const qParams = new URLSearchParams();
      Object.entries(testerQueryParams).forEach(([key, val]) => {
        if (val) qParams.append(key, val);
      });
      const qStr = qParams.toString();
      if (qStr) url += `?${qStr}`;

      // Build Headers
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (bearerToken) {
        headers["Authorization"] = `Bearer ${bearerToken}`;
      }

      // Build Fetch Request
      const options: RequestInit = {
        method: selectedEndpoint.method.toUpperCase(),
        headers,
      };

      if (["post", "put", "patch", "delete"].includes(selectedEndpoint.method) && testerBody) {
        options.body = testerBody;
      }

      const response = await fetch(url, options);
      const end = performance.now();
      const time = Math.round(end - start);

      const respHeaders: Record<string, string> = {};
      response.headers.forEach((v, k) => {
        respHeaders[k] = v;
      });

      let body: any = null;
      const text = await response.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = text;
      }

      setTestResponse({
        status: response.status,
        statusText: response.statusText,
        time,
        headers: respHeaders,
        body,
      });
      toast("API Request Executed", "success");
    } catch (err: any) {
      console.error(err);
      const end = performance.now();
      setTestResponse({
        status: 0,
        statusText: "Error",
        time: Math.round(end - start),
        headers: {},
        body: err.message || "Failed to make request",
      });
      toast("API Request Failed", "error");
    } finally {
      setTesting(false);
    }
  };

  return (
    <section
      style={{
        width: "480px",
        backgroundColor: "var(--color-bg-raised)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      {/* Console Header */}
      <div
        style={{
          padding: "20px 24px",
          borderBottom: "1px solid var(--color-border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "between",
        }}
      >
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, letterSpacing: "-0.01em" }}>
          API Console
        </h3>
      </div>

      {/* Console Inputs (Scrollable) */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Path Params Inputs */}
        {Object.keys(testerPathParams).length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-secondary)" }}>
              PATH PARAMETERS
            </div>
            {Object.keys(testerPathParams).map((paramName) => (
              <Input
                key={paramName}
                label={paramName}
                value={testerPathParams[paramName]}
                onChange={(e) =>
                  setTesterPathParams((prev) => ({
                    ...prev,
                    [paramName]: e.target.value,
                  }))
                }
                style={{ height: "36px", padding: "8px 12px" }}
              />
            ))}
          </div>
        )}

        {/* Query Params Inputs */}
        {Object.keys(testerQueryParams).length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-secondary)" }}>
              QUERY PARAMETERS
            </div>
            {Object.keys(testerQueryParams).map((paramName) => (
              <Input
                key={paramName}
                label={paramName}
                value={testerQueryParams[paramName]}
                onChange={(e) =>
                  setTesterQueryParams((prev) => ({
                    ...prev,
                    [paramName]: e.target.value,
                  }))
                }
                style={{ height: "36px", padding: "8px 12px" }}
              />
            ))}
          </div>
        )}

        {/* JSON Request Body Textarea */}
        {selectedEndpoint.requestBody && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-secondary)" }}>
                REQUEST BODY (JSON)
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const schema = selectedEndpoint.requestBody?.content?.["application/json"]?.schema;
                  if (schema) {
                    setTesterBody(generateMockJson(schema, doc));
                  }
                }}
                style={{ height: "24px", padding: "0 6px", fontSize: "0.75rem" }}
              >
                Reset
              </Button>
            </div>
            <textarea
              value={testerBody}
              onChange={(e) => handleJsonChange(e.target.value)}
              style={{
                width: "100%",
                height: "180px",
                backgroundColor: "var(--color-bg-surface)",
                border: "1px solid var(--color-border-subtle)",
                borderRadius: "var(--radius-md)",
                color: "var(--color-text-primary)",
                padding: "12px",
                fontFamily: "var(--font-mono)",
                fontSize: "0.85rem",
                resize: "vertical",
                outline: "none",
                lineHeight: "1.4",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "var(--color-accent)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "var(--color-border-subtle)";
              }}
            />

            {/* Interactive Request Body Fields Form */}
            {Object.keys(schemaProperties).length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  borderTop: "1px solid var(--color-border-subtle)",
                  paddingTop: "16px",
                  marginTop: "8px",
                }}
              >
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-secondary)" }}>
                  BODY PARAMETERS FORM
                </div>
                {Object.entries(schemaProperties).map(([key, propObj]: [string, any]) => {
                  const isRequired = resolvedSchema?.required?.includes(key);
                  const isEnabled = !!enabledFields[key];
                  const value = bodyFields[key] || "";

                  return (
                    <div
                      key={key}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        padding: "10px",
                        borderRadius: "var(--radius-sm)",
                        backgroundColor: "var(--color-bg-surface)",
                        border: "1px solid var(--color-border-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            cursor: "pointer",
                            userSelect: "none",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={() => handleToggleField(key)}
                            style={{
                              width: "14px",
                              height: "14px",
                              accentColor: "var(--color-accent)",
                              cursor: "pointer",
                            }}
                          />
                          <span
                            style={{
                              fontSize: "0.8rem",
                              fontFamily: "var(--font-display)",
                              fontWeight: 600,
                              color: isEnabled ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                            }}
                          >
                            {key}
                          </span>
                          {isRequired && (
                            <span style={{ fontSize: "0.65rem", color: "var(--color-danger)", fontWeight: 600 }}>
                              required
                            </span>
                          )}
                        </label>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            color: "var(--color-text-muted)",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {propObj.type || "string"}
                        </span>
                      </div>

                      <Input
                        disabled={!isEnabled}
                        value={value}
                        placeholder={propObj.description || `Enter ${key}`}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        style={{ height: "32px", padding: "6px 10px", fontSize: "0.8rem" }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <Button onClick={executeRequest} loading={testing} style={{ width: "100%", marginTop: "8px" }}>
          Send Request
        </Button>

        {/* Execution Response Box */}
        {testResponse && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-text-secondary)" }}>
                RESPONSE
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)" }}>
                {testResponse.time} ms
              </span>
            </div>

            <Card
              style={{
                padding: "16px",
                borderLeft: `4px solid ${
                  testResponse.status >= 200 && testResponse.status < 300
                    ? "var(--color-success)"
                    : "var(--color-danger)"
                }`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <Badge variant={testResponse.status >= 200 && testResponse.status < 300 ? "success" : "danger"}>
                  {testResponse.status}
                </Badge>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--color-text-primary)" }}>
                  {testResponse.statusText}
                </span>
              </div>

              <div style={{ position: "relative" }}>
                <pre
                  style={{
                    margin: 0,
                    padding: "12px",
                    backgroundColor: "var(--color-bg-surface)",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "0.8rem",
                    fontFamily: "var(--font-mono)",
                    overflowX: "auto",
                    maxHeight: "300px",
                    color: "var(--color-text-primary)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-all",
                  }}
                >
                  {typeof testResponse.body === "object"
                    ? JSON.stringify(testResponse.body, null, 2)
                    : String(testResponse.body)}
                </pre>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(
                      typeof testResponse.body === "object"
                        ? JSON.stringify(testResponse.body, null, 2)
                        : String(testResponse.body),
                      "Response copied"
                    )
                  }
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "6px",
                    height: "24px",
                    padding: "0 6px",
                    fontSize: "0.75rem",
                    backgroundColor: "var(--color-bg-overlay)",
                  }}
                >
                  Copy
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
