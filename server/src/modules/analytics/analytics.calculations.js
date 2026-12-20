/**
 * Pure reliability analytics calculations (Module G / PR-ANL-*).
 *
 * - Open incidents: status Open, Investigating or Mitigated.
 * - Resolved incidents: status Resolved or Closed.
 * - MTTR = mean(resolvedAt - createdAt) in hours over Resolved/Closed
 *   incidents with a resolvedAt timestamp (BRL-017, temporary OI-11 rule:
 *   resolvedAt is the most recent entry into Resolved; reopened incidents that
 *   are no longer Resolved/Closed are excluded).
 * - Recurrence (BRL-018): an incident with a confirmed category is a
 *   recurrence when an earlier resolved incident on the same service has the
 *   same confirmed category.
 */
import { INCIDENT_STATUSES } from '../incidents/transitions.js';
import { INCIDENT_SEVERITIES } from '../incidents/incident.model.js';

const OPEN_STATUSES = new Set(['Open', 'Investigating', 'Mitigated']);
const RESOLVED_STATUSES = new Set(['Resolved', 'Closed']);

function round2(value) {
  return Math.round(value * 100) / 100;
}

function monthKey(date) {
  const parsed = new Date(date);
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function idOf(value) {
  if (!value) return null;
  if (typeof value === 'object' && value._id) return String(value._id);
  return String(value);
}

function meanHours(incidents) {
  if (incidents.length === 0) return null;
  const total = incidents.reduce((sum, incident) => {
    const created = new Date(incident.createdAt).getTime();
    const resolved = new Date(incident.resolvedAt).getTime();
    return sum + Math.max(0, resolved - created) / 3600000;
  }, 0);
  return round2(total / incidents.length);
}

/**
 * Mark incidents that satisfy the BRL-018 recurrence rule.
 */
export function markRecurrences(incidents) {
  const resolvedByKey = new Map();
  for (const incident of incidents) {
    const category = incident.confirmedRootCause?.category;
    if (!category) continue;
    if (!RESOLVED_STATUSES.has(incident.status) || !incident.resolvedAt) continue;
    const key = `${idOf(incident.serviceId)}|${category}`;
    if (!resolvedByKey.has(key)) resolvedByKey.set(key, []);
    resolvedByKey.get(key).push({
      id: String(incident._id),
      createdAt: new Date(incident.createdAt).getTime(),
    });
  }
  for (const list of resolvedByKey.values()) {
    list.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  }

  const flags = new Map();
  for (const incident of incidents) {
    const category = incident.confirmedRootCause?.category;
    if (!category) {
      flags.set(String(incident._id), false);
      continue;
    }
    const key = `${idOf(incident.serviceId)}|${category}`;
    const candidates = resolvedByKey.get(key) ?? [];
    const createdAt = new Date(incident.createdAt).getTime();
    const id = String(incident._id);
    const earlier = candidates.find(
      (candidate) =>
        candidate.id !== id && (candidate.createdAt < createdAt || (candidate.createdAt === createdAt && candidate.id < id)),
    );
    flags.set(id, Boolean(earlier));
  }
  return flags;
}

/**
 * @param {object} input
 * @param {Array} input.incidents lean incident documents with status, severity,
 *   serviceId, createdAt, resolvedAt, confirmedRootCause.category
 * @param {Array} input.services lean service documents with _id and name
 */
export function computeAnalytics({ incidents, services }) {
  const serviceNames = new Map(services.map((service) => [String(service._id), service.name]));
  const recurrenceFlags = markRecurrences(incidents);

  const statusCounts = Object.fromEntries(INCIDENT_STATUSES.map((status) => [status, 0]));
  const severityCounts = Object.fromEntries(INCIDENT_SEVERITIES.map((severity) => [severity, 0]));
  const periodCounts = new Map();
  const rootCauseCounts = new Map();
  const perServiceMap = new Map();

  for (const service of services) {
    perServiceMap.set(String(service._id), {
      serviceId: String(service._id),
      serviceName: service.name,
      total: 0,
      open: 0,
      resolved: 0,
      recurrenceCount: 0,
      resolvedForMttr: [],
    });
  }

  let openIncidents = 0;
  let resolvedIncidents = 0;
  let simulatedIncidents = 0;
  let recurrenceCount = 0;
  const resolvedForMttr = [];

  for (const incident of incidents) {
    if (statusCounts[incident.status] !== undefined) statusCounts[incident.status] += 1;
    if (severityCounts[incident.severity] !== undefined) severityCounts[incident.severity] += 1;

    const period = monthKey(incident.createdAt);
    periodCounts.set(period, (periodCounts.get(period) ?? 0) + 1);

    const isOpen = OPEN_STATUSES.has(incident.status);
    const isResolved = RESOLVED_STATUSES.has(incident.status);
    if (isOpen) openIncidents += 1;
    if (isResolved) resolvedIncidents += 1;
    if (incident.dataOrigin === 'SIMULATED') simulatedIncidents += 1;

    if (isResolved && incident.resolvedAt) {
      resolvedForMttr.push(incident);
    }

    const category = incident.confirmedRootCause?.category;
    if (category) {
      rootCauseCounts.set(category, (rootCauseCounts.get(category) ?? 0) + 1);
    }

    const isRecurrence = recurrenceFlags.get(String(incident._id)) === true;
    if (isRecurrence) recurrenceCount += 1;

    const serviceId = idOf(incident.serviceId);
    if (!perServiceMap.has(serviceId)) {
      perServiceMap.set(serviceId, {
        serviceId,
        serviceName: serviceNames.get(serviceId) ?? 'Unknown service',
        total: 0,
        open: 0,
        resolved: 0,
        recurrenceCount: 0,
        resolvedForMttr: [],
      });
    }
    const stats = perServiceMap.get(serviceId);
    stats.total += 1;
    if (isOpen) stats.open += 1;
    if (isResolved) stats.resolved += 1;
    if (isRecurrence) stats.recurrenceCount += 1;
    if (isResolved && incident.resolvedAt) stats.resolvedForMttr.push(incident);
  }

  const perService = [...perServiceMap.values()]
    .map((stats) => ({
      serviceId: stats.serviceId,
      serviceName: stats.serviceName,
      total: stats.total,
      open: stats.open,
      resolved: stats.resolved,
      recurrenceCount: stats.recurrenceCount,
      mttrHours: meanHours(stats.resolvedForMttr),
    }))
    .sort((a, b) => b.total - a.total || a.serviceName.localeCompare(b.serviceName));

  const frequencyByPeriod = [...periodCounts.entries()]
    .map(([period, count]) => ({ period, count }))
    .sort((a, b) => a.period.localeCompare(b.period));

  const rootCauseCategoryCounts = [...rootCauseCounts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));

  const overallMttr = meanHours(resolvedForMttr);

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      incidents: incidents.length,
      open: openIncidents,
      resolved: resolvedIncidents,
      simulated: simulatedIncidents,
    },
    statusCounts,
    severityCounts,
    mttr: {
      available: resolvedForMttr.length > 0,
      overallHours: overallMttr,
      resolvedIncidentCount: resolvedForMttr.length,
      ...(resolvedForMttr.length === 0
        ? { insufficientReason: 'No resolved incidents with a resolution timestamp yet.' }
        : {}),
      byService: perService
        .filter((service) => service.mttrHours !== null)
        .map((service) => ({
          serviceId: service.serviceId,
          serviceName: service.serviceName,
          mttrHours: service.mttrHours,
        })),
    },
    frequencyByPeriod,
    perService: perService.map(({ resolvedForMttr: _unused, ...rest }) => rest),
    recurrenceCount,
    rootCauseCategoryCounts,
  };
}
