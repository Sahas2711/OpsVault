import mongoose from 'mongoose';
import { badRequest, conflict, notFound } from '../../shared/errors.js';
import {
  Incident,
  MAX_ACTIONS,
  MAX_SUSPECTED_CAUSES,
  MAX_TIMELINE_ENTRIES,
  populateIncident,
} from '../incidents/incident.model.js';
import { toIncidentDetail } from '../incidents/incident.dto.js';
import { commitIncidentChange, versionConflict } from '../audit/audit.service.js';

function plainTimeline(doc) {
  return (doc.timeline ?? []).map((entry) => ({
    _id: entry._id,
    body: entry.body,
    authorId: entry.authorId,
    createdAt: entry.createdAt,
  }));
}

function plainSuspected(doc) {
  return (doc.suspectedRootCauses ?? []).map((cause) => ({
    _id: cause._id,
    description: cause.description,
    createdBy: cause.createdBy,
    createdAt: cause.createdAt,
  }));
}

function plainActions(doc) {
  return (doc.actions ?? []).map((action) => ({
    _id: action._id,
    description: action.description,
    type: action.type,
    status: action.status,
    ownerId: action.ownerId ?? null,
    createdAt: action.createdAt,
    updatedAt: action.updatedAt,
  }));
}

async function loadDetail(incidentId) {
  const incident = await populateIncident(Incident.findById(incidentId)).lean();
  if (!incident) throw notFound('Incident not found');
  return toIncidentDetail(incident);
}

