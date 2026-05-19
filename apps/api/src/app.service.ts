import { Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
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

  async getLink(slug: string): Promise<string> {
    const link = await this.prisma.shortMapping.findFirst({
      where: {
        shortCode: slug
      }
    });
    if (link == null) {
      throw new NotFoundException('Link not found');
    }
    if(link.maxVisits != null && link.visitCount >= link.maxVisits) {
      throw new NotFoundException('Link expired');
    }
    if(link.expiration != null && link.expiration < Date.now()) {
      throw new NotFoundException('Link expired');
    }
    if (link.passwordHash != null){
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
