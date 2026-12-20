/**
 * Application error type and small helpers for consistent HTTP errors.
 * Services throw AppError. Controllers and middleware never build ad hoc
 * error bodies; the central error handler formats them.
 */
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (details, message = 'Request validation failed') =>
  new AppError(400, 'VALIDATION_ERROR', message, details);

export const unauthorized = (message = 'Authentication is required') =>
  new AppError(401, 'AUTH_REQUIRED', message);

export const forbidden = (message = 'You do not have permission for this action') =>
  new AppError(403, 'FORBIDDEN', message);

export const notFound = (message = 'Resource not found') =>
  new AppError(404, 'RESOURCE_NOT_FOUND', message);

export const duplicate = (message = 'A resource with this unique value already exists') =>
  new AppError(409, 'DUPLICATE_RESOURCE', message);

export const conflict = (code, message, details) => new AppError(409, code, message, details);

export const unprocessable = (code, message, details) => new AppError(422, code, message, details);

export const databaseUnavailable = () =>
  new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is unavailable');
