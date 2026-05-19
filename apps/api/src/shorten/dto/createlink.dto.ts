

import { createLinkSchema } from "@repo/dto/shorten/createlink";
import { createZodDto } from "nestjs-zod";

export class CreateLinkDto extends createZodDto(createLinkSchema) {}