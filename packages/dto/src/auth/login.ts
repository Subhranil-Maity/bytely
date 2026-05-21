import z from 'zod';


export const loginDtoSchema = z.object({
    userName: z.string().min(3, 'Username must be at least 3 characters long').describe("The username for the login."),
    password: z.string().min(6, 'Password must be at least 6 characters long').describe("The password for the login."),
});
// { access_token: string; userid: number }
export const loginResponseDtoSchema = z.object({
    access_token: z.string().describe("The JWT access token."),
    userid: z.number().describe("The user ID."),
});

export type LoginDto = z.infer<typeof loginDtoSchema>;
export type LoginResponseDto = z.infer<typeof loginResponseDtoSchema>;