import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { QueueEvents } from 'bullmq';
import { SHORT_ANALYTICS_QUEUE } from './constants';

@Injectable()
export class ShortLinkAnalyticsEvents implements OnModuleInit {
    private queueEvents: QueueEvents;
    private readonly logger = new Logger(ShortLinkAnalyticsEvents.name);
    onModuleInit() {
        this.queueEvents = new QueueEvents(SHORT_ANALYTICS_QUEUE, {
            connection: {
                host: process.env.REDIS_HOST,
                port: Number(process.env.REDIS_PORT) || 6379,
            },
        });

        this.queueEvents.on('failed', ({ jobId, failedReason }) => {
            this.logger.error(
                `JOB FAILED: ${jobId}`,
                failedReason,
            );
        });
    }
}