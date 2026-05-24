import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { LinkDto } from './dto/createlink.dto';
import { ShortenService } from './shorten.service';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/auth.controller';
import type { AbstructUser } from 'src/auth/auth.service';
import type { ApiReturnDataPromise } from 'src/response.interceptor';
import { PagedGetLinksResponseDto, VerifySlugDto } from './dto/link.dto';
import { AnalyticsResponceDto } from '../shortlinkanalytics/dto/analytics.dto';

/**
 * Controller handling endpoints for creating shortened URLs.
 */
@Controller('shorten')
export class ShortenController {
    constructor(private readonly shortenService: ShortenService) { }

    /**
     * Creates a new shortened link.
     * @param createLinkDto - Data transfer object containing the URL to shorten and options.
     * @param req - The HTTP request object, optionally containing the authenticated user.
     * @returns Details of the created shortened link.
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(OptionalJwtAuthGuard)
    async create(@Body() createLinkDto: LinkDto, @Req() req) {
        return await this.shortenService.create(createLinkDto, req.user?.userId || null);
    }

    @Delete(":slug")
    @UseGuards(JwtAuthGuard)
    async deleteShortedLink(@GetUser() user: any, @Param("slug") slug: string) {
        return await this.shortenService.delete(slug, user.userId)
    }

    @Put(":slug")
    @UseGuards(JwtAuthGuard)
    async updateShortedLink(@GetUser() user: any, @Param("slug") slug: string, @Body() updateLinkDto: LinkDto) {
        return await this.shortenService.update(slug, user.userId, updateLinkDto)
    }

    @Get("all")
    @UseGuards(JwtAuthGuard)
    async getAllLinks(@GetUser() user: AbstructUser) {
        return await this.shortenService.getAllLinks(user.id)
    }

    @Get("getLinks")
    @UseGuards(JwtAuthGuard)
    async getLinks(
        @GetUser() user: AbstructUser,
        @Query("skip") skip: string = "0",
        @Query("take") take: string = "10"
    ): ApiReturnDataPromise<PagedGetLinksResponseDto> {
        return await this.shortenService.getLinks(user.id, skip, take)
    }

    @Get('/customAliasAvailable/:slug')
    @UseGuards(JwtAuthGuard)
    async CustomAliasAvailable(@GetUser() user: any, @Param("slug") slug: string) {
        return await this.shortenService.customAliasAvailable(slug, user.userId);
    }

    @Post("verify")
    @UseGuards(OptionalJwtAuthGuard)
    async verify(@Body() body: VerifySlugDto, @GetUser() user: AbstructUser | null) {
        return await this.shortenService.verify(body, user);
    }

    
}
