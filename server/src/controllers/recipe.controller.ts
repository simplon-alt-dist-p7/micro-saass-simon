import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import {
    InvalidBeerXmlError,
    importRecipe,
} from "../services/recipe.service.js";

export const importRecipeController = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ message: "failed to resolve user" });
    }
    if (!req.file) {
        return res.status(400).json({ message: "no file provided" });
    }

    try {
        const recipe = await importRecipe(
            req.file.buffer.toString("utf-8"),
            req.user.id,
        );
        res.status(201).json(recipe);
    } catch (error) {
        if (error instanceof InvalidBeerXmlError) {
            return res.status(400).json({ message: error.message });
        }
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return res
                .status(409)
                .json({ message: "a recipe with this name already exists" });
        }
        throw error;
    }
};
