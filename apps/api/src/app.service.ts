import { Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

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
  getHello(): string {
    return 'Hello World!';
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
  async getLink(slug: string): Promise<string> {
    const link = await this.prisma.shortMapping.findFirst({
      where: {
        shortCode: slug
      }
    });
    if (link == null) {
      throw new NotFoundException('Link not found');
    }
    if (link.maxVisits != null && link.visitCount >= link.maxVisits) {
      throw new NotFoundException('Link expired');
    }
    if (link.expiration != null && link.expiration < new Date()) {
      throw new NotFoundException('Link expired');
    }
    if (link.passwordHash != null) {
      throw new NotImplementedException('Password protected links are not implemented yet');
    }
    await this.prisma.shortMapping.update({
      where: {
        shortCode: slug
      },
      data: {
        visitCount: {
          increment: 1,
        },
      },
    });
    return this.formatLink(link.redirectUrl);
  }
}
