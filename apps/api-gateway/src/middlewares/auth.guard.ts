import { Request, Response, NextFunction } from 'express';
import { AuthError, ServiceUnavailableError } from '@ecommerce/error-handler';
import { config } from '../config';

export const authGuard = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization;

  if (!token) {
    return next(new AuthError('Missing authorization token'));
  }

  try {
    const response = await fetch(`${config.services.auth}/validate`, {
      headers: { Authorization: token },
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      throw new AuthError('Invalid token');
    }

    next();
  } catch {
    next(
      new ServiceUnavailableError(
        'Auth service unavailable',
        'auth'
      )
    );    
  }
};
