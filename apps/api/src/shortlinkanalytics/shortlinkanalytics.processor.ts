import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { PreAnalytics } from './utils';
import { Logger } from '@nestjs/common';
import { TRACK_SHORT_LINK_CLICK, SHORT_ANALYTICS_QUEUE } from './constants';
import { generateAnalytic } from './shortlinkanalytics.service';

@Processor(SHORT_ANALYTICS_QUEUE)
export class ShortLinkAnalyticsProcessor extends WorkerHost {
    constructor(private prisma: PrismaService) {
        super();
    }
    private readonly logger = new Logger("ShortLinkAnalyticsProcessor");

    async process(job: Job<any>): Promise<void> {
        switch (job.name) {
            case TRACK_SHORT_LINK_CLICK:
                await this.handleTrackClick(job.data);
                break;
        }
    }

    private async handleTrackClick(data: PreAnalytics) {
        const maping = await this.prisma.shortMapping.findUnique({
            where: {
                shortCode: data.slug,
            },
        });
        if (!maping) {
            this.logger.error(`Short mapping not found for slug: ${data.slug}`);
            return;
        }
        const procesedData = generateAnalytic(data);
        this.logger.log(`Tracked click for slug: ${data.slug}`);
        const analytics = await this.prisma.shortLinkAnalytics.create({
            data: {
                shortMappingId: maping.id,
                ip: procesedData.ip,
                userAgent: procesedData.userAgent,
                referrer: procesedData.referrer,
                country: procesedData.country,
                city: procesedData.city,
                timezone: procesedData.timezone,
                deviceType: procesedData.deviceType,
                deviceModel: procesedData.deviceModel,
                os: procesedData.os,
                osVersion: procesedData.osVersion,
                browser: procesedData.browser,
                browserVersion: procesedData.browserVersion,
                language: procesedData.language
            },
        });
        if (!analytics) {
            this.logger.error(`Failed to create analytics for slug: ${data.slug}`);
            return;
        }
    }
}