import {z} from "zod";

export const analyticsResponceDtoSchema = z.object({
    totalClicks: z.number().describe("Total Number Of Clicks").default(0),
    totalUniqueClicks: z.number().describe("Total Number Of Unique Clicks").default(0),
    GeoClickRecord: z.array(z.object({
        country: z.string().nullable().describe("Country Name"),
        city: z.string().nullable().describe("City Name"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    ReferrerClickRecord: z.array(z.object({
        referrer: z.string().nullable().describe("Referrer Url"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    BrowserClickRecord: z.array(z.object({
        browser: z.string().nullable().describe("Browser Name"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    OsClickRecord: z.array(z.object({
        os: z.string().nullable().describe("OS Name"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    DeviceClickRecord: z.array(z.object({
        deviceType: z.string().nullable().describe("Device Type"),
        deviceModel: z.string().nullable().describe("Device Model"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    LanguageClickRecord: z.array(z.object({
        language: z.string().nullable().describe("Language"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),
    TimeZoneClinkRecord: z.array(z.object({
        timezone: z.string().nullable().describe("TimeZone"),
        clicks: z.number().default(0).describe("Number Of Clicks"),
    })).default([]),    
});

export type AnalyticsResponceDto = z.infer<typeof analyticsResponceDtoSchema>;
