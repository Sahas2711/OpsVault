import { buildPageMeta, parsePagination } from '../../shared/pagination.js';
import { Incident, populateIncident } from './incident.model.js';
import { toIncidentSummary } from './incident.dto.js';

/**
 * Read-only incident queries used by other modules.
 */
export function createIncidentQueryService() {
  return {
    async exists(incidentId) {
      const found = await Incident.exists({ _id: incidentId });
      return Boolean(found);
    },

    async listByService({ serviceId, query = {} }) {
      const { page, limit, skip } = parsePagination(query);
      const filter = { serviceId };
      const [total, incidents] = await Promise.all([
        Incident.countDocuments(filter),
        populateIncident(Incident.find(filter))
          .sort({ createdAt: -1, _id: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
      ]);
      return {
        items: incidents.map(toIncidentSummary),
        meta: buildPageMeta({ total, page, limit }),
      };
    },
  };
}
