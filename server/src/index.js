/**
 * Serverless entry point used by Vercel.
 * Builds the same Express app as local development and passes each request
 * to it. No listener and no persistent process are assumed.
 */
import { createApp } from './app.js';
import { createLogger } from './config/logger.js';

let appInstance = null;

function getApp() {
  if (!appInstance) {
    try {
      appInstance = createApp();
    } catch (error) {
      createLogger('error').error('server.configuration_failed', {
        errorName: error?.name,
        message: error?.message,
      });
      throw error;
    }
  }
  return appInstance;
}

export default function handler(req, res) {
  try {
    return getApp()(req, res);
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Server configuration is invalid' },
        requestId: null,
      }),
    );
  }
}
