import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from './app-error.js';

export function notFoundMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  next(new NotFoundError(req.originalUrl));
}
