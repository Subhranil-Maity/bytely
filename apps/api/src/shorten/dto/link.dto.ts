
import { createZodDto } from "nestjs-zod";
import { pagedGetLinksResponseSchema } from "@repo/dto/shorten/links";

export class PagedGetLinksResponseDto extends createZodDto(pagedGetLinksResponseSchema){}
