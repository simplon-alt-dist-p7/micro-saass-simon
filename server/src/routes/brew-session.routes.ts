import { Router } from "express";
import { createBrewSession } from "../controllers/brew-session.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

export const brewSessionRouter = Router();

brewSessionRouter.post("/brew-sessions", requireAuth, createBrewSession);
