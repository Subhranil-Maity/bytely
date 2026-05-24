import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ShortenModule } from './shorten/shorten.module';
import { PrismaService } from './prisma/prisma.service';
import { MiddlewareConsumer } from '@nestjs/common';
import { LoggerMiddleware } from './logger.middleware';
import { BullModule } from '@nestjs/bullmq';
import { ShortLinkAnalyticsModule } from './shortlinkanalytics/shortlinkanalytics.module';
import { CacheModule } from './redis/cache.module';
/**
 * The root module of the application, importing all other feature modules.
 */
@Module({
  imports: [
    AuthModule,
    PrismaModule,
    ShortenModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || "localhost",
        port: Number(process.env.REDIS_PORT) || 6379,
      },
    }),
    ShortLinkAnalyticsModule,
    CacheModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
