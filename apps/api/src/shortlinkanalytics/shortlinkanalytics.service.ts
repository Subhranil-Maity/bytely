import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { SHORT_ANALYTICS_QUEUE, TRACK_SHORT_LINK_CLICK } from './constants';
import { PreAnalytics, ShortAnalyticsQueueData } from './utils';

import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import geoip from 'geoip-lite';
import { REDIS_CACHE } from 'src/redis/redis.provider';
import Redis from 'ioredis';
import { ShortAnalyticsKey } from 'src/redis/cache-keys';
import { ShortAnalyticsCachableObject } from './cache';
import { ApiReturnDataPromise, LinkNotFoundResponse, sucessResponse } from 'src/response.interceptor';
import { AnalyticsResponceDto } from './dto/analytics.dto';
import { analyticsResponceDtoSchema } from '@repo/dto/analytics/analytics';
import { PrismaService } from 'src/prisma/prisma.service';
import { CacheService } from 'src/redis/cache.service';
import { mockAnalyticsResponse } from './mock';


/**
 * Lightweight extraction for request lifecycle
 * Use this BEFORE queueing
 */
export function getPreAnalytics(
    req: Request,
    slug: string,
): PreAnalytics {
    const forwarded = req.headers['x-forwarded-for'];

    const ip = Array.isArray(forwarded)
        ? forwarded[0]
        : forwarded?.split(',')[0]?.trim() ||
        req.ip ||
        '';

    return {
        slug,

        ip,

        userAgent:
            req.headers['user-agent'] || '',

        language:
            req.headers['accept-language'] || null,

        referrer:
            req.headers['referer'] || null,
    };
}

/**
 * Heavy analytics enrichment
 * Use this INSIDE BullMQ worker
 */
export function generateAnalytic(
    data: PreAnalytics,
): ShortAnalyticsQueueData {
    // Parse user agent
    const parser = new UAParser(data.userAgent);

    const ua = parser.getResult();

    // Geo lookup
    const geo = geoip.lookup(data.ip);

    return {
        slug: data.slug,

        ip: data.ip,

        country: geo?.country || null,
        city: geo?.city || null,
        timezone: geo?.timezone || null,

        deviceType:
            ua.device.type || 'desktop',

        deviceModel:
            ua.device.model || null,

        os:
            ua.os.name || null,

        osVersion:
            ua.os.version || null,

        browser:
            ua.browser.name || null,
        browserVersion: ua.browser.version || null,

        language: data.language,

        userAgent: data.userAgent,

        referrer: data.referrer,
    };
}
@Injectable()
export class ShortLinkAnalyticsService {
    async getAnalytics(id: number, slug: string): ApiReturnDataPromise<AnalyticsResponceDto> {
        if (slug.startsWith('__mock__')) {
            return sucessResponse(mockAnalyticsResponse);
        }
        const cacheKey = ShortAnalyticsKey.build(String(id), slug);
        let cached: AnalyticsResponceDto | null = null;
        try {
            cached = await this.cacheService.get<AnalyticsResponceDto>(cacheKey);
            if (cached) {
                this.logger.debug(`cache Hit for slug ${slug}`);
                return sucessResponse(
                    analyticsResponceDtoSchema.parse(cached)
                );
            }
        } catch (err) {
            this.logger.error(`Failed to parse analytics from cache for slug: ${slug}`, err);
        }
        const link = await this.prisma.shortMapping.findUnique({
            where: {
                shortCode: slug,
                userId: id,
            },
        });
        if (!link) {
            return LinkNotFoundResponse;
        }
        this.logger.debug(`cache miss for slug ${slug}`);
        const analytics = await this.prisma.shortLinkAnalytics.findMany({
            where: {
                shortMappingId: link.id,
            }
        });
        if (!analytics) {
            return sucessResponse(
                analyticsResponceDtoSchema.parse({})
            )
        }
        if (analytics.length < 0) {
            return sucessResponse(
                analyticsResponceDtoSchema.parse({})
            )
        }
        const agrigatedResult = compileAnalyticsResult(analytics);
        try {
            this.logger.debug(`caching for slug ${slug}`);
            await this.cacheService.set(cacheKey, agrigatedResult, 60 * 10);
        } catch (err) {
            this.logger.error(`Failed to set analytics in cache for slug: ${slug}`, err);
        }
        return sucessResponse(
            analyticsResponceDtoSchema.parse(agrigatedResult)
        );
    }


