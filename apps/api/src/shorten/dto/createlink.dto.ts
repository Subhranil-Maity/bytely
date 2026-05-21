

import { linkDtoSchema, linkResponseDtoScheme } from "@repo/dto/shorten/createlink";
import { createZodDto } from "nestjs-zod";

/**
 * Data transfer object for creating a new shortened link, validated using Zod.
 */
export class LinkDto extends createZodDto(linkDtoSchema) { }
export class LinkResponceDto extends createZodDto(linkResponseDtoScheme) { }