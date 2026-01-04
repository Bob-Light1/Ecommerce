import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/gateway-health', (_, res) => {
  res.json({
    status: 'UP',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
  });
});
