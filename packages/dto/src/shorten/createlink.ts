import { z } from "zod";

export const linkDtoSchema = z.object({
    redirectUrl: z.string().describe("The actual URL to redirect to."),
    expiresAt: z.iso.datetime().optional().describe("The date and time when the link expires."),
    maxVisits: z.coerce
        .number()
        .int()
        .positive()
        .optional()
        .describe("The maximum number of visits the link can have."),
    password: z.string().min(4).max(100).optional().describe("The password for the link."),
    customAlias: z.string().optional().describe("The custom alias for the link."),
});

export const linkResponseDtoScheme = z.object({
    id: z.number().describe("The ID of the link."),
    shortCode: z.string().describe("The short code of the link."),
    redirectUrl: z.string().describe("The actual URL to redirect to."),
    expiration: z.preprocess(
        (val) => (val instanceof Date ? val.toISOString() : val),
        z.string().datetime().nullable()
    ).describe("The date and time when the link expires."),
    maxVisits: z.number().nullable().describe("The maximum number of visits the link can have."),
    visitCount: z.number().describe("The number of visits the link has had."),
    createdAt: z.preprocess(
        (val) => (val instanceof Date ? val.toISOString() : val),
        z.string().datetime()
    ).describe("The date and time when the link was created."),
    lastUsedAt: z.preprocess(
        (val) => (val instanceof Date ? val.toISOString() : val),
        z.string().datetime().nullable()
    ).describe("The date and time when the link was last used."),
    userId: z.number().nullable().describe("The ID of the user who created the link."),
});
export type LinkResponceDto =
    z.infer<typeof linkResponseDtoScheme>;
export type CreateLinkDto =
    z.infer<typeof linkDtoSchema>;