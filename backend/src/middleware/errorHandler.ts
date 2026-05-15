import { Request, Response, NextFunction } from "express";
import { AxiosError } from "axios";
import { LanguageNotFoundError } from "../services/github";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
  
): void {
  console.error("[ErrorHandler]", err);

  if (err instanceof LanguageNotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof AxiosError) {
    if (err.response?.status === 403) {
      res.status(429).json({
        error: "GitHub API rate limit exceeded. Add a token or try later.",
      });
      return;
    }

    if (err.response?.status === 422) {
      res.status(400).json({ error: "Invalid search query." });
      return;
    }

    res.status(502).json({ error: "Failed to fetch data from GitHub." });
    return;
  }

  res.status(500).json({ error: "Internal server error." });
}