export function createInvestigationService({ userLookup }) {
  async function loadForWrite(incidentId, expectedVersion) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw notFound('Incident not found');
    if (expectedVersion !== undefined && incident.version !== expectedVersion) {
      throw versionConflict();
    }
    return incident;
  }

  async function assertOwnerExists(ownerId) {
    if (ownerId && !(await userLookup.exists(ownerId))) {
      throw badRequest([{ field: 'ownerId', message: 'Action owner does not exist' }]);
    }
  }

  return {
    /** Append-only investigation timeline note (PR-INV-001, BRL-013). */
    async appendTimeline({ incidentId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      const current = plainTimeline(incident);
      if (current.length >= MAX_TIMELINE_ENTRIES) {
        throw badRequest([
          {
            field: 'body',
            message: `Timeline entries are limited to ${MAX_TIMELINE_ENTRIES} per incident`,
          },
        ]);
      }
      const entry = {
        _id: new mongoose.Types.ObjectId(),
        body: input.body,
        authorId: actor.id,
        createdAt: new Date(),
      };
      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields: { timeline: [...current, entry] },
        oldValues: { timeline: current },
        events: [
          {
            actorId: actor.id,
            eventType: 'INVESTIGATION_UPDATED',
            field: 'timeline',
            oldValue: null,
            newValue: input.body,
          },
        ],
      });
      return loadDetail(incidentId);
    },

    /** Replace symptoms and/or impact (PR-INV-002). */
    async updateInvestigation({ incidentId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      const setFields = {};
      const oldValues = {};
      const events = [];

      if (input.symptoms !== undefined) {
        const next = input.symptoms.map((symptom) => symptom.trim());
        const previous = incident.symptoms ?? [];
        setFields.symptoms = next;
        oldValues.symptoms = previous;
        events.push({
          actorId: actor.id,
          eventType: 'INVESTIGATION_UPDATED',
          field: 'symptoms',
          oldValue: previous,
          newValue: next,
        });
      }
      if (input.impact !== undefined) {
        const previous = incident.impact ?? '';
        setFields.impact = input.impact;
        oldValues.impact = previous;
        events.push({
          actorId: actor.id,
          eventType: 'INVESTIGATION_UPDATED',
          field: 'impact',
          oldValue: previous,
          newValue: input.impact,
        });
      }

      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields,
        oldValues,
        events,
      });
      return loadDetail(incidentId);
    },

    /** Append a suspected root cause; several are allowed (PR-INV-003, BRL-014). */
    async addSuspectedCause({ incidentId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      const current = plainSuspected(incident);
      if (current.length >= MAX_SUSPECTED_CAUSES) {
        throw badRequest([
          {
            field: 'description',
            message: `Suspected root causes are limited to ${MAX_SUSPECTED_CAUSES} per incident`,
          },
        ]);
      }
      const cause = {
        _id: new mongoose.Types.ObjectId(),
        description: input.description,
        createdBy: actor.id,
        createdAt: new Date(),
      };
      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields: { suspectedRootCauses: [...current, cause] },
        oldValues: { suspectedRootCauses: current },
        events: [
          {
            actorId: actor.id,
            eventType: 'INVESTIGATION_UPDATED',
            field: 'suspectedRootCauses',
            oldValue: null,
            newValue: input.description,
          },
        ],
      });
      return loadDetail(incidentId);
    },

    /** Set the single confirmed root cause and resolution summary (PR-INV-004, BRL-008). */
    async setConfirmedCause({ incidentId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      if (incident.confirmedRootCause) {
        throw conflict(
          'CONFIRMED_CAUSE_EXISTS',
          'A confirmed root cause already exists for this incident',
        );
      }
      const setFields = {
        confirmedRootCause: {
          description: input.description,
          category: input.category,
          confirmedBy: actor.id,
          confirmedAt: new Date(),
        },
        resolutionSummary: input.resolutionSummary,
      };
      const oldValues = {
        confirmedRootCause: null,
        resolutionSummary: incident.resolutionSummary ?? null,
      };
      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields,
        oldValues,
        events: [
          {
            actorId: actor.id,
            eventType: 'ROOT_CAUSE_CONFIRMED',
            field: 'confirmedRootCause',
            oldValue: null,
            newValue: {
              description: input.description,
              category: input.category,
              resolutionSummary: input.resolutionSummary,
            },
          },
        ],
      });
      return loadDetail(incidentId);
    },

    /** Add a corrective or preventive action item (PR-INV-005). */
    async addAction({ incidentId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      await assertOwnerExists(input.ownerId ?? null);
      const current = plainActions(incident);
      if (current.length >= MAX_ACTIONS) {
        throw badRequest([
          {
            field: 'description',
            message: `Action items are limited to ${MAX_ACTIONS} per incident`,
          },
        ]);
      }
      const now = new Date();
      const action = {
        _id: new mongoose.Types.ObjectId(),
        description: input.description,
        type: input.type,
        status: 'Open',
        ownerId: input.ownerId ?? null,
        createdAt: now,
        updatedAt: now,
      };
      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields: { actions: [...current, action] },
        oldValues: { actions: current },
        events: [
          {
            actorId: actor.id,
            eventType: 'INVESTIGATION_UPDATED',
            field: 'actions',
            oldValue: null,
            newValue: { actionId: String(action._id), description: input.description, type: input.type },
          },
        ],
      });
      return loadDetail(incidentId);
    },

    /** Change the completion status of one action item. */
    async updateAction({ incidentId, actionId, input, actor }) {
      const incident = await loadForWrite(incidentId, input.expectedVersion);
      const current = plainActions(incident);
      const index = current.findIndex((action) => String(action._id) === actionId);
      if (index === -1) {
        throw notFound('Action item not found');
      }
      const previousStatus = current[index].status;
      const next = current.map((action, position) =>
        position === index
          ? { ...action, status: input.status, updatedAt: new Date() }
          : action,
      );
      await commitIncidentChange({
        incidentId,
        baseVersion: incident.version,
        setFields: { actions: next },
        oldValues: { actions: current },
        events: [
          {
            actorId: actor.id,
            eventType: 'INVESTIGATION_UPDATED',
            field: 'actions',
            oldValue: { actionId, status: previousStatus },
            newValue: { actionId, status: input.status },
          },
        ],
      });
      return loadDetail(incidentId);
    },
  };
}
