import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { SHORT_ANALYTICS_QUEUE, TRACK_SHORT_LINK_CLICK } from './constants';
import { PreAnalytics, ShortAnalyticsQueueData } from './utils';

import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import geoip from 'geoip-lite';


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
    constructor(
        @InjectQueue(SHORT_ANALYTICS_QUEUE)
        private analyticsQueue: Queue,
    ) { }
    private readonly logger = new Logger(ShortLinkAnalyticsService.name);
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
