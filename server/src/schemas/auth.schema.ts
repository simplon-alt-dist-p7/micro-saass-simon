import * as z from "zod";

export const signupSchema = z.object({
    email: z.email(),
    password: z.string().min(8, "password is too short"),
});

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1, "password is required"),
});

export const refreshSchema = z.object({
    refreshToken: z.string().min(1, "refreshToken is required"),
});
