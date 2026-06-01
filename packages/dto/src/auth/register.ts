import z from 'zod';


export const registerDtoSchema = z.object({
    userName: z.string().min(3, 'Username must be at least 3 characters long').describe("The username for the new user."),
    password: z.string().min(6, 'Password must be at least 6 characters long').describe("The password for the new user."),
});
export const registerResponseDtoSchema = z.object({
    userName: z.string().describe("The username of the user."),
    id: z.number().describe("The ID of the user."),
    createdAt: z.preprocess(
        (val) => (val instanceof Date ? val.toISOString() : val),
        z.string().datetime()
    ).describe("The date and time when the user was created."),
});
export type RegisterResponceDto = z.infer<typeof registerResponseDtoSchema>;
export type RegisterDto = z.infer<typeof registerDtoSchema>;
