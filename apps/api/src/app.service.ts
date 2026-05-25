import { Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { ApiReturnData, ApiReturnDataPromise, LinkExpiredResponse, LinkNotFoundResponse, redirectResponse } from './response.interceptor';
import { waitForDebugger } from 'inspector';
import { CacheService } from './redis/cache.service';
import { RedirectCacheableObject } from './cache';
import { RedirectCacheKey } from './redis/cache-keys';
import { channel } from 'diagnostics_channel';

export const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:4000';

/**
 * Service handling core application logic, such as URL redirection.
 */
@Injectable()
export class AppService {
  constructor(
    private prisma: PrismaService,
    private cacheService: CacheService,
  ) { }
  /**
   * Returns a basic greeting message.
   * @returns A hello world string.
   */
  rootResponce(): ApiReturnData<string> {
    return redirectResponse(frontendBaseUrl);
  }
  /**
   * Formats a URL by ensuring it has a protocol scheme.
   * @param url - The URL to format.
   * @returns The formatted URL starting with 'http' or 'https'.
   */
  private formatLink(url: string) {
    if (!url.startsWith('http')) {
      return 'https://' + url;
    }
    return url;
  }

  /**
   * Retrieves the original URL associated with a given short slug.
   * Increments the visit count for the link upon successful retrieval.
   * @param slug - The short code for the link.
   * @returns The original URL formatted correctly.
   * @throws NotFoundException if the link is not found, has reached its maximum visits, or has expired.
   * @throws NotImplementedException if the link is password protected.
   */
  async getLink(slug: string): ApiReturnDataPromise<undefined> {
    const now = new Date();
    const cachedData =
      await this.cacheService.get<RedirectCacheableObject>(
        RedirectCacheKey.build(slug),
      );
    if (cachedData != null) {
      if (cachedData.expiry && cachedData.expiry < now) {
        await this.cacheService.del(RedirectCacheKey.build(slug));
        return redirectResponse(frontendBaseUrl + '/expired');
      }

      const canDirectRedirect =
        !cachedData.hasPassword &&
        !cachedData.hasMaxVisits;

      if (canDirectRedirect) {
        void this.incrementVisit(slug);

        return redirectResponse(
          this.formatLink(cachedData.redirectUrl),
        );
      }
    }
    const link = await this.prisma.shortMapping.findFirst({
      where: {
        shortCode: slug
      }
    });
    if (link == null) {
      return LinkNotFoundResponse;
    }
    if (link.passwordHash != null) {
      return redirectResponse(frontendBaseUrl + '/verify?slug=' + slug);
    }
    if (link.maxVisits != null && link.visitCount > link.maxVisits) {
      return redirectResponse(frontendBaseUrl + '/expired');
    }
    if (link.expiration != null && link.expiration < now) {
      return redirectResponse(frontendBaseUrl + '/expired');
    }
    this.cacheService.set(RedirectCacheKey.build(slug), {
      redirectUrl: link.redirectUrl,
      hasPassward: link.passwordHash != null,
      hasMaxVisits: link.maxVisits != null,
      expiry: link.expiration != null ? link.expiration : null,
    }, 60 * 5);
    void this.incrementVisit(slug);
    return redirectResponse(this.formatLink(link.redirectUrl));
  }
  private async incrementVisit(slug: string) {
    return await this.prisma.shortMapping.update({
      where: {
        shortCode: slug
      },
      data: {
        visitCount: {
          increment: 1,
        },
        lastUsedAt: new Date(),
      },
    });
  }
}