    constructor(
        @InjectQueue(SHORT_ANALYTICS_QUEUE)
        private analyticsQueue: Queue,
        private cacheService: CacheService,
        private prisma: PrismaService
    ) { }
    private readonly logger = new Logger(ShortLinkAnalyticsService.name);

    /**
     * Pushes a new request click event payload to the BullMQ worker queue.
     * @param data - The request pre-analytics information (IP, User-Agent, Referrer, etc.)
     */
    async trackShortLinkClick(data: PreAnalytics) {
        await this.analyticsQueue.add(
            TRACK_SHORT_LINK_CLICK,
            data,
            {
                removeOnComplete: 1000,
                removeOnFail: 5000,
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000,
                },
            },
        );
    }
}
type AnalyticsRow = {
    id: number;
    country: string | null;
    city: string | null;
    referrer: string | null;
    browser: string | null;
    os: string | null;
    deviceType: string | null;
    deviceModel: string | null;
    language: string | null;
    timezone: string | null;
    shortMappingId: number;
    timestamp: Date;
    ip: string | null;
    userAgent: string | null;
    osVersion: string | null;
    browserVersion: string | null;
};

/**
 * Aggregates a list of raw DB analytics rows into structured counts (devices, browsers, geolocations, etc.).
 * @param analytics - The raw analytics records from database.
 * @returns The compiled statistics ready to be returned as DTO.
 */
export function compileAnalyticsResult(analytics: AnalyticsRow[]) {
    const geoMap = new Map<string, number>();
    const refMap = new Map<string, number>();
    const browserMap = new Map<string, number>();
    const osMap = new Map<string, number>();
    const deviceMap = new Map<string, number>();
    const langMap = new Map<string, number>();
    const tzMap = new Map<string, number>();
    const uniqueIps = new Set<string>();

    for (const curr of analytics) {
        if (curr.ip) uniqueIps.add(curr.ip);

        // GEO
        const geoKey = `${curr.country ?? 'unknown'}|${curr.city ?? 'unknown'}`;
        geoMap.set(geoKey, (geoMap.get(geoKey) ?? 0) + 1);

        // REFERRER
        const refKey = curr.referrer ?? 'direct';
        refMap.set(refKey, (refMap.get(refKey) ?? 0) + 1);

        // BROWSER
        const browserKey = curr.browser ?? 'unknown';
        browserMap.set(browserKey, (browserMap.get(browserKey) ?? 0) + 1);

        // OS
        const osKey = curr.os ?? 'unknown';
        osMap.set(osKey, (osMap.get(osKey) ?? 0) + 1);

        // DEVICE
        const deviceKey = `${curr.deviceType ?? 'unknown'}|${curr.deviceModel ?? 'unknown'}`;
        deviceMap.set(deviceKey, (deviceMap.get(deviceKey) ?? 0) + 1);

        // LANGUAGE
        const langKey = curr.language ?? 'unknown';
        langMap.set(langKey, (langMap.get(langKey) ?? 0) + 1);

        // TIMEZONE
        const tzKey = curr.timezone ?? 'unknown';
        tzMap.set(tzKey, (tzMap.get(tzKey) ?? 0) + 1);
    }

    return {
        totalClicks: analytics.length,
        totalUniqueClicks: uniqueIps.size,

        GeoClickRecord: [...geoMap.entries()].map(([key, clicks]) => {
            const [country, city] = key.split('|');
            return { country, city, clicks };
        }),

        ReferrerClickRecord: [...refMap.entries()].map(([referrer, clicks]) => ({
            referrer,
            clicks,
        })),

        BrowserClickRecord: [...browserMap.entries()].map(([browser, clicks]) => ({
            browser,
            clicks,
        })),

        OsClickRecord: [...osMap.entries()].map(([os, clicks]) => ({
            os,
            clicks,
        })),

        DeviceClickRecord: [...deviceMap.entries()].map(([key, clicks]) => {
            const [deviceType, deviceModel] = key.split('|');
            return { deviceType, deviceModel, clicks };
        }),

        LanguageClickRecord: [...langMap.entries()].map(([language, clicks]) => ({
            language,
            clicks,
        })),

        TimeZoneClinkRecord: [...tzMap.entries()].map(([timezone, clicks]) => ({
            timezone,
            clicks,
        })),
    };
}
