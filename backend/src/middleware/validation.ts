import { Request, Response, NextFunction } from "express";
import { z } from "zod";

const searchSchema = z.object({
    language: z.string()
        .min(1, 'language is required')
        .max(50, 'language must be at most 50 characters')
        .regex(/^[a-zA-Z0-9+#.-]+$/, 'language can only contain letters, numbers, +, #, -'),

    createdAfter: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'createdAfter must be YYYY-MM-DD')
    .refine((d) =>!isNaN(Date.parse(d)), 'must be a valid date')
    .refine((d) => new Date(d) <= new Date(), 'cannot be in the future'),

    perPage: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 30))
    .pipe(z.number().int().min(1).max(100)),

  sort: z
    .enum(['score', 'stars', 'forks', 'updated'])
    .optional()
    .default('score'),
});

export function validateSearchQueries (
    req: Request,
    res: Response,
    next: NextFunction
):void {
    const result = searchSchema.safeParse(req.query);
    if (!result.success) {  
        const details = result.error.errors.map((e) => ({
        field:e.path.join('.'),
        message: e.message,
        }));
        res.status(400).json({ error: 'Validation failed', details });
        return;
    }
    (req as Request & { validatedQuery: z.infer<typeof searchSchema> }).validatedQuery = result.data;
    next();
}