import { sendSuccess } from '../../shared/response.js';

export function createAnalyticsController({ analyticsService }) {
  return {
    async summary(req, res) {
      const summary = await analyticsService.getSummary();
      return sendSuccess(res, { data: { summary }, requestId: req.id });
    },
  };
}
