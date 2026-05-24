export type PreAnalytics = {
  slug: string;
  ip: string;
  userAgent: string;
  language: string | null;
  referrer: string | null;
};

export type ShortAnalyticsQueueData = {
  slug: string;
  ip: string;

  country: string | null;
  city: string | null;
  timezone: string | null;

  deviceType: string | null;
  deviceModel: string | null;

  os: string | null;
  osVersion: string | null;

  browser: string | null;
  browserVersion: string | null;

  language: string | null;
  userAgent: string;

  referrer: string | null;
};
