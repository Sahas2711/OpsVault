import mongoose from 'mongoose';
import { DATA_ORIGINS, DATA_ORIGIN_VALUES } from '../../shared/constants.js';

// Runbook category enum is a proposed default pending PR-RBK-002 approval.
export const RUNBOOK_CATEGORIES = Object.freeze([
  'Database',
  'Deployment',
  'Networking',
  'Performance',
  'Recovery',
  'Security',
  'Service Maintenance',
  'Other',
]);

export const MAX_RUNBOOK_LINKS = 20;

const runbookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    category: { type: String, required: true, enum: RUNBOOK_CATEGORIES },
    instructions: { type: String, required: true, maxlength: 20000 },
    serviceIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
      default: [],
    },
    incidentIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Incident' }],
      default: [],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dataOrigin: { type: String, enum: DATA_ORIGIN_VALUES, default: DATA_ORIGINS.USER },
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false,
  },
);

runbookSchema.index({ category: 1, updatedAt: -1 }, { name: 'runbooks_category_updatedAt' });
runbookSchema.index({ serviceIds: 1, updatedAt: -1 }, { name: 'runbooks_serviceIds_updatedAt' });
runbookSchema.index({ incidentIds: 1, updatedAt: -1 }, { name: 'runbooks_incidentIds_updatedAt' });

export const Runbook = mongoose.models.Runbook || mongoose.model('Runbook', runbookSchema);

export const RUNBOOK_POPULATE = Object.freeze([
  { path: 'serviceIds', select: 'name environment' },
  { path: 'incidentIds', select: 'title status severity' },
  { path: 'createdBy', select: 'name role' },
  { path: 'updatedBy', select: 'name role' },
]);
