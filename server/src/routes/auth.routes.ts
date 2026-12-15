import { Router } from "express";
import { login, signup } from "../controllers/auth.controller.js";

export const authRouter = Router();
authRouter.post("/auth/signup", signup);
authRouter.post("/auth/login", login);
