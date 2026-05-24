export const mockAnalyticsResponse = {
  totalClicks: 1287,
  totalUniqueClicks: 842,

  GeoClickRecord: [
    { country: "India", city: "Kolkata", clicks: 320 },
    { country: "India", city: "Bengaluru", clicks: 210 },
    { country: "United States", city: "New York", clicks: 180 },
    { country: "Germany", city: "Berlin", clicks: 95 },
    { country: "United Kingdom", city: "London", clicks: 140 },
  ],

  ReferrerClickRecord: [
    { referrer: "direct", clicks: 400 },
    { referrer: "https://google.com", clicks: 520 },
    { referrer: "https://twitter.com", clicks: 210 },
    { referrer: "https://linkedin.com", clicks: 95 },
    { referrer: "https://github.com", clicks: 62 },
  ],

  BrowserClickRecord: [
    { browser: "Chrome", clicks: 780 },
    { browser: "Safari", clicks: 260 },
    { browser: "Firefox", clicks: 120 },
    { browser: "Edge", clicks: 90 },
    { browser: "Other", clicks: 37 },
  ],

  OsClickRecord: [
    { os: "Windows", clicks: 520 },
    { os: "macOS", clicks: 310 },
    { os: "Android", clicks: 290 },
    { os: "iOS", clicks: 150 },
    { os: "Linux", clicks: 17 },
  ],

  DeviceClickRecord: [
    { deviceType: "desktop", deviceModel: "unknown", clicks: 610 },
    { deviceType: "mobile", deviceModel: "iPhone 13", clicks: 180 },
    { deviceType: "mobile", deviceModel: "Pixel 7", clicks: 210 },
    { deviceType: "tablet", deviceModel: "iPad Pro", clicks: 120 },
    { deviceType: "desktop", deviceModel: "MacBook Pro", clicks: 167 },
  ],

  LanguageClickRecord: [
    { language: "en", clicks: 650 },
    { language: "hi", clicks: 220 },
    { language: "de", clicks: 120 },
    { language: "fr", clicks: 85 },
    { language: "es", clicks: 75 },
  ],

  TimeZoneClinkRecord: [
    { timezone: "Asia/Kolkata", clicks: 430 },
    { timezone: "America/New_York", clicks: 260 },
    { timezone: "Europe/Berlin", clicks: 180 },
    { timezone: "Europe/London", clicks: 140 },
    { timezone: "Asia/Tokyo", clicks: 90 },
  ],
};