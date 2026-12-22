import { ZodError } from 'zod';

/**
 * Validates req.body, req.query, and/or req.params against Zod schemas.
 * Replaces validated sections with parsed (stripped) values to block mass assignment.
 */
export function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    try {
      if (params) req.params = params.parse(req.params);
      if (query) req.query = query.parse(req.query);
      if (body) req.body = body.parse(req.body);
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          ok: false,
          error: 'Validation failed',
          details: err.issues.map((i) => ({
            field: i.path.join('.') || 'body',
            message: i.message,
          })),
        });
      }
      return next(err);
    }
  };
}
