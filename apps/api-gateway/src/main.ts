import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { config } from './config';
import { rateLimiter } from './middlewares/rate-limit';
import { proxyLogger } from './middlewares/proxy.logger';
import { createProxy } from './proxy/create-proxy';
import { authGuard } from './middlewares/auth.guard';
import { healthRouter } from './routes/health.route';
import { infoRouter } from './routes/info.route';

import {
  errorMiddleware,
  notFoundMiddleware,
} from '@ecommerce/error-handler';

export const app = express();

app.use(helmet());
app.use(cors({ origin: config.allowedOrigins, credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());
app.use(rateLimiter);

app.use(healthRouter);
app.use(infoRouter);

// Protected services
app.use(
  '/services/user',
  authGuard,
  proxyLogger('User'),
  createProxy(config.services.user, 'User')
);

app.use(notFoundMiddleware);
app.use(errorMiddleware);
