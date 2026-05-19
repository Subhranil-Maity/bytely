import { createZodDto } from "nestjs-zod";
import { createRegisterDtoSchema } from "@repo/dto/auth/register";

/**
 * Data transfer object for user registration, validated using Zod.
 */
export class RegisterDto extends createZodDto(createRegisterDtoSchema) {}