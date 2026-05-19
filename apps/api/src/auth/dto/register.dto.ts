import { createZodDto } from "nestjs-zod";
import { createRegisterDtoSchema } from "@repo/dto/auth/register";

export class RegisterDto extends createZodDto(createRegisterDtoSchema) {}