import { createZodDto } from "nestjs-zod";
import { registerDtoSchema, registerResponseDtoSchema } from "@repo/dto/auth/register";

/**
 * Data transfer object for user registration, validated using Zod.
 */
export class RegisterDto extends createZodDto(registerDtoSchema) { }

export class RegisterResponceDto extends createZodDto(registerResponseDtoSchema) {}
