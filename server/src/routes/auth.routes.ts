import { Router } from "express";
import {
    login,
    logout,
    refresh,
    signup,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

export const authRouter = Router();
authRouter.post("/auth/signup", signup);
authRouter.post("/auth/login", login);
authRouter.post("/auth/refresh", refresh);
authRouter.post("/auth/logout", requireAuth, logout);
