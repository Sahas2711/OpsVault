import { Runbook } from './runbook.model.js';

/** Read-only runbook lookups used by other modules. */
export function createRunbookQueryService() {
  return {
    async listForIncident(incidentId) {
      const runbooks = await Runbook.find({ incidentIds: incidentId })
        .select('title category updatedAt')
        .sort({ updatedAt: -1, _id: -1 })
        .lean();
      return runbooks.map((runbook) => ({
        id: String(runbook._id),
        title: runbook.title,
        category: runbook.category,
        updatedAt: runbook.updatedAt,
      }));
    },

    async listByIncidentIds(incidentIds) {
      if (!incidentIds || incidentIds.length === 0) return [];
      const runbooks = await Runbook.find({ incidentIds: { $in: incidentIds } })
        .select('title category incidentIds')
        .sort({ updatedAt: -1, _id: -1 })
        .lean();
      return runbooks.map((runbook) => ({
        id: String(runbook._id),
        title: runbook.title,
        category: runbook.category,
        incidentIds: (runbook.incidentIds ?? []).map((id) => String(id)),
      }));
    },
  };
}
