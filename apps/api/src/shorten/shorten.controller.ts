import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { CreateLinkDto } from './dto/createlink.dto';
import { ShortenService } from './shorten.service';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';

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
    @HttpCode(HttpStatus.OK)
    @UseGuards(OptionalJwtAuthGuard)
    async create(@Body() createLinkDto: CreateLinkDto, @Req() req) {
        return await this.shortenService.create(createLinkDto, req.user?.userId || null);
    }
}
