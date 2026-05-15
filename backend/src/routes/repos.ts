import { Router, Request, Response, NextFunction } from "express";
import { searchRepos } from "../services/github";
import { validateSearchQueries } from "../middleware/validation";
import type { SearchParams } from "../types";

const router = Router();

/**
 * GET /api/repos
 *   ?language=typescript      required
 *   ?createdAfter=2020-01-01  required
 *   ?perPage=30               optional (1–100)
 *   ?sort=score               optional (score|stars|forks|updated)
 */
router.get(
  "/",
  validateSearchQueries,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const params = (req as Request & { validatedQuery: SearchParams })
        .validatedQuery;

      const result = await searchRepos(params, process.env.GITHUB_TOKEN);

      if (params.sort && params.sort !== "score") {
        const key = { stars:"stars", forks: "forks", updated: "updatedAt" }[
          params.sort
        ] as keyof (typeof result.repos)[0];

        result.repos.sort((a, b) => {
          const av = a[key] as string | number;
          const bv = b[key] as string | number;
          return av < bv ? 1 : av > bv ? -1 : 0;
        });
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

export { router as reposRouter };
