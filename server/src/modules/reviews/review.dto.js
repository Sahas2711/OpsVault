function refSummary(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) {
    return { id: String(value._id), name: value.name ?? null, role: value.role ?? null };
  }
  return { id: String(value), name: null, role: null };
}

export function toReviewDto(review) {
  if (!review) return null;
  return {
    id: String(review._id),
    incidentId: String(review.incidentId),
    summary: review.summary,
    rootCause: review.rootCause,
    impactAssessment: review.impactAssessment,
    resolutionDetails: review.resolutionDetails,
    lessonsLearned: review.lessonsLearned,
    actions: (review.actions ?? []).map((action) => ({
      id: String(action._id),
      description: action.description,
      ownerId: action.ownerId && typeof action.ownerId === 'object' ? String(action.ownerId._id) : action.ownerId ? String(action.ownerId) : null,
      owner: refSummary(action.ownerId),
      status: action.status,
    })),
    createdBy: refSummary(review.createdBy),
    updatedBy: refSummary(review.updatedBy),
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}
