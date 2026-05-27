import { Controller, Get, Param, Req } from '@nestjs/common';
import { AppService } from './app.service';
import type { Request } from 'express';
import { url } from 'inspector';
import { isSuccess } from './response.interceptor';
import { TRACK_SHORT_LINK_CLICK } from './shortlinkanalytics/constants';
import { getPreAnalytics, ShortLinkAnalyticsService } from './shortlinkanalytics/shortlinkanalytics.service';
import { SkipThrottle } from '@nestjs/throttler';

/**
 * Main application controller handling default routes and URL redirection.
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private readonly trackShortLinkClick: ShortLinkAnalyticsService) { }


  /**
   * Redirects a short slug to its corresponding actual URL.
   * @param slug - The short code used to identify the mapping.
   * @returns An object containing the target URL and HTTP status code for redirection.
   */
  @SkipThrottle()
  @Get(':slug')
  // @Redirect()
  async redirect(@Param('slug') slug: string, @Req() req: Request) {
    const linkResponce = await this.appService.getLink(slug);
    if (isSuccess(linkResponce)) {
      void this.trackShortLinkClick.trackShortLinkClick(
        getPreAnalytics(req, slug),
      );
    }
    return linkResponce;
  }
  /**
   * Retrieves the root response, which redirects to the frontend URL.
   * @returns An API return data structure specifying redirect info.
   */
  @SkipThrottle()
  @Get()
  getHello() {
    return this.appService.rootResponce();
  }
}
