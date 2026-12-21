import mongoose from 'mongoose';

export const EVENT_TYPES = Object.freeze([
  'CREATED',
  'FIELD_UPDATED',
  'STATUS_CHANGED',
  'ASSIGNEE_CHANGED',
  'SEVERITY_CHANGED',
  'INVESTIGATION_UPDATED',
  'ROOT_CAUSE_CONFIRMED',
]);

/**
 * Immutable incident history.
 * The application API only appends events. No update or delete route exists.
 */
const incidentEventSchema = new mongoose.Schema(
  {
    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
    },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventType: { type: String, required: true, enum: EVENT_TYPES },
    field: { type: String, default: null },
    oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
    occurredAt: { type: Date, required: true, default: Date.now },
    version: { type: Number, required: true, min: 1 },
  },
  {
    timestamps: false,
    strict: true,
    versionKey: false,
    minimize: false,
  },
);

// Chronological history for one incident.
incidentEventSchema.index(
  { incidentId: 1, occurredAt: 1, _id: 1 },
  { name: 'incidentEvents_history' },
);
// Audit lookup by actor.
incidentEventSchema.index({ actorId: 1, occurredAt: -1 }, { name: 'incidentEvents_actor_occurredAt' });

export const IncidentEvent =
  mongoose.models.IncidentEvent || mongoose.model('IncidentEvent', incidentEventSchema);

export function toEventDto(event) {
  const actor = event.actorId && typeof event.actorId === 'object' && event.actorId._id
    ? { id: String(event.actorId._id), name: event.actorId.name ?? null, role: event.actorId.role ?? null }
    : { id: event.actorId ? String(event.actorId) : null, name: null, role: null };
  return {
    id: String(event._id),
    incidentId: String(event.incidentId),
    actor,
    eventType: event.eventType,
    field: event.field ?? null,
    oldValue: event.oldValue ?? null,
    newValue: event.newValue ?? null,
    occurredAt: event.occurredAt,
    version: event.version,
  };
}
