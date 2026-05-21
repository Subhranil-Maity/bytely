import { request } from "./client";

export interface CreateLinkPayload {
  redirectUrl: string;
  expiresAt?: string;
  maxVisits?: number;
  password?: string;
  customAlias?: string;
}

export interface LinkRecord {
  id: number;
  shortCode: string;
  redirectUrl: string;
  expiration: string | null;
  passwordHash: string | null;
  maxVisits: number | null;
  visitCount: number;
  createdAt: string;
  lastUsedAt: string | null;
  userId: number | null;
}

export interface CreateLinkResponse {
  slug: string;
  redirectUrl: string;
  expiresAt?: string;
}

export const linksApi = {
  create: (data: CreateLinkPayload, token?: string | null) =>
    request<CreateLinkResponse>("/shorten", {
      method: "POST",
      body: data,
      token,
    }),

  getAll: (token: string) =>
    request<LinkRecord[]>("/shorten/all", { token }),

  delete: (slug: string, token: string) =>
    request<{ message: string }>(`/shorten/${slug}`, {
      method: "DELETE",
      token,
    }),

  update: (slug: string, data: CreateLinkPayload, token: string) =>
    request<LinkRecord>(`/shorten/${slug}`, {
      method: "PUT",
      body: data,
      token,
    }),

  checkAlias: (slug: string, token: string) =>
    request<{ isAvailable: boolean }>(`/shorten/customAliasAvailable/${slug}`, {
      token,
    }),
};
