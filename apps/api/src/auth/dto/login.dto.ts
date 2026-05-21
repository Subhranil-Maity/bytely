import { createZodDto } from "nestjs-zod";
import { loginDtoSchema, loginResponseDtoSchema } from "@repo/dto/auth/login";

/**
 * Data transfer object for user login, validated using Zod.
 */
export class LoginDto extends createZodDto(loginDtoSchema) {}
export class LoginResponseDto extends createZodDto(loginResponseDtoSchema) {}