import { notFound } from '../shared/errors.js';

export function notFoundHandler(req, res, next) {
  next(notFound('Resource not found'));
}
