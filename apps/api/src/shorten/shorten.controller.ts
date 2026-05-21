import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { LinkDto } from './dto/createlink.dto';
import { ShortenService } from './shorten.service';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/auth.controller';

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
    async getAllLinks(@GetUser() user: any) {
        return await this.shortenService.getAllLinks(user.userId)
    }

    @Get('/customAliasAvailable/:slug')
    @UseGuards(JwtAuthGuard)
    async CustomAliasAvailable(@GetUser() user: any, @Param("slug") slug: string) {
        return await this.shortenService.customAliasAvailable(slug, user.userId);
    }
}
