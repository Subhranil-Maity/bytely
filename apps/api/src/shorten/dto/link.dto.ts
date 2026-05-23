
import { createZodDto } from "nestjs-zod";
import { pagedGetLinksResponseSchema, verifySlugResponseSchema, verifySlugSchema } from "@repo/dto/shorten/links";

export class PagedGetLinksResponseDto extends createZodDto(pagedGetLinksResponseSchema){}
export class VerifySlugDto extends createZodDto(verifySlugSchema){}
export class VerifySlugResponseDto extends createZodDto(verifySlugResponseSchema){}
