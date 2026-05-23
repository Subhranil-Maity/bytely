import { request } from "./client";

import type { CreateLinkDto, LinkResponceDto } from "@repo/dto/shorten/createlink";
import type { VerifySlugResponseDto } from "@repo/dto/shorten/links";

export type CreateLinkPayload = CreateLinkDto;

export type LinkRecord = Omit<LinkResponceDto, "expiration" | "createdAt" | "lastUsedAt"> & {
  expiration: string | null;
  createdAt: string;
  lastUsedAt: string | null;
};

export type CreateLinkResponse = LinkRecord;

export interface PagedLinksResponse {
  skip: number;
  take: number;
  links: LinkRecord[];
  total: number;
  nextCursor: number | null;
}

export const linksApi = {
  create: (data: CreateLinkPayload, token?: string | null) =>
    request<CreateLinkResponse>("/shorten", {
      method: "POST",
      body: data,
      token,
    }),

  getLinks: (token: string, skip: number, take: number) =>
    request<PagedLinksResponse>(`/shorten/getLinks?skip=${skip}&take=${take}`, { token }),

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

  verify: (data: { slug: string; password: string }, token?: string | null) =>
    request<VerifySlugResponseDto>("/shorten/verify", {
      method: "POST",
      body: data,
      token,
    }),
};
