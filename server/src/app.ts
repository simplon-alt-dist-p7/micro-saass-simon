import cors from "cors";
import express from "express";
import { authRouter } from "./routes/auth.routes.js";
import { brewSessionRouter } from "./routes/brew-session.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { recipeRouter } from "./routes/recipe.routes.js";

export const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json());
app.use("/api/v1", healthRouter);
app.use("/api/v1", brewSessionRouter);
app.use("/api/v1", authRouter);
app.use("/api/v1", recipeRouter);
