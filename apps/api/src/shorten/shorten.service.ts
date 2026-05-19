import { Injectable } from '@nestjs/common';
import { CreateLinkDto } from './dto/createlink.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ShortenService {
    constructor(
        private prisma: PrismaService,
    ) { }

    async create(createLinkDto: CreateLinkDto, userId: number | null) {
        const slug = Math.random().toString(36).substring(2, 8);
        if (userId != null) {
            return await this.createFineLink(createLinkDto, userId, slug);
        } else {
            return await this.createBasicOneDayLink(createLinkDto.redirectUrl, slug);
        }
    }

    async createFineLink(createLinkDto: CreateLinkDto, userId: number, slug: string) {
        const link = await this.prisma.shortMapping.create({
            data: {
                shortCode: slug,
                redirectUrl: createLinkDto.redirectUrl,
                expiration: 0,
                userId: userId,
            }
        })
        const { password, ...safeReturn } = createLinkDto
        return { slug, ...safeReturn };
    }

    async createBasicOneDayLink(redirectUrl: string, slug: string) {
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).getTime();
        const link = await this.prisma.shortMapping.create({
            data: {
                shortCode: slug,
                redirectUrl: redirectUrl,
                expiration: expiresAt,
            }
        })
        return { slug, expiresAt };
    }

}
