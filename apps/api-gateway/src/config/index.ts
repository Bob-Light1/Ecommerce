export const config = {
  port: process.env.PORT || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',

  allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') ?? [
    'http://localhost:3000',
  ],

  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 100),
  },

  services: {
    auth: process.env.AUTH_SERVICE_URL ?? 'http://localhost:6000',
    user: process.env.USER_SERVICE_URL ?? 'http://localhost:6001',
  },
};
