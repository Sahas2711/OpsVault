import mongoose from 'mongoose';
import { DATA_ORIGINS, DATA_ORIGIN_VALUES } from '../../shared/constants.js';
import { INCIDENT_STATUSES } from './transitions.js';

// Severity labels are proposed defaults pending OI-04 approval.
export const INCIDENT_SEVERITIES = Object.freeze(['SEV1', 'SEV2', 'SEV3', 'SEV4']);

// Controlled root-cause category list (proposed pending OI-06 approval).
export const ROOT_CAUSE_CATEGORIES = Object.freeze([
  'Application Defect',
  'Configuration Error',
  'Capacity',
  'Database',
  'Network',
  'Dependency Failure',
  'Change Management',
  'Security',
  'Human Error',
  'Other',
]);

export const ACTION_TYPES = Object.freeze(['Corrective', 'Preventive']);
export const ACTION_STATUSES = Object.freeze(['Open', 'InProgress', 'Done']);

// Bounded embedded arrays (proposed safeguard PD-06).
export const MAX_SYMPTOMS = 30;
export const MAX_SUSPECTED_CAUSES = 50;
export const MAX_TIMELINE_ENTRIES = 200;
export const MAX_ACTIONS = 100;

const suspectedRootCauseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { strict: true, versionKey: false },
);

const confirmedRootCauseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, enum: ROOT_CAUSE_CATEGORIES },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    confirmedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false, strict: true, versionKey: false },
);

const timelineEntrySchema = new mongoose.Schema(
  {
    body: { type: String, required: true, maxlength: 5000 },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { strict: true, versionKey: false },
);

const actionItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    type: { type: String, required: true, enum: ACTION_TYPES },
    status: { type: String, required: true, enum: ACTION_STATUSES, default: 'Open' },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    createdAt: { type: Date, required: true, default: Date.now },
    updatedAt: { type: Date, required: true, default: Date.now },
  },
  { strict: true, versionKey: false },
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 160 },
    description: { type: String, required: true, maxlength: 10000 },
    severity: { type: String, required: true, enum: INCIDENT_SEVERITIES },
    status: { type: String, required: true, enum: INCIDENT_STATUSES, default: 'Open' },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resolvedAt: { type: Date, default: null },
    // Optimistic concurrency token (ADR-004 / D-09). Starts at 1, increments on every write.
    version: { type: Number, required: true, default: 1, min: 1 },
    symptoms: {
      type: [{ type: String, maxlength: 2000 }],
      default: [],
      validate: {
        validator: (items) => items.length <= MAX_SYMPTOMS,
        message: `An incident can have at most ${MAX_SYMPTOMS} symptoms`,
      },
    },
    impact: { type: String, default: '', maxlength: 5000 },
    suspectedRootCauses: {
      type: [suspectedRootCauseSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= MAX_SUSPECTED_CAUSES,
        message: `An incident can have at most ${MAX_SUSPECTED_CAUSES} suspected root causes`,
      },
    },
    confirmedRootCause: { type: confirmedRootCauseSchema, default: null },
    resolutionSummary: { type: String, default: null, maxlength: 5000 },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
      validate: {
        validator: (items) => items.length <= MAX_TIMELINE_ENTRIES,
        message: `An incident can have at most ${MAX_TIMELINE_ENTRIES} timeline entries`,
      },
    },
    actions: {
      type: [actionItemSchema],
      default: [],
      validate: {
        validator: (items) => items.length <= MAX_ACTIONS,
        message: `An incident can have at most ${MAX_ACTIONS} action items`,
      },
    },
    dataOrigin: { type: String, enum: DATA_ORIGIN_VALUES, default: DATA_ORIGINS.USER },
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false,
  },
);

// Indexes follow docs/04-design/Indexing-Strategy.md and real query patterns.
incidentSchema.index({ status: 1, createdAt: -1, _id: 1 }, { name: 'incidents_status_createdAt' });
incidentSchema.index({ severity: 1, createdAt: -1, _id: 1 }, { name: 'incidents_severity_createdAt' });
incidentSchema.index({ serviceId: 1, status: 1, createdAt: -1 }, { name: 'incidents_service_status' });
incidentSchema.index({ assigneeId: 1, status: 1, createdAt: -1 }, { name: 'incidents_assignee_status' });
incidentSchema.index(
  { 'confirmedRootCause.category': 1, serviceId: 1, resolvedAt: -1 },
  { name: 'incidents_recurrence_lookup' },
);
incidentSchema.index({ createdAt: -1, _id: -1 }, { name: 'incidents_createdAt_id' });

export const Incident = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);

export const INCIDENT_POPULATE = Object.freeze([
  { path: 'serviceId', select: 'name environment' },
  { path: 'assigneeId', select: 'name role' },
  { path: 'createdBy', select: 'name role' },
  { path: 'suspectedRootCauses.createdBy', select: 'name role' },
  { path: 'confirmedRootCause.confirmedBy', select: 'name role' },
  { path: 'timeline.authorId', select: 'name role' },
  { path: 'actions.ownerId', select: 'name role' },
]);

export function populateIncident(query) {
  return query.populate(INCIDENT_POPULATE);
}
