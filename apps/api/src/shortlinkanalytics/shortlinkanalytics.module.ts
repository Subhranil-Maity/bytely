import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ShortLinkAnalyticsProcessor } from './shortlinkanalytics.processor';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SHORT_ANALYTICS_QUEUE } from './constants';




@Module({
    imports: [
        BullModule.registerQueue({
            name: SHORT_ANALYTICS_QUEUE,
        }),
    ],
    providers: [ShortLinkAnalyticsProcessor, ShortLinkAnalyticsService, PrismaService],
    exports: [ShortLinkAnalyticsService],
})
export class ShortLinkAnalyticsModule { }