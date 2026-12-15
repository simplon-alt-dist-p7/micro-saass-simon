import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import * as z from "zod";
import {
    loginSchema,
    refreshSchema,
    signupSchema,
} from "../schemas/auth.schema.js";
import {
    InvalidCredentialsError,
    InvalidRefreshTokenError,
    login as loginService,
    logout as logoutService,
    refresh as refreshService,
    signup as signupService,
} from "../services/auth.service.js";

export const signup = async (req: Request, res: Response) => {
    try {
        const { email, password } = signupSchema.parse(req.body);
        const result = await signupService(email, password);

        res.status(201).json(result);
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return res.status(409).json({ message: "email is already used" });
        } else if (error instanceof z.ZodError) {
            return res.status(400).json({ message: error.issues[0].message });
        }
        return res.status(400).json({ message: (error as Error).message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = loginSchema.parse(req.body);
        const result = await loginService(email, password);

        res.status(200).json(result);
    } catch (error) {
        if (error instanceof InvalidCredentialsError) {
            return res
                .status(401)
                .json({ message: "invalid email or password" });
        } else if (error instanceof z.ZodError) {
            return res.status(400).json({ message: error.issues[0].message });
        }
        return res.status(400).json({ message: (error as Error).message });
    }
};

export const logout = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ message: "failed to resolve user" });
    }
    await logoutService(req.user.id);
    res.status(204).send();
};

export const refresh = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = refreshSchema.parse(req.body);
        const result = await refreshService(refreshToken);

        res.status(200).json(result);
    } catch (error) {
        if (error instanceof InvalidRefreshTokenError) {
            return res.status(401).json({ message: "invalid refresh token" });
        } else if (error instanceof z.ZodError) {
            return res.status(400).json({ message: error.issues[0].message });
        }
        return res.status(400).json({ message: (error as Error).message });
    }
};
