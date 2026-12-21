import { sendSuccess } from '../../shared/response.js';

export function createReviewController({ reviewService }) {
  return {
    async get(req, res) {
      const { review } = await reviewService.getReviewForIncident({
        incidentId: req.valid.params.incidentId,
      });
      return sendSuccess(res, { data: { review }, requestId: req.id });
    },

    async create(req, res) {
      const review = await reviewService.createReview({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { review }, requestId: req.id });
    },

    async update(req, res) {
      const review = await reviewService.updateReview({
        reviewId: req.valid.params.reviewId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { review }, requestId: req.id });
    },

    async addAction(req, res) {
      const review = await reviewService.addAction({
        reviewId: req.valid.params.reviewId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { review }, requestId: req.id });
    },

    async updateAction(req, res) {
      const review = await reviewService.updateAction({
        reviewId: req.valid.params.reviewId,
        actionId: req.valid.params.actionId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { review }, requestId: req.id });
    },
  };
}
