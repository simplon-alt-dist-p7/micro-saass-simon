import { Router } from "express";
import {
    createBrewSession,
    getActiveBrewSessionController,
    getBrewSessionByIdController,
} from "../controllers/brew-session.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

export const brewSessionRouter = Router();

brewSessionRouter.post("/brew-sessions", requireAuth, createBrewSession);
brewSessionRouter.get(
    "/brew-sessions/active",
    requireAuth,
    getActiveBrewSessionController,
);
brewSessionRouter.get(
    "/brew-sessions/:id",
    requireAuth,
    getBrewSessionByIdController,
);
