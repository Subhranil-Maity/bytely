import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(
    private prisma: PrismaService,

  ) { }
  getHello(): string {
    return 'Hello World!';
  }
  private formatLink(url: string) {
    if (!url.startsWith('http')) {
      return 'https://' + url;
    }
    return url;
  }
  async getLink(slug: string) {
    const link = await this.prisma.shortMapping.findFirst({
      where: {
        shortCode: slug
      }
    });
    if (link == null) {
      throw new NotFoundException('Link not found');
    }
    return this.formatLink(link.redirectUrl);
  }
}
