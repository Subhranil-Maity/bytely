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
