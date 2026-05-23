import { z } from "zod";
import { linkResponseDtoScheme } from "@repo/dto/shorten/createlink";

export const pagedGetLinksResponseSchema = z.object({
    skip: z.number().describe("The number of links to skip."),
    take: z.number().describe("The number of links to take."),
    links: z.array(linkResponseDtoScheme),
    total: z.number().describe("The total number of links."),
    nextCursor: z.number().nullable().describe("The cursor for the next page."),
})

export type PagedGetLinksResponseDto = z.infer<typeof pagedGetLinksResponseSchema>;

export const verifySlugSchema = z.object({
    slug: z.string().describe("The short code for the link."),
    password: z.string().describe("The password for the link."),
})

export type VerifySlugDto = z.infer<typeof verifySlugSchema>;

export const verifySlugResponseSchema = z.object({
    success: z.boolean().describe("The status of the verification."),
    data: z.string().nullable().describe("The data of the verification."),
    error: z.string().nullable().describe("The error of the verification."),
})

export type VerifySlugResponseDto = z.infer<typeof verifySlugResponseSchema>;