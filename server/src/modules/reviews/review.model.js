import mongoose from 'mongoose';

export const REVIEW_ACTION_STATUSES = Object.freeze(['Open', 'InProgress', 'Done']);

const reviewActionSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: REVIEW_ACTION_STATUSES, default: 'Open', required: true },
  },
  { strict: true, versionKey: false },
);

/**
 * Post-incident review (stretch Module H). One review per incident enforced by
 * a unique index on incidentId.
 */
const reviewSchema = new mongoose.Schema(
  {
    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
      unique: true,
    },
    summary: { type: String, required: true, maxlength: 10000 },
    rootCause: { type: String, required: true, maxlength: 5000 },
    impactAssessment: { type: String, required: true, maxlength: 5000 },
    resolutionDetails: { type: String, required: true, maxlength: 5000 },
    lessonsLearned: { type: String, required: true, maxlength: 5000 },
    actions: { type: [reviewActionSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false,
  },
);

export const Review = mongoose.models.PostIncidentReview || mongoose.model('PostIncidentReview', reviewSchema);

export const REVIEW_POPULATE = Object.freeze([
  { path: 'actions.ownerId', select: 'name role' },
  { path: 'createdBy', select: 'name role' },
  { path: 'updatedBy', select: 'name role' },
]);
