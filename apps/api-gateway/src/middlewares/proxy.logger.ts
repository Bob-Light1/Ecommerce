import { Request, Response, NextFunction } from 'express';

export const proxyLogger =
  (serviceName: string) =>
  (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(
        `[${serviceName}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`
      );
    });

    next();
  };
