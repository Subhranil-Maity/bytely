import { createZodDto } from "nestjs-zod";
import { createLoginDtoSchema } from "@repo/dto/auth/login";

export class LoginDto extends createZodDto(createLoginDtoSchema) {}