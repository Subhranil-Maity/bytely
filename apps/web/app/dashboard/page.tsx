"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Badge } from "@repo/ui/badge";
import { Modal } from "@repo/ui/modal";
import { useToast } from "@repo/ui/toast";
import { useAuth } from "../../lib/hooks/use-auth";
import { linksApi, API_BASE, type LinkRecord, type CreateLinkPayload } from "../../lib/api";
import { copyToClipboard } from "../../lib/utils";


type SortKey = "createdAt" | "visitCount" | "redirectUrl" | "shortCode";
type SortDir = "asc" | "desc";

export default function DashboardPage() {
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [take, setTake] = useState(10);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null);
  const [editingLink, setEditingLink] = useState<LinkRecord | null>(null);

  // Create form
  const [newUrl, setNewUrl] = useState("");
  const [newExpires, setNewExpires] = useState("");
  const [newMaxVisits, setNewMaxVisits] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [newCustomAlias, setNewCustomAlias] = useState("");
  const [aliasAvailable, setAliasAvailable] = useState<boolean | null>(null);
  const [checkingAlias, setCheckingAlias] = useState(false);

  // Edit form
  const [editUrl, setEditUrl] = useState("");
  const [editExpires, setEditExpires] = useState("");
  const [editMaxVisits, setEditMaxVisits] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editing, setEditing] = useState(false);

  const fetchLinks = useCallback(async () => {
    if (!token) return;
    setFetching(true);
    try {
      const response = await linksApi.getLinks(token, skip, take);
      setLinks(response.links);
      setTotal(response.total);
    } catch {
      toast("Failed to load links", "error");
    } finally {
      setLoading(false);
      setFetching(false);
    }
  }, [token, toast, skip, take]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    fetchLinks();
  }, [isAuthenticated, authLoading, router, fetchLinks]);

  useEffect(() => {
    if (!newCustomAlias.trim() || !token) {
      setAliasAvailable(null);
      return;
    }

    const handler = setTimeout(async () => {
      setCheckingAlias(true);
      try {
        const res = await linksApi.checkAlias(newCustomAlias.trim(), token);
        setAliasAvailable(res.isAvailable);
      } catch {
        setAliasAvailable(null);
      } finally {
        setCheckingAlias(false);
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [newCustomAlias, token]);

  // Sort & filter
  const sortedLinks = useMemo(() => {
    let filtered = links.filter(
      (l) =>
        l.redirectUrl.toLowerCase().includes(search.toLowerCase()) ||
        l.shortCode.toLowerCase().includes(search.toLowerCase())
    );
    filtered.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "createdAt":
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "visitCount":
          cmp = a.visitCount - b.visitCount;
          break;
        case "redirectUrl":
          cmp = a.redirectUrl.localeCompare(b.redirectUrl);
          break;
        case "shortCode":
          cmp = a.shortCode.localeCompare(b.shortCode);
          break;
      }
      return sortDir === "desc" ? -cmp : cmp;
    });
    return filtered;
  }, [links, search, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const handleCreate = async () => {
    if (!newUrl.trim() || !token) return;
    if (newCustomAlias.trim() && aliasAvailable === false) {
      toast("Custom alias is not available", "error");
      return;
    }
    setCreating(true);
    try {
      const payload: CreateLinkPayload = { redirectUrl: newUrl };
      if (newExpires) payload.expiresAt = new Date(newExpires).toISOString();
      if (newMaxVisits) payload.maxVisits = parseInt(newMaxVisits);
      if (newPassword) payload.password = newPassword;
      if (newCustomAlias.trim()) payload.customAlias = newCustomAlias.trim();
      await linksApi.create(payload, token);
      toast("Link created!", "success");
      setCreateOpen(false);
      resetCreateForm();
      if (skip === 0) {
        fetchLinks();
      } else {
        setSkip(0);
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to create link", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteSlug || !token) return;
    try {
      await linksApi.delete(deleteSlug, token);
      toast("Link deleted", "success");
      setDeleteSlug(null);
      const newTotal = total - 1;
      if (skip >= newTotal && skip > 0) {
        setSkip(Math.max(0, skip - take));
      } else {
        fetchLinks();
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to delete", "error");
    }
  };

  const openEdit = (link: LinkRecord) => {
    setEditingLink(link);
    setEditUrl(link.redirectUrl);
    setEditExpires(link.expiration ? new Date(link.expiration).toISOString().slice(0, 16) : "");
    setEditMaxVisits(link.maxVisits?.toString() || "");
    setEditPassword("");
    setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editingLink || !token) return;
    setEditing(true);
    try {
      const payload: CreateLinkPayload = { redirectUrl: editUrl };
      if (editExpires) payload.expiresAt = new Date(editExpires).toISOString();
      if (editMaxVisits) payload.maxVisits = parseInt(editMaxVisits);
      if (editPassword) payload.password = editPassword;
      await linksApi.update(editingLink.shortCode, payload, token);
      toast("Link updated!", "success");
      setEditOpen(false);
      fetchLinks();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to update", "error");
    } finally {
      setEditing(false);
    }
  };

  const resetCreateForm = () => {
    setNewUrl("");
    setNewExpires("");
    setNewMaxVisits("");
    setNewPassword("");
    setNewCustomAlias("");
    setAliasAvailable(null);
    setCheckingAlias(false);
  };

  const copyLink = async (slug: string) => {
    const success = await copyToClipboard(`${API_BASE}/${slug}`);
    if (success) {
      toast("Copied to clipboard!", "success");
    } else {
      toast("Failed to copy link", "error");
    }
  };

  const getLinkStatus = (link: LinkRecord) => {
    if (link.expiration && new Date(link.expiration) < new Date()) return "expired";
    if (link.maxVisits && link.visitCount >= link.maxVisits) return "maxed";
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
            Loading your links...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1152px", margin: "0 auto", padding: "32px 16px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          marginBottom: "32px",
          animation: "fade-in 0.4s ease-out",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-text-primary)", margin: 0 }}>
            Dashboard
          </h1>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", marginTop: "6px" }}>
            <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
              {total} total link{total !== 1 ? "s" : ""} · {links.reduce((a, l) => a + l.visitCount, 0)} visit{links.reduce((a, l) => a + l.visitCount, 0) !== 1 ? "s" : ""} on this page
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "0.75rem",
                color: "var(--color-text-muted)",
                backgroundColor: "var(--color-bg-surface)",
                padding: "2px 8px",
                borderRadius: "999px",
                border: "1px solid var(--color-border-subtle)",
              }}
            >
              <span
                style={{
                  width: "5px",
                  height: "5px",
                  borderRadius: "50%",
                  backgroundColor: "var(--color-warning)",
                  animation: "pulse 2s infinite",
                }}
              />
              The Data here Updates Every 10 Mins
            </span>
          </div>
        </div>
        <Button
          variant="primary"
          onClick={() => setCreateOpen(true)}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }
        >
          New Link
        </Button>
      </div>

      {/* Search & Sort bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
          animation: "slide-up 0.5s ease-out 0.1s both",
        }}
      >
        <div style={{ flex: 1, minWidth: "200px" }}>
          <Input
            placeholder="Search links..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
          />
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {(
            [
              { key: "createdAt", label: "Date" },
              { key: "visitCount", label: "Visits" },
              { key: "shortCode", label: "Slug" },
            ] as { key: SortKey; label: string }[]
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => toggleSort(key)}
              style={{
                padding: "8px 12px",
                fontSize: "0.75rem",
                fontWeight: 500,
                borderRadius: "var(--radius-md)",
                transition: "all 0.2s ease",
                cursor: "pointer",
                fontFamily: "inherit",
                ...(sortKey === key
                  ? {
                      backgroundColor: "rgba(59,130,246,0.1)",
                      color: "var(--color-accent)",
                      border: "1px solid rgba(59,130,246,0.3)",
                    }
                  : {
                      backgroundColor: "var(--color-bg-surface)",
                      color: "var(--color-text-secondary)",
                      border: "1px solid var(--color-border-subtle)",
                    }),
              }}
            >
              {label}
              {sortKey === key && (
                <span style={{ marginLeft: "4px" }}>{sortDir === "desc" ? "↓" : "↑"}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Links grid */}
      {sortedLinks.length === 0 ? (
        <Card padding="lg" style={{ textAlign: "center", animation: "fade-in 0.5s ease-out" }}>
          <div style={{ padding: "48px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                backgroundColor: "var(--color-bg-surface)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <p style={{ color: "var(--color-text-muted)" }}>
              {search ? "No links match your search" : "No links yet. Create your first one!"}
            </p>
          </div>
        </Card>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            opacity: fetching ? 0.6 : 1,
            transition: "opacity 0.2s ease",
            pointerEvents: fetching ? "none" : "auto",
          }}
        >
          {sortedLinks.map((link, i) => {
            const status = getLinkStatus(link);
            return (
              <Card
                key={link.id}
                hover
                padding="none"
                onClick={() => router.push(`/dashboard/details/${link.shortCode}`)}
                style={{
                  animation: `slide-up 0.4s ease-out ${Math.min(i, 7) * 0.05}s both`,
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    padding: "16px 20px",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "16px",
                  }}
                >
                  {/* Link info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
                      <a
                        href={`${API_BASE}/${link.shortCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                          color: "var(--color-accent)",
                          textDecoration: "none",
                          transition: "color 0.2s ease",
                        }}
                      >
                        /{link.shortCode}
                      </a>
                      <Badge
                        variant={
                          status === "active"
                            ? "success"
                            : status === "expired"
                              ? "danger"
                              : "warning"
                        }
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
                        fontSize: "0.875rem",
                        color: "var(--color-text-secondary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "448px",
                      }}
                    >
                      → {link.redirectUrl}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        marginTop: "8px",
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        {link.visitCount} visit{link.visitCount !== 1 ? "s" : ""}
                      </span>
                      {link.maxVisits && (
                        <span>Max: {link.maxVisits}</span>
                      )}
                      {link.expiration && (
                        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          {new Date(link.expiration).toLocaleDateString()}
                        </span>
                      )}
                      <span>
                        {new Date(link.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyLink(link.shortCode)}
                      icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      }
                    >
                      Copy
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(link)}
                      icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteSlug(link.shortCode)}
                      icon={
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      }
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination controls */}
      {total > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "24px",
            padding: "16px 20px",
            backgroundColor: "var(--color-bg-surface)",
            border: "1px solid var(--color-border-subtle)",
            borderRadius: "var(--radius-lg)",
            animation: "slide-up 0.5s ease-out 0.2s both",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
              Show
            </span>
            <select
              value={take}
              onChange={(e) => {
                const newTake = parseInt(e.target.value);
                setTake(newTake);
                setSkip(0);
              }}
              style={{
                backgroundColor: "var(--color-bg-surface)",
                color: "var(--color-text-primary)",
                border: "1px solid var(--color-border-subtle)",
                borderRadius: "var(--radius-md)",
                padding: "6px 12px",
                fontSize: "0.875rem",
                cursor: "pointer",
                outline: "none",
                transition: "border-color 0.2s ease",
              }}
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} per page
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={skip === 0 || fetching}
              onClick={() => setSkip(Math.max(0, skip - take))}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
              }
            >
              Previous
            </Button>
            <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", minWidth: "100px", textAlign: "center" }}>
              Page {Math.floor(skip / take) + 1} of {Math.max(1, Math.ceil(total / take))}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={skip + take >= total || fetching}
              onClick={() => setSkip(skip + take)}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              }
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* ── Create Modal ── */}
      <Modal
        open={createOpen}
        onClose={() => { setCreateOpen(false); resetCreateForm(); }}
        title="Create New Link"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Input
            label="Destination URL"
            placeholder="https://example.com/very-long-url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            icon={
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            }
          />
          <Input
            label="Custom Alias (optional)"
            placeholder="my-custom-slug"
            value={newCustomAlias}
            onChange={(e) => setNewCustomAlias(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ""))}
            error={
              aliasAvailable === false
                ? "This alias is already taken."
                : undefined
            }
            icon={
              checkingAlias ? (
                <div
                  style={{
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    border: "1.5px solid var(--color-accent)",
                    borderTopColor: "transparent",
                    animation: "spin 1s linear infinite",
                  }}
                />
              ) : aliasAvailable === true ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="3" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : aliasAvailable === false ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="3" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              )
            }
          />
          {aliasAvailable === true && (
            <p style={{ fontSize: "0.75rem", color: "var(--color-success)", marginTop: "-10px", paddingLeft: "2px" }}>
              ✓ Custom alias is available!
            </p>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <Input
              label="Expires at"
              type="datetime-local"
              value={newExpires}
              onChange={(e) => setNewExpires(e.target.value)}
            />
            <Input
              label="Max visits"
              type="number"
              placeholder="Unlimited"
              value={newMaxVisits}
              onChange={(e) => setNewMaxVisits(e.target.value)}
            />
          </div>
          <Input
            label="Password (optional)"
            type="password"
            placeholder="Protect this link"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "8px" }}>
            <Button variant="secondary" onClick={() => { setCreateOpen(false); resetCreateForm(); }}>
              Cancel
            </Button>
            <Button variant="primary" loading={creating} onClick={handleCreate}>
              Create Link
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Edit Modal ── */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit /${editingLink?.shortCode}`}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Input
            label="Destination URL"
            value={editUrl}
            onChange={(e) => setEditUrl(e.target.value)}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <Input
              label="Expires at"
              type="datetime-local"
              value={editExpires}
              onChange={(e) => setEditExpires(e.target.value)}
            />
            <Input
              label="Max visits"
              type="number"
              placeholder="Unlimited"
              value={editMaxVisits}
              onChange={(e) => setEditMaxVisits(e.target.value)}
            />
          </div>
          <Input
            label="New Password (optional)"
            type="password"
            placeholder="Leave empty to keep existing"
            value={editPassword}
            onChange={(e) => setEditPassword(e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "8px" }}>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={editing} onClick={handleEdit}>
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirmation ── */}
      <Modal
        open={!!deleteSlug}
        onClose={() => setDeleteSlug(null)}
        title="Delete Link"
        maxWidth="400px"
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              backgroundColor: "rgba(248,113,113,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="2" strokeLinecap="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </div>
          <p style={{ color: "var(--color-text-secondary)", marginBottom: "24px" }}>
            Are you sure you want to delete{" "}
            <span
              style={{
                fontFamily: "var(--font-mono)",
                color: "var(--color-text-primary)",
                fontWeight: 500,
              }}
            >
              /{deleteSlug}
            </span>
            ? This action cannot be undone.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
            <Button variant="secondary" onClick={() => setDeleteSlug(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
