import { Injectable } from '@nestjs/common';
import { CreateLinkDto } from './dto/createlink.dto';
import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Service responsible for the core logic of URL shortening and management.
 */
@Injectable()
export class ShortenService {
    constructor(
        private prisma: PrismaService,
    ) { }

    /**
     * Creates a shortened link.
     * If the user is authenticated, it creates a persistent link associated with them.
     * Otherwise, it creates a basic link that expires in one day.
     * @param createLinkDto - Data for the link to be created.
     * @param userId - The ID of the authenticated user, or null if unauthenticated.
     * @returns Details of the created shortened link.
     */
    async create(createLinkDto: CreateLinkDto, userId: number | null) {
        const slug = Math.random().toString(36).substring(2, 8);
        if (userId != null) {
            return await this.createFineLink(createLinkDto, userId, slug);
        } else {
            return await this.createBasicOneDayLink(createLinkDto.redirectUrl, slug);
        }
    }

    /**
     * Creates a persistent shortened link associated with a specific user.
     * @param createLinkDto - Data for the link.
     * @param userId - The ID of the user creating the link.
     * @param slug - The randomly generated short code.
     * @returns Details of the created link, excluding sensitive fields like passwords.
     */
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

    /**
     * Creates a temporary shortened link that expires after 24 hours.
     * @param redirectUrl - The original URL to redirect to.
     * @param slug - The randomly generated short code.
     * @returns An object containing the generated slug and expiration timestamp.
     */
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
