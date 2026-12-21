import mongoose from 'mongoose';
import { supportsTransactions } from '../../config/database.js';
import { conflict } from '../../shared/errors.js';
import { Incident } from '../incidents/incident.model.js';
import { IncidentEvent } from './incidentEvent.model.js';

export function versionConflict() {
  return conflict(
    'VERSION_CONFLICT',
    'Incident was changed by another request. Reload the latest data and retry.',
  );
}

function buildEvents(incidentId, events, version) {
  const occurredAt = new Date();
  return events.map((event) => ({
    incidentId,
    actorId: event.actorId,
    eventType: event.eventType,
    field: event.field ?? null,
    oldValue: event.oldValue ?? null,
    newValue: event.newValue ?? null,
    occurredAt: event.occurredAt ?? occurredAt,
    version,
  }));
}

/**
 * Create an incident together with its CREATED audit event.
 * Uses a transaction when the deployment supports it; otherwise compensates
 * by deleting the new incident if the event write fails.
 */
export async function createIncidentWithEvent({ data, event }) {
  if (await supportsTransactions()) {
    const session = await mongoose.startSession();
    let created;
    try {
      await session.withTransaction(async () => {
        const docs = await Incident.create([data], { session });
        created = docs[0];
        await IncidentEvent.create([...buildEvents(created._id, [event], created.version)], {
          session,
        });
      });
      return created;
    } finally {
      await session.endSession();
    }
  }

  const created = await Incident.create(data);
  try {
    await IncidentEvent.create(buildEvents(created._id, [event], created.version));
  } catch (error) {
    await Incident.deleteOne({ _id: created._id });
    throw error;
  }
  return created;
}

/**
 * Apply a version-checked incident update and append its audit events.
 *
 * The incident update is conditional on the expected version, so at most one
 * concurrent writer wins. Audit events are written in the same transaction
 * when available. On deployments without transactions (standalone MongoDB),
 * a failed event write reverts the incident fields and version so a successful
 * change never exists without its audit event.
 */
export async function commitIncidentChange({ incidentId, baseVersion, setFields, oldValues, events }) {
  const update = { $set: { ...setFields }, $inc: { version: 1 } };
  const filter = { _id: incidentId, version: baseVersion };

  if (await supportsTransactions()) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const updated = await Incident.findOneAndUpdate(filter, update, {
          returnDocument: 'after',
          runValidators: true,
          session,
        });
        if (!updated) {
          throw versionConflict();
        }
        await IncidentEvent.insertMany(buildEvents(incidentId, events, updated.version), {
          session,
        });
      });
      return;
    } finally {
      await session.endSession();
    }
  }

  const updated = await Incident.findOneAndUpdate(filter, update, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!updated) {
    throw versionConflict();
  }
  try {
    await IncidentEvent.insertMany(buildEvents(incidentId, events, updated.version));
  } catch (error) {
    const revertSet = {};
    for (const key of Object.keys(setFields)) {
      revertSet[key] = oldValues[key];
    }
    await Incident.updateOne(
      { _id: incidentId, version: updated.version },
      { $set: revertSet, $inc: { version: -1 } },
    );
    throw error;
  }
}
