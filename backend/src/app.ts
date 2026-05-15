import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { reposRouter } from "./routes/repos";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {

  const app = express();
  
  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" }));
  app.use(express.json());

  app.use(
    "/api",
    rateLimit({
      windowMs: 60_000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many requests, please slow down." },
    }),
  );

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/repos", reposRouter);
  app.use(errorHandler);

  return app;
}
