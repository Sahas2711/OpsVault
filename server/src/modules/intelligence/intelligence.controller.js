import { sendSuccess } from '../../shared/response.js';

export function createIntelligenceController({ similarityService }) {
  return {
    async similar(req, res) {
      const result = await similarityService.findSimilar({
        incidentId: req.valid.params.incidentId,
        limit: req.valid.query.limit ?? 5,
      });
      return sendSuccess(res, { data: result, requestId: req.id });
    },
  };
}
