import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { brewSessionIdParamSchema } from "../schemas/brew-session.schema.js";
import {
    addBrewSession,
    getActiveBrewSession,
    getBrewSessionById,
    RecipeNotFoundError,
} from "../services/brew-session.service.js";

export const createBrewSession = async (req: Request, res: Response) => {
    const recipe = req.body.recipeId;
    if (!req.user) {
        return res.status(401).json({ message: "failed to resolve user" });
    }
    const user = req.user.id;

    try {
        const brewSession = await addBrewSession(recipe, user);
        if (!brewSession) {
            return res.status(409).json({
                message: "brewing session already in progress for this user",
            });
        }
        res.status(201).json(brewSession);
    } catch (error) {
        if (error instanceof RecipeNotFoundError) {
            return res.status(404).json({ message: "recipe not found" });
        }
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return res.status(409).json({
                message: "brewing session already in progress for this user",
            });
        }
        throw error;
    }
};

export const getActiveBrewSessionController = async (
    req: Request,
    res: Response,
) => {
    if (!req.user) {
        return res.status(401).json({ message: "failed to resolve user" });
    }

    const session = await getActiveBrewSession(req.user.id);
    if (!session) {
        return res.status(404).json({ message: "no active brewing session" });
    }
    res.status(200).json(session);
};

export const getBrewSessionByIdController = async (
    req: Request,
    res: Response,
) => {
    if (!req.user) {
        return res.status(401).json({ message: "failed to resolve user" });
    }

    const params = brewSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
        return res.status(404).json({ message: "brewing session not found" });
    }

    const session = await getBrewSessionById(params.data.id, req.user.id);
    if (!session) {
        return res.status(404).json({ message: "brewing session not found" });
    }
    res.status(200).json(session);
};
