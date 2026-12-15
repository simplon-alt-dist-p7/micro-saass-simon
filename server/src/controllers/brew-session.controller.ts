import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import {
    addBrewSession,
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
