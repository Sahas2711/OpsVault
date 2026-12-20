function refSummary(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) {
    const summary = { id: String(value._id), name: value.name ?? null };
    if (value.role) summary.role = value.role;
    if (value.environment) summary.environment = value.environment;
    if (value.status) summary.status = value.status;
    if (value.severity) summary.severity = value.severity;
    if (value.title) summary.title = value.title;
    return summary;
  }
  return { id: String(value), name: null };
}

function refId(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) return String(value._id);
  return String(value);
}

function mapLink(value, kind) {
  const id = refId(value);
  if (kind === 'service') {
    return typeof value === 'object' && value._id
      ? { id, name: value.name ?? null, environment: value.environment ?? null }
      : { id, name: null, environment: null };
  }
  return typeof value === 'object' && value._id
    ? { id, title: value.title ?? null, status: value.status ?? null, severity: value.severity ?? null }
    : { id, title: null, status: null, severity: null };
}

export function toRunbookSummary(runbook) {
  if (!runbook) return null;
  return {
    id: String(runbook._id),
    title: runbook.title,
    category: runbook.category,
    serviceIds: (runbook.serviceIds ?? []).map((value) => mapLink(value, 'service')),
    incidentIds: (runbook.incidentIds ?? []).map((value) => mapLink(value, 'incident')),
    createdBy: refSummary(runbook.createdBy),
    updatedBy: refSummary(runbook.updatedBy),
    dataOrigin: runbook.dataOrigin ?? 'USER',
    createdAt: runbook.createdAt,
    updatedAt: runbook.updatedAt,
  };
}

export function toRunbookDetail(runbook) {
  if (!runbook) return null;
  return {
    ...toRunbookSummary(runbook),
    instructions: runbook.instructions,
  };
}
