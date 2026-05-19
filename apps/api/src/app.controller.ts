import { Controller, Get, Param, Redirect } from '@nestjs/common';
import { AppService } from './app.service';
import { url } from 'inspector';

/**
 * Main application controller handling default routes and URL redirection.
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }


  /**
   * Redirects a short slug to its corresponding actual URL.
   * @param slug - The short code used to identify the mapping.
   * @returns An object containing the target URL and HTTP status code for redirection.
   */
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
