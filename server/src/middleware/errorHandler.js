import { AppError } from '../shared/errors.js';

const DUPLICATE_MESSAGE = 'A resource with this unique value already exists';

function normalizeError(error) {
  if (error instanceof AppError) {
    return {
      status: error.status,
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  if (error && error.type === 'entity.parse.failed') {
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Request body must be valid JSON' };
  }

  if (error && error.type === 'entity.too.large') {
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Request body is too large' };
  }

  if (error && error.name === 'ValidationError' && error.errors) {
    return {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details: Object.values(error.errors).map((item) => ({
        field: item.path || 'body',
        message: item.message,
      })),
    };
  }

  if (error && error.name === 'CastError') {
    return {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details: [{ field: error.path || 'body', message: 'Invalid value' }],
    };
  }

  if (error && error.code === 11000) {
    return { status: 409, code: 'DUPLICATE_RESOURCE', message: DUPLICATE_MESSAGE };
  }

  // body-parser and Express HTTP errors (for example malformed URL encoding).
  if (error && Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return {
      status: error.status,
      code: error.status === 404 ? 'RESOURCE_NOT_FOUND' : 'VALIDATION_ERROR',
      message: error.status === 404 ? 'Resource not found' : 'Request could not be processed',
    };
  }

  return { status: 500, code: 'INTERNAL_ERROR', message: 'Internal server error' };
}

export function createErrorHandler({ logger }) {
  // Express identifies error handlers by their four parameters.
  return function errorHandler(error, req, res, next) {
    if (res.headersSent) {
      return next(error);
    }

    const normalized = normalizeError(error);
    const logMeta = {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl?.split('?')[0],
      status: normalized.status,
      code: normalized.code,
      errorName: error?.name,
    };

    if (normalized.status >= 500) {
      logger.error('request.failed', { ...logMeta, errorMessage: error?.message });
    } else {
      logger.warn('request.rejected', logMeta);
    }

    const body = {
      success: false,
      error: {
        code: normalized.code,
        message: normalized.message,
        ...(normalized.details ? { details: normalized.details } : {}),
      },
      requestId: req.id,
    };

    return res.status(normalized.status).json(body);
  };
}
