import { Controller, Get, Param, Redirect } from '@nestjs/common';
import { AppService } from './app.service';
import { url } from 'inspector';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get(':slug')
  @Redirect()
  async redirect(@Param('slug') slug: string) {
    const actualLink = await this.appService.getLink(slug);
    return {
      url: actualLink,
      statusCode: 302
    };
  }
}
