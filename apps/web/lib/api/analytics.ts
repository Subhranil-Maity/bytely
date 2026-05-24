import { request } from "./client";
import type { AnalyticsResponceDto } from "@repo/dto/analytics/analytics";

export const analyticsApi = {
  getAnalytics: (slug: string, token: string) =>
    request<AnalyticsResponceDto>(`/shortlinkanalytics/${slug}`, { token }),
};
