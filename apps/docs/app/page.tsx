"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { ToastProvider, useToast } from "@repo/ui/toast";
import { Sidebar } from "./components/Sidebar";
import { DocDetails } from "./components/DocDetails";
import { ConsolePlayground } from "./components/ConsolePlayground";
import { SwaggerDoc, Endpoint } from "./types";

function ApiDocsDashboard() {
  const [doc, setDoc] = useState<SwaggerDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint | null>(null);
  const [apiServer, setApiServer] = useState("http://localhost:3000");
  const [bearerToken, setBearerToken] = useState("");

  const { toast } = useToast();

  useEffect(() => {
    // Load auth token if present
    const savedToken = localStorage.getItem("bytely_docs_token");
    if (savedToken) setBearerToken(savedToken);

    fetch("/swagger.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load swagger.json");
        return res.json();
      })
      .then((data: SwaggerDoc) => {
        setDoc(data);
        setLoading(false);

        // Select first endpoint by default
        const paths = Object.entries(data.paths);
        if (paths.length > 0) {
          const firstPathEntry = paths[0];
          if (firstPathEntry) {
            const [path, pathObj] = firstPathEntry;
            const methods = Object.entries(pathObj);
            const firstMethodEntry = methods[0];
            if (firstMethodEntry) {
              const [method, methodObj] = firstMethodEntry;
              const endpoint: Endpoint = {
                path,
                method: method as any,
                ...methodObj,
              };
              setSelectedEndpoint(endpoint);
            }
          }
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleSelectEndpoint = (path: string, method: string, details: any) => {
    setSelectedEndpoint({
      path,
      method: method as any,
      ...details,
    });
  };

  const copyToClipboard = (text: string, message = "Copied to clipboard") => {
    navigator.clipboard.writeText(text);
    toast(message, "success");
  };

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "var(--color-bg-base)",
          color: "var(--color-text-primary)",
          gap: "16px",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            border: "3px solid var(--color-border-default)",
            borderTopColor: "var(--color-accent)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <span style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>
          Loading API Specifications...
        </span>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "var(--color-bg-base)",
          color: "var(--color-text-primary)",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <Card style={{ maxWidth: "420px", width: "100%", padding: "24px" }}>
          <h2 style={{ color: "var(--color-danger)", marginBottom: "12px" }}>
            Failed to load Documentation
          </h2>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>
            {error}
          </p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "var(--color-bg-base)",
        color: "var(--color-text-primary)",
        fontFamily: "var(--font-display)",
      }}
    >
      <Sidebar
        doc={doc}
        selectedEndpoint={selectedEndpoint}
        onSelectEndpoint={handleSelectEndpoint}
        apiServer={apiServer}
        onChangeApiServer={setApiServer}
        bearerToken={bearerToken}
        onChangeBearerToken={setBearerToken}
      />

      {selectedEndpoint && (
        <main style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          <DocDetails doc={doc} selectedEndpoint={selectedEndpoint} copyToClipboard={copyToClipboard} />
          <ConsolePlayground
            doc={doc}
            selectedEndpoint={selectedEndpoint}
            apiServer={apiServer}
            bearerToken={bearerToken}
            copyToClipboard={copyToClipboard}
          />
        </main>
      )}
    </div>
  );
}

export default function ApiDocsPage() {
  return (
    <ToastProvider>
      <ApiDocsDashboard />
    </ToastProvider>
  );
}