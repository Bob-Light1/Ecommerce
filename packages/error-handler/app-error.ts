// Payload d'erreur sérialisable
export interface ErrorDetails {
  [key: string]: unknown;
}

//Classe de base pour toutes les erreurs applicatives
export class AppError extends Error {
  readonly statusCode: number;
  readonly isOperational: boolean;
  readonly details?: ErrorDetails;
  readonly timestamp: string;

  constructor(options: {
    message: string;
    statusCode: number;
    details?: ErrorDetails;
    isOperational?: boolean;
  }) {
    super(options.message);

    this.statusCode = options.statusCode;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
    this.timestamp = new Date().toISOString();

    Error.captureStackTrace(this, this.constructor);
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      status: 'error',
      message: this.message,
      statusCode: this.statusCode,
      timestamp: this.timestamp,
      ...(this.details && { details: this.details }),
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                                HTTP ERRORS                                 */
/* -------------------------------------------------------------------------- */

export class NotFoundError extends AppError {
  constructor(resource?: string) {
    super({
      message: resource ? `${resource} not found` : 'Resource not found',
      statusCode: 404,
      details: resource ? { resource } : undefined,
    });
  }
}

export class ValidationError extends AppError {
  constructor(details?: ErrorDetails, message = 'Invalid request data') {
    super({
      message,
      statusCode: 400,
      details,
    });
  }
}

export class AuthError extends AppError {
  constructor(reason?: string) {
    super({
      message: 'Unauthorized',
      statusCode: 401,
      details: reason ? { reason } : undefined,
    });
  }
}

export class ForbiddenError extends AppError {
  constructor(requiredPermission?: string) {
    super({
      message: 'Forbidden access',
      statusCode: 403,
      details: requiredPermission
        ? { requiredPermission }
        : undefined,
    });
  }
}

export class ConflictError extends AppError {
  constructor(details?: ErrorDetails) {
    super({
      message: 'Resource conflict',
      statusCode: 409,
      details,
    });
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super({
      message: 'Too many requests, please try again later',
      statusCode: 429,
      details: retryAfter ? { retryAfter } : undefined,
    });
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(service?: string, message?: string) {
    super({
      message: 'Service temporarily unavailable',
      statusCode: 503,
      details: service ? { service } : undefined,
    });
  }
}


export class GatewayTimeoutError extends AppError {
  constructor(service?: string) {
    super({
      message: 'Gateway timeout',
      statusCode: 504,
      details: service ? { service } : undefined,
    });
  }
}

/* -------------------------------------------------------------------------- */
/*                               DATABASE ERROR                               */
/* -------------------------------------------------------------------------- */

export class DatabaseError extends AppError {
  constructor(details?: ErrorDetails, message = 'Database error') {
    super({
      message,
      statusCode: 500,
      details,
      isOperational: true,
    });
  }

  static fromMongo(error: unknown): DatabaseError {
    const mongoError = error as any;

    if (mongoError?.code === 11000) {
      const field = Object.keys(mongoError.keyPattern ?? {})[0];
      return new DatabaseError(
        {
          field,
          message: `${field} already exists`,
        },
        'Duplicate entry'
      );
    }

    return new DatabaseError({
      message: mongoError?.message ?? 'Unknown database error',
      code: mongoError?.code,
    });
  }
}

/* -------------------------------------------------------------------------- */
/*                                TYPE GUARD                                  */
/* -------------------------------------------------------------------------- */

export function isOperationalError(
  error: unknown
): error is AppError {
  return error instanceof AppError && error.isOperational;
}
