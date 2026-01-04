import proxy from 'express-http-proxy';
import {
  ServiceUnavailableError,
  GatewayTimeoutError,
} from '@ecommerce/error-handler';
import { generateRequestId } from '../utils/request-id';

export const createProxy = (url: string, serviceName: string) =>
  proxy(url, {
    timeout: 30000,
    proxyReqPathResolver: (req) => req.url,

    proxyErrorHandler: (err, _res, next) => {
      if (['ECONNREFUSED', 'ENOTFOUND'].includes(err.code)) {
        return next(
          new ServiceUnavailableError(`${serviceName} unavailable`, serviceName)
        );
      }

      if (['ETIMEDOUT', 'ESOCKETTIMEDOUT'].includes(err.code)) {
        return next(
          new GatewayTimeoutError(`${serviceName} timeout`)
        );
      }

      next(
        new ServiceUnavailableError(
          `Error communicating with ${serviceName}`,
          serviceName
        )
      );
    },

    proxyReqOptDecorator: (opts, req) => {
      opts.headers = {
        ...opts.headers,
        'X-Request-ID': generateRequestId(),
        'X-Forwarded-By': 'api-gateway',
        Authorization: req.headers.authorization ?? '',
      };
      return opts;
    },
  });
