import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/auth.controller';
import type { AbstructUser } from 'src/auth/auth.service';
import type { ApiReturnDataPromise } from 'src/response.interceptor';
import { AnalyticsResponceDto } from './dto/analytics.dto';
import { ShortLinkAnalyticsService } from './shortlinkanalytics.service';
import { RateLimit } from 'src/decorators/rate-limit.decorator';

/**
 * Controller handling endpoints for retrieving shortened URL click analytics.
 */
@Controller('shortlinkanalytics')
@RateLimit({
    limit: 500,
    ttlSeconds: 60,
})
export class ShortlinkanalyticsController {
    constructor(private readonly shortlinkanalyticsService: ShortLinkAnalyticsService) { }

    /**
     * Retrieves aggregated click analytics for a specific shortened link.
     * @param user - The authenticated user requesting analytics.
     * @param slug - The shortened link's code.
     * @returns Aggregated analytics data including device types, browsers, geolocation records, etc.
     */
    @Get(":slug")
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse({ type: AnalyticsResponceDto })
    async getAnalytics(
        @GetUser() user: AbstructUser,
        @Param("slug") slug: string,
    ): ApiReturnDataPromise<AnalyticsResponceDto> {
        console.log(user, slug);
        return await this.shortlinkanalyticsService.getAnalytics(user.id, slug);
    }
}
