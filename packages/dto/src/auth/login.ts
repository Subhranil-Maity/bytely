import z from 'zod';


export const createLoginDtoSchema = z.object({
    userName: z.string().min(3, 'Username must be at least 3 characters long').describe("The username for the login."),
    password: z.string().min(6, 'Password must be at least 6 characters long').describe("The password for the login."),
});

export type LoginDto = z.infer<typeof createLoginDtoSchema>;