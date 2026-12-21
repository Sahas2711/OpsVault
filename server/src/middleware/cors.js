import cors from 'cors';

/**
 * CORS allows only the configured origins. Requests without an Origin header
 * (curl, server-to-server, health checks) pass through without CORS headers.
 * No wildcard origin is ever used.
 */
export function createCorsMiddleware(config) {
  const allowed = new Set(config.clientOrigins);
  return cors({
    origin(origin, callback) {
      if (!origin || allowed.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: false,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  });
}
