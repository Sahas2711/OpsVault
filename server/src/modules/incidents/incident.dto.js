function refSummary(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) {
    const summary = { id: String(value._id), name: value.name ?? null };
    if (value.role) summary.role = value.role;
    if (value.environment) summary.environment = value.environment;
    return summary;
  }
  return { id: String(value), name: null };
}

function refId(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) return String(value._id);
  return String(value);
}

export function toIncidentSummary(incident) {
  if (!incident) return null;
  return {
    id: String(incident._id),
    title: incident.title,
    severity: incident.severity,
    status: incident.status,
    serviceId: refId(incident.serviceId),
    service: refSummary(incident.serviceId),
    assigneeId: refId(incident.assigneeId),
    assignee: refSummary(incident.assigneeId),
    createdBy: refSummary(incident.createdBy),
    version: incident.version,
    resolvedAt: incident.resolvedAt ?? null,
    createdAt: incident.createdAt,
    updatedAt: incident.updatedAt,
    dataOrigin: incident.dataOrigin ?? 'USER',
    confirmedRootCauseCategory: incident.confirmedRootCause?.category ?? null,
  };
}

export function toIncidentDetail(incident) {
  const base = toIncidentSummary(incident);
  return {
    ...base,
    description: incident.description,
    symptoms: incident.symptoms ?? [],
    impact: incident.impact ?? '',
    suspectedRootCauses: (incident.suspectedRootCauses ?? []).map((cause) => ({
      id: String(cause._id),
      description: cause.description,
      createdBy: refSummary(cause.createdBy),
      createdAt: cause.createdAt,
    })),
    confirmedRootCause: incident.confirmedRootCause
      ? {
          description: incident.confirmedRootCause.description,
          category: incident.confirmedRootCause.category,
          confirmedBy: refSummary(incident.confirmedRootCause.confirmedBy),
          confirmedAt: incident.confirmedRootCause.confirmedAt,
        }
      : null,
    resolutionSummary: incident.resolutionSummary ?? null,
    timeline: (incident.timeline ?? []).map((entry) => ({
      id: String(entry._id),
      body: entry.body,
      author: refSummary(entry.authorId),
      authorId: refId(entry.authorId),
      createdAt: entry.createdAt,
    })),
    actions: (incident.actions ?? []).map((action) => ({
      id: String(action._id),
      description: action.description,
      type: action.type,
      status: action.status,
      ownerId: refId(action.ownerId),
      owner: refSummary(action.ownerId),
      createdAt: action.createdAt,
      updatedAt: action.updatedAt,
    })),
  };
}

export { refId, refSummary };
