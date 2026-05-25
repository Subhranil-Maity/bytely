import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/auth.controller';
import type { AbstructUser } from 'src/auth/auth.service';
import type { ApiReturnDataPromise } from 'src/response.interceptor';
import { AnalyticsResponceDto } from './dto/analytics.dto';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';
import { RateLimit } from 'src/decorators/rate-limit.decorator';

@Controller('shortlinkanalytics')
@RateLimit({
    limit: 500,
    ttlSeconds: 60,
})
export class ShortlinkanalyticsController {
    constructor(private readonly shortlinkanalyticsService: ShortLinkAnalyticsService) { }
    @Get(":slug")
    @UseGuards(JwtAuthGuard)
    async getAnalytics(
        @GetUser() user: AbstructUser,
        @Param("slug") slug: string,
    ): ApiReturnDataPromise<AnalyticsResponceDto> {
        console.log(user, slug);
        return await this.shortlinkanalyticsService.getAnalytics(user.id, slug);
    }
}
