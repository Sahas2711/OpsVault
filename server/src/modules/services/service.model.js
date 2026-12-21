import mongoose from 'mongoose';
import { DATA_ORIGINS, DATA_ORIGIN_VALUES } from '../../shared/constants.js';

// Enumerations are proposed defaults pending OI-04/PD-02/PD-03 approval.
export const ENVIRONMENTS = Object.freeze(['Development', 'Staging', 'Production']);
export const CRITICALITIES = Object.freeze(['Critical', 'High', 'Medium', 'Low']);
export const HEALTH_STATUSES = Object.freeze(['Healthy', 'Degraded', 'Down', 'Unknown']);
export const HEALTH_SOURCES = Object.freeze(['Manual', 'Simulated']);

export function normalizeServiceName(name) {
  return String(name ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    normalizedName: { type: String, required: true, unique: true },
    description: { type: String, default: '', maxlength: 2000 },
    environment: { type: String, required: true, enum: ENVIRONMENTS },
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    criticality: { type: String, required: true, enum: CRITICALITIES },
    healthStatus: { type: String, enum: HEALTH_STATUSES, default: 'Unknown' },
    healthSource: { type: String, enum: HEALTH_SOURCES, default: 'Manual' },
    dataOrigin: { type: String, enum: DATA_ORIGIN_VALUES, default: DATA_ORIGINS.USER },
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false,
  },
);

// Catalogue filter by environment and criticality.
serviceSchema.index(
  { environment: 1, criticality: 1 },
  { name: 'services_environment_criticality' },
);

export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
