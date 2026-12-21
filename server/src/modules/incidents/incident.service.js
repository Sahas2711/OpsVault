import { badRequest, conflict, notFound, unprocessable } from '../../shared/errors.js';
import { buildPageMeta, parsePagination, parseSort } from '../../shared/pagination.js';
import { literalContains } from '../../shared/search.js';
import { Incident, populateIncident } from './incident.model.js';
import { toIncidentSummary, toIncidentDetail } from './incident.dto.js';
import {
  checkResolutionGate,
  getAllowedTransitions,
  isTransitionAllowed,
} from './transitions.js';
import { IncidentEvent, toEventDto } from '../audit/incidentEvent.model.js';
import {
  commitIncidentChange,
  createIncidentWithEvent,
  versionConflict,
} from '../audit/audit.service.js';

const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'severity', 'status', 'resolvedAt'];

export function createIncidentService({ serviceLookup, userLookup, runbookQuery }) {
  async function assertServiceExists(serviceId) {
    if (!(await serviceLookup.exists(serviceId))) {
      throw badRequest([{ field: 'serviceId', message: 'Service does not exist' }]);
    }
  }

  async function assertAssigneeIsEngineer(assigneeId) {
    if (!(await userLookup.isEngineer(assigneeId))) {
      throw badRequest([
        { field: 'assigneeId', message: 'Assignee must be an existing user with the Engineer role' },
      ]);
    }
  }

  async function loadPopulatedDetail(incidentId) {
    const incident = await populateIncident(Incident.findById(incidentId)).lean();
    if (!incident) {
      throw notFound('Incident not found');
    }
    return incident;
  }

  return {
    async createIncident({ input, actor }) {
      await assertServiceExists(input.serviceId);
      if (input.assigneeId) {
        await assertAssigneeIsEngineer(input.assigneeId);
      }

      const created = await createIncidentWithEvent({
        data: {
          title: input.title,
          description: input.description,
          severity: input.severity,
          serviceId: input.serviceId,
          assigneeId: input.assigneeId ?? null,
          createdBy: actor.id,
          status: 'Open',
          version: 1,
        },
        event: {
          actorId: actor.id,
          eventType: 'CREATED',
          field: 'status',
          oldValue: null,
          newValue: 'Open',
        },
      });

      const populated = await loadPopulatedDetail(created._id);
      return toIncidentDetail(populated);
    },

    async listIncidents({ query }) {
      const { page, limit, skip } = parsePagination(query);
      const sort = parseSort(query, SORTABLE_FIELDS, 'createdAt');
      const filter = {};
      if (query.status) filter.status = query.status;
      if (query.severity) filter.severity = query.severity;
      if (query.serviceId) filter.serviceId = query.serviceId;
      if (query.assigneeId) filter.assigneeId = query.assigneeId;
      if (query.q) {
        const pattern = literalContains(query.q);
        filter.$or = [{ title: pattern }, { description: pattern }];
      }

      const [total, incidents] = await Promise.all([
        Incident.countDocuments(filter),
        populateIncident(Incident.find(filter)).sort(sort).skip(skip).limit(limit).lean(),
      ]);

      return {
        items: incidents.map(toIncidentSummary),
        meta: buildPageMeta({ total, page, limit }),
      };
    },

    async getIncident({ incidentId, query = {} }) {
      const incident = await loadPopulatedDetail(incidentId);
      const { page, limit, skip } = parsePagination(query);
      const [events, total] = await Promise.all([
        IncidentEvent.find({ incidentId })
          .populate('actorId', 'name role')
          .sort({ occurredAt: 1, _id: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        IncidentEvent.countDocuments({ incidentId }),
      ]);

      const runbooks = runbookQuery ? await runbookQuery.listForIncident(incidentId) : [];
      return {
        incident: toIncidentDetail(incident),
        events: events.map(toEventDto),
        eventsMeta: buildPageMeta({ total, page, limit }),
        runbooks,
      };
    },

    async updateIncident({ incidentId, input, actor }) {
      const incident = await Incident.findById(incidentId);
      if (!incident) {
        throw notFound('Incident not found');
      }
      if (incident.version !== input.expectedVersion) {
        throw versionConflict();
      }

      const setFields = {};
      const oldValues = {};
      const events = [];

      if (input.title !== undefined && input.title !== incident.title) {
        setFields.title = input.title;
        oldValues.title = incident.title;
        events.push({
          actorId: actor.id,
          eventType: 'FIELD_UPDATED',
          field: 'title',
          oldValue: incident.title,
          newValue: input.title,
        });
      }
      if (input.description !== undefined && input.description !== incident.description) {
        setFields.description = input.description;
        oldValues.description = incident.description;
        events.push({
          actorId: actor.id,
          eventType: 'FIELD_UPDATED',
          field: 'description',
          oldValue: incident.description,
          newValue: input.description,
        });
      }
      if (input.severity !== undefined && input.severity !== incident.severity) {
        setFields.severity = input.severity;
        oldValues.severity = incident.severity;
        events.push({
          actorId: actor.id,
          eventType: 'SEVERITY_CHANGED',
          field: 'severity',
          oldValue: incident.severity,
          newValue: input.severity,
        });
      }
      if (input.assigneeId !== undefined) {
        const currentAssignee = incident.assigneeId ? String(incident.assigneeId) : null;
        const nextAssignee = input.assigneeId ?? null;
        if (nextAssignee !== currentAssignee) {
          if (nextAssignee) {
            await assertAssigneeIsEngineer(nextAssignee);
          }
          setFields.assigneeId = nextAssignee;
          oldValues.assigneeId = incident.assigneeId ?? null;
          events.push({
            actorId: actor.id,
            eventType: 'ASSIGNEE_CHANGED',
            field: 'assigneeId',
            oldValue: currentAssignee,
            newValue: nextAssignee,
          });
        }
      }

      if (Object.keys(setFields).length === 0) {
        return toIncidentDetail(await loadPopulatedDetail(incidentId));
      }

      await commitIncidentChange({
        incidentId,
        baseVersion: input.expectedVersion,
        setFields,
        oldValues,
        events,
      });
      return toIncidentDetail(await loadPopulatedDetail(incidentId));
    },

    async transitionIncident({ incidentId, input, actor }) {
      const incident = await Incident.findById(incidentId);
      if (!incident) {
        throw notFound('Incident not found');
      }
      if (incident.version !== input.expectedVersion) {
        throw versionConflict();
      }
      const { toStatus } = input;
      if (!isTransitionAllowed(incident.status, toStatus)) {
        throw conflict(
          'INVALID_TRANSITION',
          `Cannot move incident from ${incident.status} to ${toStatus}`,
          { fromStatus: incident.status, allowedTransitions: getAllowedTransitions(incident.status) },
        );
      }
      if (toStatus === 'Resolved') {
        const gate = checkResolutionGate(incident);
        if (!gate.ok) {
          throw unprocessable(
            'RESOLUTION_GATE_FAILED',
            'Incident does not meet the resolution requirements',
            gate.missing,
          );
        }
      }

      const setFields = { status: toStatus };
      const oldValues = { status: incident.status };
      if (toStatus === 'Resolved') {
        // resolvedAt is the most recent entry into Resolved (BRL-017 / OI-11).
        setFields.resolvedAt = new Date();
        oldValues.resolvedAt = incident.resolvedAt ?? null;
      }

      await commitIncidentChange({
        incidentId,
        baseVersion: input.expectedVersion,
        setFields,
        oldValues,
        events: [
          {
            actorId: actor.id,
            eventType: 'STATUS_CHANGED',
            field: 'status',
            oldValue: incident.status,
            newValue: toStatus,
          },
        ],
      });
      return toIncidentDetail(await loadPopulatedDetail(incidentId));
    },

    async listEvents({ incidentId, query }) {
      const exists = await Incident.exists({ _id: incidentId });
      if (!exists) {
        throw notFound('Incident not found');
      }
      const { page, limit, skip } = parsePagination(query);
      const sort = parseSort(query, ['occurredAt', 'version'], 'occurredAt', 'asc');
      const [total, events] = await Promise.all([
        IncidentEvent.countDocuments({ incidentId }),
        IncidentEvent.find({ incidentId })
          .populate('actorId', 'name role')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
      ]);
      return {
        items: events.map(toEventDto),
        meta: buildPageMeta({ total, page, limit }),
      };
    },
  };
}
