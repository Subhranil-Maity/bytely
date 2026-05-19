import z from 'zod';


export const createRegisterDtoSchema = z.object({
    userName: z.string().min(3, 'Username must be at least 3 characters long').describe("The username for the new user."),
    password: z.string().min(6, 'Password must be at least 6 characters long').describe("The password for the new user."),
});

export type RegisterDto = z.infer<typeof createRegisterDtoSchema>;
