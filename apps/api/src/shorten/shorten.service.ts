import { Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { LinkDto, LinkResponceDto } from './dto/createlink.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { errorResponse, LinkNotFoundResponse, LinkExpiredResponse, sucessResponse } from 'src/response.interceptor';
import type { ApiReturnDataPromise } from 'src/response.interceptor';
import { linkResponseDtoScheme } from '@repo/dto/shorten/createlink';
import { PagedGetLinksResponseDto, VerifySlugDto, VerifySlugResponseDto } from './dto/link.dto';
import { pagedGetLinksResponseSchema, verifySlugResponseSchema } from '@repo/dto/shorten/links';
import { AbstructUser } from 'src/auth/auth.service';
import { RateLimit } from 'src/decorators/rate-limit.decorator';
import { SkipRateLimit } from 'src/decorators/skip-rate-limit.decorator';
/**
 * Service responsible for the core logic of URL shortening and management.
 */
@RateLimit({
    limit: 1000,
    ttlSeconds: 1,
})
@Injectable()
export class ShortenService {
    /**
     * Verifies the access constraints (password, visits, expiration) of a shortened link.
     * Increments the visit count if access is allowed.
     * @param body - The slug and password payload.
     * @param user - The authenticated user requesting verification.
     * @returns A verification response indicating success and returning the redirect URL if successful.
     */
    @SkipRateLimit()
    async verify(body: VerifySlugDto, user: AbstructUser | null): ApiReturnDataPromise<VerifySlugResponseDto> {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                shortCode: body.slug,
            }
        });
        if (link == null) {
            return LinkNotFoundResponse;
        }
        if (link.maxVisits != null && link.visitCount >= link.maxVisits) {
            return LinkExpiredResponse;
        }
        if (link.expiration != null && link.expiration < new Date()) {
            return LinkExpiredResponse;
        }
        if (link.passwordHash == null) {
            await this.prisma.shortMapping.update({
                where: { shortCode: body.slug },
                data: {
                    visitCount: { increment: 1 },
                    lastUsedAt: new Date(),
                },
            });
            return sucessResponse(verifySlugResponseSchema.parse({
                success: true,
                data: link.redirectUrl,
                error: null
            }));
        }
        if (user) {
            if (link.userId == user.id) {
                await this.prisma.shortMapping.update({
                    where: { shortCode: body.slug },
                    data: {
                        visitCount: { increment: 1 },
                        lastUsedAt: new Date(),
                    },
                });
                return sucessResponse(verifySlugResponseSchema.parse({
                    success: true,
                    data: link.redirectUrl,
                    error: null
                }));
            }
        }
        const isValaid = await bcrypt.compare(body.password, link.passwordHash)
        if (isValaid) {
            await this.prisma.shortMapping.update({
                where: { shortCode: body.slug },
                data: {
                    visitCount: { increment: 1 },
                    lastUsedAt: new Date(),
                },
            });
        }
        return sucessResponse(verifySlugResponseSchema.parse({
            success: isValaid,
            data: isValaid ? link.redirectUrl : null,
            error: isValaid ? null : "Invalid password"
        }));
    }

    /**
     * Retrieves paginated links owned by a specific user.
     * @param id - The ID of the owner.
     * @param skip - Number of links to skip.
     * @param take - Number of links to fetch.
     * @returns A paginated response object containing the matching links.
     */
    async getLinks(id: number, skip: string, take: string): ApiReturnDataPromise<PagedGetLinksResponseDto> {
        let skipNum: number;
        let takeNum: number;
        try {
            skipNum = parseInt(skip);
            takeNum = parseInt(take);
            if (skipNum < 0 || takeNum <= 0) {
                return errorResponse("Invalid skip or take value", 400);
            }
        } catch (error) {
            return errorResponse("Invalid skip or take value", 400);
        }
        const links = await this.prisma.shortMapping.findMany({
            where: {
                userId: id,
            },
            skip: skipNum,
            take: takeNum,
            orderBy: {
                createdAt: 'desc',
            },
        });
        const total = await this.prisma.shortMapping.count({ where: { userId: id } });
        const nextCursor = skipNum + takeNum > total ? null : skipNum + takeNum;
        return sucessResponse(pagedGetLinksResponseSchema.parse({
            skip: skipNum,
            take: takeNum,
            links: links.map(link => linkResponseDtoScheme.parse(link)),
            total,
            nextCursor
        }));
    }

    /**
     * Checks if a custom alias is already taken by the user.
     * @param slug - The short slug (alias) to check.
     * @param userId - The user ID checking the alias.
     * @returns An object indicating availability of the custom alias.
     */
    @SkipRateLimit()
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
    private readonly logger = new Logger(ShortenService.name);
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
    async update(slug: string, userId: number, updateLinkDto: LinkDto): ApiReturnDataPromise<LinkResponceDto> {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        if (!link) {
            return LinkNotFoundResponse;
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
                passwordHash: updateLinkDto.password,
            }
        });
        return sucessResponse(linkResponseDtoScheme.parse(updatedLink));
    }
    /**
     * Deletes a specific shortened link for a user.
     * @param slug - The short code identifying the link to delete.
     * @param userId - The ID of the authenticated user who owns the link.
     * @returns A message indicating successful deletion.
     * @throws Error if the link is not found or the user does not own it.
     */
    async delete(slug: string, userId: number): ApiReturnDataPromise<{ message: string }> {
        const link = await this.prisma.shortMapping.findFirst({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        if (!link) {
            return LinkNotFoundResponse;
        }
        await this.prisma.shortMapping.delete({
            where: {
                userId: userId,
                shortCode: slug
            }
        });
        return sucessResponse({ message: "Link deleted successfully" });
    }
    /**
     * Creates a shortened link.
     * If the user is authenticated, it creates a persistent link associated with them.
     * Otherwise, it creates a basic link that expires in one day.
     * @param createLinkDto - Data for the link to be created.
     * @param userId - The ID of the authenticated user, or null if unauthenticated.
     * @returns Details of the created shortened link.
     */
    async create(createLinkDto: LinkDto, userId: number | null): ApiReturnDataPromise<LinkResponceDto> {
        let slug = Math.random().toString(36).substring(2, 8);
        if (userId != null) {
            if (createLinkDto.customAlias) {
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
    async createFineLink(createLinkDto: LinkDto, userId: number, slug: string): ApiReturnDataPromise<LinkResponceDto> {
        let passwordHash: string | undefined;
        if (createLinkDto.password) {
            passwordHash = await bcrypt.hash(createLinkDto.password, 10);
        }
        const link = await this.prisma.shortMapping.create({
            data: {
                shortCode: slug,
                redirectUrl: createLinkDto.redirectUrl,
                expiration: createLinkDto.expiresAt,
                maxVisits: createLinkDto.maxVisits,
                passwordHash: passwordHash,
                userId: userId,
            }
        })
        if (link == null) {
            return errorResponse("Link not created", 400);
        }
        const { passwordHash: _, ...safeReturn } = link
        return sucessResponse(linkResponseDtoScheme.parse(safeReturn));
    }

    /**
     * Creates a temporary shortened link that expires after 24 hours.
     * @param redirectUrl - The original URL to redirect to.
     * @param slug - The randomly generated short code.
     * @returns An object containing the generated slug and expiration timestamp.
     */
    async createBasicOneDayLink(redirectUrl: string, slug: string): ApiReturnDataPromise<LinkResponceDto> {
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const link = await this.prisma.shortMapping.create({
            data: {
                shortCode: slug,
                redirectUrl: redirectUrl,
                expiration: expiresAt,
            }
        })
        return sucessResponse(linkResponseDtoScheme.parse(link));
    }

}
