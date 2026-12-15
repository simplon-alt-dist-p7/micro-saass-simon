import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/token.js";

export const requireAuth = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const header = req.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({
            message: "missing or invalid authorization header",
        });
        return;
    }

    const token = header.slice("Bearer ".length);

    try {
        const userId = await verifyAccessToken(token);
        req.user = { id: userId };
        next();
    } catch {
        res.status(401).json({ message: "invalid or expired access token" });
    }
};
