import { analyticsResponceDtoSchema } from "@repo/dto/analytics/analytics";
import { createZodDto } from "nestjs-zod";

export class AnalyticsResponceDto extends createZodDto(analyticsResponceDtoSchema) { }