/**
 * Response envelope helpers.
 * Success: { success: true, data, meta, requestId }
 * Error:   { success: false, error: { code, message, details? }, requestId }
 */

export function sendSuccess(res, { status = 200, data = {}, meta, requestId }) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  if (requestId) body.requestId = requestId;
  return res.status(status).json(body);
}
