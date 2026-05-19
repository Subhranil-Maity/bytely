import { createZodDto } from "nestjs-zod";
import { createLoginDtoSchema } from "@repo/dto/auth/login";

/**
 * Data transfer object for user login, validated using Zod.
 */
export class LoginDto extends createZodDto(createLoginDtoSchema) {}