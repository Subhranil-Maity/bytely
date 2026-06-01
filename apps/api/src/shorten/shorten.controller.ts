import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse } from '@nestjs/swagger';
import { LinkDto, LinkResponceDto } from './dto/createlink.dto';
import { ShortenService } from './shorten.service';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/auth.controller';
import type { AbstructUser } from 'src/auth/auth.service';
import type { ApiReturnDataPromise } from 'src/response.interceptor';
import { PagedGetLinksResponseDto, VerifySlugDto, VerifySlugResponseDto } from './dto/link.dto';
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
    @ApiCreatedResponse({ type: LinkResponceDto })
    async create(@Body() createLinkDto: LinkDto, @Req() req) {
        return await this.shortenService.create(createLinkDto, req.user?.id || null);
    }

    /**
     * Deletes a shortened link.
     * @param user - The authenticated user.
     * @param slug - The short slug of the link to delete.
     * @returns A response indicating success or failure.
     */
    @Delete(":slug")
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse()
    async deleteShortedLink(@GetUser() user: any, @Param("slug") slug: string) {
        return await this.shortenService.delete(slug, user.id)
    }

    /**
     * Updates an existing shortened link.
     * @param user - The authenticated user.
     * @param slug - The short slug of the link to update.
     * @param updateLinkDto - The new configuration data for the link.
     * @returns Details of the updated shortened link.
     */
    @Put(":slug")
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse({ type: LinkResponceDto })
    async updateShortedLink(@GetUser() user: any, @Param("slug") slug: string, @Body() updateLinkDto: LinkDto) {
        return await this.shortenService.update(slug, user.id, updateLinkDto)
    }

    /**
     * Retrieves all shortened links owned by the authenticated user.
     * @param user - The authenticated user.
     * @returns An array of shortened link objects.
     */
    @Get("all")
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse({ type: LinkResponceDto, isArray: true })
    async getAllLinks(@GetUser() user: AbstructUser) {
        return await this.shortenService.getAllLinks(user.id)
    }

    /**
     * Retrieves a paginated list of shortened links owned by the authenticated user.
     * @param user - The authenticated user.
     * @param skip - Number of records to skip (as a string).
     * @param take - Number of records to return (as a string).
     * @returns Paginated links response.
     */
    @Get("getLinks")
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse({ type: PagedGetLinksResponseDto })
    async getLinks(
        @GetUser() user: AbstructUser,
        @Query("skip") skip: string = "0",
        @Query("take") take: string = "10"
    ): ApiReturnDataPromise<PagedGetLinksResponseDto> {
        return await this.shortenService.getLinks(user.id, skip, take)
    }

    /**
     * Checks if a custom alias is available for the user.
     * @param user - The authenticated user.
     * @param slug - The custom alias slug to check.
     * @returns An object indicating if the custom alias is available.
     */
    @Get('/customAliasAvailable/:slug')
    @UseGuards(JwtAuthGuard)
    @ApiOkResponse()
    async CustomAliasAvailable(@GetUser() user: any, @Param("slug") slug: string) {
        return await this.shortenService.customAliasAvailable(slug, user.id);
    }

    /**
     * Verifies the password or constraints of a shortened link.
     * @param body - The verification payload containing slug and password.
     * @param user - The authenticated user (optional).
     * @returns The verification result.
     */
    @Post("verify")
    @UseGuards(OptionalJwtAuthGuard)
    @ApiCreatedResponse({ type: VerifySlugResponseDto })
    async verify(@Body() body: VerifySlugDto, @GetUser() user: AbstructUser | null) {
        return await this.shortenService.verify(body, user);
    }


}
