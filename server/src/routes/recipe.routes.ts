import { Router } from "express";
import multer from "multer";
import { importRecipeController } from "../controllers/recipe.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const MAX_BEERXML_FILE_SIZE_BYTES = 2 * 1024 * 1024;

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BEERXML_FILE_SIZE_BYTES },
});

export const recipeRouter = Router();

recipeRouter.post(
    "/recipes",
    requireAuth,
    upload.single("file"),
    importRecipeController,
);
