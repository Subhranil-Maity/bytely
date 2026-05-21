import { Injectable } from '@nestjs/common';
import { LinkDto } from './dto/createlink.dto';
import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Service responsible for the core logic of URL shortening and management.
 */
@Injectable()
export class ShortenService {
    async customAliasAvailable(slug: string, userId: number) {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        return { isAvailable: !link };
    }
    constructor(
        private prisma: PrismaService,
    ) { }

    /**
     * Retrieves all shortened links associated with a specific user.
     * @param userId - The ID of the authenticated user.
     * @returns An array of short mapping records.
     */
    async getAllLinks(userId: number) {
        const links = await this.prisma.shortMapping.findMany({
            where: {
                userId: userId
            }
        });
        return links;
    }
    /**
     * Updates an existing shortened link for a specific user.
     * @param slug - The short code identifying the link.
     * @param userId - The ID of the authenticated user who owns the link.
     * @param updateLinkDto - The new data to update the link with.
     * @returns The updated short mapping record.
     * @throws Error if the link is not found or the user does not own it.
     */
    async update(slug: string, userId: number, updateLinkDto: LinkDto) {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        if (!link) {
            throw new Error("Link not found");
        }
        const updatedLink = await this.prisma.shortMapping.update({
            where: {
                userId: userId,
                shortCode: slug
            },
            data: {
                redirectUrl: updateLinkDto.redirectUrl,
                expiration: updateLinkDto.expiresAt,
                maxVisits: updateLinkDto.maxVisits,
                passwordHash: updateLinkDto.password
            }
        });
        return updatedLink;
    }
    /**
     * Deletes a specific shortened link for a user.
     * @param slug - The short code identifying the link to delete.
     * @param userId - The ID of the authenticated user who owns the link.
     * @returns A message indicating successful deletion.
     * @throws Error if the link is not found or the user does not own it.
     */
    async delete(slug: string, userId: number) {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        if (!link) {
            throw new Error("Link not found");
        }
        await this.prisma.shortMapping.delete({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        return { message: "Link deleted successfully" };
    }
    /**
     * Creates a shortened link.
     * If the user is authenticated, it creates a persistent link associated with them.
     * Otherwise, it creates a basic link that expires in one day.
     * @param createLinkDto - Data for the link to be created.
     * @param userId - The ID of the authenticated user, or null if unauthenticated.
     * @returns Details of the created shortened link.
     */
    async create(createLinkDto: LinkDto, userId: number | null) {
        let slug = Math.random().toString(36).substring(2, 8);
        if (userId != null) {
            if(createLinkDto.customAlias){
                slug = createLinkDto.customAlias
            }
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
    async createFineLink(createLinkDto: LinkDto, userId: number, slug: string) {
        const link = await this.prisma.shortMapping.create({
            data: {
                shortCode: slug,
                redirectUrl: createLinkDto.redirectUrl,
                expiration: createLinkDto.expiresAt,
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
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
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
