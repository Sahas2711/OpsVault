import express from 'express';
import helmet from 'helmet';
import { loadEnv } from './config/env.js';
import { createLogger } from './config/logger.js';
import { getConnectionState, pingDatabase } from './config/database.js';
import { requestId } from './middleware/requestId.js';
import { createRequestLogger } from './middleware/requestLogging.js';
import { createCorsMiddleware } from './middleware/cors.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { createDatabaseMiddleware } from './middleware/databaseReady.js';
import { notFoundHandler } from './middleware/notFound.js';
import { createErrorHandler } from './middleware/errorHandler.js';
import { databaseUnavailable } from './shared/errors.js';
import { sendSuccess } from './shared/response.js';
import { createApiRouter } from './routes.js';

/**
 * Build the Express application.
 *
 * The same factory is used by local development (src/server.js) and by the
 * serverless entry (src/index.js). It does not call app.listen().
 */
export function createApp(options = {}) {
  const config = options.config ?? loadEnv(options.env ?? process.env);
  const logger = options.logger ?? createLogger(config.logLevel);

  const app = express();
  app.disable('x-powered-by');
  // Vercel forwards requests through one proxy layer; local development has none.
  app.set('trust proxy', config.isProduction ? 1 : false);

  app.use(requestId);
  app.use(helmet());
  app.use(createRequestLogger({ logger }));
  app.use(createCorsMiddleware(config));
  app.use(express.json({ limit: '100kb' }));

  // Liveness: the API process is reachable. This does not touch the database.
  const liveness = (req, res) =>
    sendSuccess(res, {
      data: {
        status: 'ok',
        database: getConnectionState(),
        uptimeSeconds: Math.round(process.uptime()),
      },
      requestId: req.id,
    });
  app.get('/health', liveness);
  app.get('/api/v1/health', liveness);

  // Readiness: the API can serve requests that need the database.
  app.get('/api/v1/health/ready', async (req, res, next) => {
    const databaseReady = await pingDatabase();
    if (!databaseReady) {
      return next(databaseUnavailable());
    }
    return sendSuccess(res, {
      data: { status: 'ready', database: 'connected' },
      requestId: req.id,
    });
  });

  const limiters = createRateLimiters(config);
  const databaseMiddleware = createDatabaseMiddleware({ config, logger });
  app.use(
    '/api/v1',
    databaseMiddleware,
    createApiRouter({ config, logger, limiters }),
  );

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger }));

  return app;
}
