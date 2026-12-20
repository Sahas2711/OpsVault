import { notFound } from '../../shared/errors.js';
import { refId } from '../incidents/incident.dto.js';
import { modelDescription, scoreSimilarity, SIMILARITY_MODEL } from './similarity.js';

const DEFAULT_LIMIT = 5;

function isResolvedStatus(status) {
  return status === 'Resolved' || status === 'Closed';
}

function resolveTime(incident) {
  if (!incident.resolvedAt) return 0;
  return new Date(incident.resolvedAt).getTime();
}

function compareMatches(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  const resolvedDiff = resolveTime(b.candidate) - resolveTime(a.candidate);
  if (resolvedDiff !== 0) return resolvedDiff;
  return String(a.candidate._id).localeCompare(String(b.candidate._id));
}

function serviceSummary(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) {
    return { id: String(value._id), name: value.name ?? null, environment: value.environment ?? null };
  }
  return { id: String(value), name: null, environment: null };
}

function candidateDto(candidate) {
  return {
    id: String(candidate._id),
    title: candidate.title,
    description: candidate.description,
    severity: candidate.severity,
    status: candidate.status,
    service: serviceSummary(candidate.serviceId),
    resolvedAt: candidate.resolvedAt ?? null,
    createdAt: candidate.createdAt,
    confirmedRootCause: candidate.confirmedRootCause
      ? {
          description: candidate.confirmedRootCause.description,
          category: candidate.confirmedRootCause.category,
        }
      : null,
    resolutionSummary: candidate.resolutionSummary ?? null,
    dataOrigin: candidate.dataOrigin ?? 'USER',
  };
}

export function createSimilarityService({ incidentQuery, runbookQuery }) {
  async function computeRecurrence(source) {
    const category = source.confirmedRootCause?.category ?? null;
    if (!category) {
      // OI-07 temporary decision: recurrence cannot be confirmed without a
      // confirmed root-cause category on the current incident.
      return {
        isRecurrence: false,
        reason: 'UNCONFIRMED_CAUSE',
        explanation:
          'Recurrence cannot be determined until this incident has a confirmed root-cause category.',
        matchedIncident: null,
      };
    }

    const earlier = await incidentQuery.findEarlierRecurrence({
      incidentId: source._id,
      sourceId: source._id,
      serviceId: refId(source.serviceId),
      category,
      createdAt: source.createdAt,
    });

    if (!earlier) {
      return {
        isRecurrence: false,
        reason: 'NO_PRIOR_MATCH',
        explanation: `No earlier resolved incident on this service has the confirmed root-cause category "${category}".`,
        matchedIncident: null,
      };
    }

    return {
      isRecurrence: true,
      reason: 'MATCH',
      explanation: `An earlier resolved incident on the same service has the same confirmed root-cause category "${category}".`,
      matchedIncident: {
        id: String(earlier._id),
        title: earlier.title,
        status: earlier.status,
        resolvedAt: earlier.resolvedAt,
        confirmedRootCauseCategory: category,
        resolutionSummary: earlier.resolutionSummary ?? null,
      },
    };
  }

  return {
    async findSimilar({ incidentId, limit = DEFAULT_LIMIT }) {
      const source = await incidentQuery.findForSimilarity(incidentId);
      if (!source) {
        throw notFound('Incident not found');
      }

      const candidates = await incidentQuery.listSimilarityCandidates({ excludeId: incidentId });
      const scored = candidates
        .map((candidate) => ({
          candidate,
          ...scoreSimilarity(source, candidate, SIMILARITY_MODEL),
        }))
        .filter((match) => match.score >= SIMILARITY_MODEL.threshold)
        .sort(compareMatches)
        .slice(0, limit);

      const resolvedIds = scored
        .filter((match) => isResolvedStatus(match.candidate.status))
        .map((match) => String(match.candidate._id));
      const runbooks = await runbookQuery.listByIncidentIds(resolvedIds);

      const recurrence = await computeRecurrence(source);

      const matches = scored.map(({ candidate, score, factors }) => {
        const id = String(candidate._id);
        const linkedRunbooks = runbooks
          .filter((runbook) => runbook.incidentIds.includes(id))
          .map((runbook) => ({ id: runbook.id, title: runbook.title, category: runbook.category }));
        return {
          incident: candidateDto(candidate),
          score,
          factors,
          isResolved: isResolvedStatus(candidate.status),
          resolution: {
            summary: candidate.resolutionSummary ?? null,
            confirmedRootCause: candidate.confirmedRootCause
              ? {
                  description: candidate.confirmedRootCause.description,
                  category: candidate.confirmedRootCause.category,
                }
              : null,
            correctiveActions: (candidate.actions ?? [])
              .filter((action) => action.type === 'Corrective')
              .map((action) => ({
                id: String(action._id),
                description: action.description,
                status: action.status,
              })),
            linkedRunbooks,
          },
        };
      });

      return {
        sourceIncidentId: String(source._id),
        model: modelDescription(SIMILARITY_MODEL),
        recurrence,
        matches,
      };
    },
  };
}
