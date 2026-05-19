import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreateLinkDto } from './dto/createlink.dto';

@Controller('shorten')
export class ShortenController {

    @Post()
    @HttpCode(HttpStatus.OK)
    create(@Body() createLinkDto: CreateLinkDto){
        
    }
}
