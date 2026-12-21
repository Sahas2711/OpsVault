import mongoose from 'mongoose';
import { badRequest, conflict, notFound, unprocessable } from '../../shared/errors.js';
import { Review, REVIEW_POPULATE } from './review.model.js';
import { toReviewDto } from './review.dto.js';

const REVIEWABLE_STATUSES = new Set(['Resolved', 'Closed']);

export function createReviewService({ incidentQuery, userLookup }) {
  async function loadPopulated(reviewId) {
    const review = await Review.findById(reviewId).populate(REVIEW_POPULATE).lean();
    if (!review) throw notFound('Review not found');
    return review;
  }

  return {
    async getReviewForIncident({ incidentId }) {
      const exists = await incidentQuery.exists(incidentId);
      if (!exists) throw notFound('Incident not found');
      const review = await Review.findOne({ incidentId }).populate(REVIEW_POPULATE).lean();
      return { review: toReviewDto(review) };
    },

    async createReview({ incidentId, input, actor }) {
      const incident = await incidentQuery.findForSimilarity(incidentId);
      if (!incident) throw notFound('Incident not found');
      if (!REVIEWABLE_STATUSES.has(incident.status)) {
        throw unprocessable(
          'INCIDENT_NOT_REVIEWABLE',
          'Post-incident reviews can only be created for Resolved or Closed incidents',
          [{ field: 'status', message: `Incident status is ${incident.status}` }],
        );
      }
      const existing = await Review.findOne({ incidentId }).select('_id').lean();
      if (existing) {
        throw conflict('REVIEW_ALREADY_EXISTS', 'A post-incident review already exists for this incident');
      }
      try {
        const created = await Review.create({
          incidentId,
          summary: input.summary,
          rootCause: input.rootCause,
          impactAssessment: input.impactAssessment,
          resolutionDetails: input.resolutionDetails,
          lessonsLearned: input.lessonsLearned,
          actions: [],
          createdBy: actor.id,
          updatedBy: actor.id,
        });
        return toReviewDto(await loadPopulated(created._id));
      } catch (error) {
        if (error?.code === 11000) {
          throw conflict('REVIEW_ALREADY_EXISTS', 'A post-incident review already exists for this incident');
        }
        throw error;
      }
    },

    async updateReview({ reviewId, input, actor }) {
      const review = await Review.findById(reviewId);
      if (!review) throw notFound('Review not found');
      for (const field of ['summary', 'rootCause', 'impactAssessment', 'resolutionDetails', 'lessonsLearned']) {
        if (input[field] !== undefined) review[field] = input[field];
      }
      review.updatedBy = actor.id;
      await review.save();
      return toReviewDto(await loadPopulated(review._id));
    },

    async addAction({ reviewId, input, actor }) {
      const review = await Review.findById(reviewId);
      if (!review) throw notFound('Review not found');
      if (input.ownerId && !(await userLookup.exists(input.ownerId))) {
        throw badRequest([{ field: 'ownerId', message: 'Action owner does not exist' }]);
      }
      review.actions.push({
        _id: new mongoose.Types.ObjectId(),
        description: input.description,
        ownerId: input.ownerId ?? null,
        status: input.status ?? 'Open',
      });
      review.updatedBy = actor.id;
      await review.save();
      return toReviewDto(await loadPopulated(review._id));
    },

    async updateAction({ reviewId, actionId, input, actor }) {
      const review = await Review.findById(reviewId);
      if (!review) throw notFound('Review not found');
      const action = review.actions.id(actionId);
      if (!action) throw notFound('Action item not found');
      action.status = input.status;
      review.updatedBy = actor.id;
      await review.save();
      return toReviewDto(await loadPopulated(review._id));
    },
  };
}
