import { Router } from 'express';
import { config } from '../config';

export const infoRouter = Router();

infoRouter.get('/gateway-info', (_, res) => {
  res.json({
    name: 'API Gateway',
    services: Object.keys(config.services),
  });
});
