import { Router } from "express";
import { login, refresh, signup } from "../controllers/auth.controller.js";

export const authRouter = Router();
authRouter.post("/auth/signup", signup);
authRouter.post("/auth/login", login);
authRouter.post("/auth/refresh", refresh);
