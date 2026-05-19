import { z } from "zod";

export const createLinkSchema = z.object({
    redirectUrl: z.string(),
    expiresAt: z.iso.datetime().optional(),
    maxVisits: z.coerce
        .number()
        .int()
        .positive()
        .optional(),
    password: z.string().min(4).max(100).optional(),
});

export type CreateLinkDto =
    z.infer<typeof createLinkSchema>;