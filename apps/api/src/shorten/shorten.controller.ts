import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { CreateLinkDto } from './dto/createlink.dto';
import { ShortenService } from './shorten.service';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';

@Controller('shorten')
export class ShortenController {
    constructor(private readonly shortenService: ShortenService) { }

    @Post()
    @HttpCode(HttpStatus.OK)
    @UseGuards(OptionalJwtAuthGuard)
    async create(@Body() createLinkDto: CreateLinkDto, @Req() req) {
        return await this.shortenService.create(createLinkDto, req.user?.userId || null);
    }
}
