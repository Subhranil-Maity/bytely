import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ShortLinkAnalyticsProcessor } from './shortlinkanalytics.processor';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SHORT_ANALYTICS_QUEUE } from './constants';
import { ShortlinkanalyticsController } from './shortlinkanalytics.controller';
import { JwtStrategy } from 'src/auth/strategies/jwt.strategy';
import { CacheModule } from 'src/redis/cache.module';




@Module({
    imports: [
        BullModule.registerQueue({
            name: SHORT_ANALYTICS_QUEUE,
        }),
        CacheModule
    ],
    providers: [ShortLinkAnalyticsProcessor, ShortLinkAnalyticsService, PrismaService, JwtStrategy],
    exports: [ShortLinkAnalyticsService],
    controllers: [ShortlinkanalyticsController],
})
export class ShortLinkAnalyticsModule { }