import { createZodDto } from "nestjs-zod";
import { loginDtoSchema } from "@repo/dto/auth/login";

/**
 * Data transfer object for user login, validated using Zod.
 */
export class LoginDto extends createZodDto(loginDtoSchema) {}