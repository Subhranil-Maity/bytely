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

export type CreateLinkDto =
    z.infer<typeof linkDtoSchema>;