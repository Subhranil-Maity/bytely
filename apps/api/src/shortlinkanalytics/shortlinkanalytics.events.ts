import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { QueueEvents } from 'bullmq';
import { SHORT_ANALYTICS_QUEUE } from './constants';

/**
 * Service that listens to BullMQ queue events for short link analytics.
 * Logs job failures or other lifecycle events.
 */
@Injectable()
export class ShortLinkAnalyticsEvents implements OnModuleInit {
    private queueEvents: QueueEvents;
    private readonly logger = new Logger(ShortLinkAnalyticsEvents.name);

    /**
     * Initializes the QueueEvents connection and sets up listeners.
     */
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