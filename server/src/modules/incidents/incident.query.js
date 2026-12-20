import { buildPageMeta, parsePagination } from '../../shared/pagination.js';
import { Incident, populateIncident } from './incident.model.js';
import { toIncidentSummary } from './incident.dto.js';

/** Maximum number of candidate incidents compared for similarity. */
export const SIMILARITY_CANDIDATE_LIMIT = 500;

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

    async listAllForAnalytics() {
      return Incident.find({})
        .select('status severity serviceId createdAt resolvedAt confirmedRootCause.category dataOrigin')
        .lean();
    },

    async findForSimilarity(incidentId) {
      return populateIncident(Incident.findById(incidentId)).lean();
    },

    async listSimilarityCandidates({ excludeId, limit = SIMILARITY_CANDIDATE_LIMIT }) {
      return populateIncident(Incident.find({ _id: { $ne: excludeId } }))
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .lean();
    },

    /**
     * Find the most recent earlier resolved incident on the same service with
     * the same confirmed root-cause category (BRL-018).
     */
    async findEarlierRecurrence({ incidentId, serviceId, category, createdAt, sourceId }) {
      return Incident.findOne({
        _id: { $ne: incidentId },
        serviceId,
        status: { $in: ['Resolved', 'Closed'] },
        resolvedAt: { $ne: null },
        'confirmedRootCause.category': category,
        $or: [
          { createdAt: { $lt: createdAt } },
          { createdAt, _id: { $lt: sourceId } },
        ],
      })
        .sort({ createdAt: -1, _id: -1 })
        .select('title status resolvedAt confirmedRootCause resolutionSummary createdAt')
        .lean();
    },
  };
}
