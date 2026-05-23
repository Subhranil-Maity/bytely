import { Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { ApiReturnData, ApiReturnDataPromise, LinkExpiredResponse, LinkNotFoundResponse, redirectResponse } from './response.interceptor';
import { waitForDebugger } from 'inspector';

const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:4000';

/**
 * Service handling core application logic, such as URL redirection.
 */
@Injectable()
export class AppService {
  constructor(
    private prisma: PrismaService,
  ) { }
  /**
   * Returns a basic greeting message.
   * @returns A hello world string.
   */
  rootResponce(): ApiReturnData<string> {
    return {
      data: 'Hello World!',
      status: 200
    };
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
      return LinkExpiredResponse;
    }
    if (link.expiration != null && link.expiration < new Date()) {
      return LinkExpiredResponse;
    }
    
    await this.prisma.shortMapping.update({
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
    return redirectResponse(this.formatLink(link.redirectUrl));
  }
}
