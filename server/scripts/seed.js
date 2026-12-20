#!/usr/bin/env node
/**
 * Explicit demonstration dataset seed: npm run seed
 *
 * - Creates or promotes the initial Admin from ADMIN_EMAIL / ADMIN_PASSWORD.
 * - Creates a fictional dataset labelled dataOrigin=SIMULATED. All names,
 *   emails and incident narratives are simulated.
 * - Idempotent: skips demo data if SIMULATED records already exist.
 * - `npm run seed -- --reset-demo` removes only SIMULATED records before
 *   seeding. It refuses to run when NODE_ENV=production.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createLogger } from '../src/config/logger.js';
import { loadAdminSeedConfig } from '../src/config/seedEnv.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { ensureAdminAccount } from '../src/modules/users/adminSeed.service.js';
import { User } from '../src/modules/users/user.model.js';
import { Service, normalizeServiceName } from '../src/modules/services/service.model.js';
import { Incident } from '../src/modules/incidents/incident.model.js';
import { IncidentEvent } from '../src/modules/audit/incidentEvent.model.js';
import { Runbook } from '../src/modules/runbooks/runbook.model.js';
import { DATA_ORIGINS } from '../src/shared/constants.js';

const here = dirname(fileURLToPath(import.meta.url));
const SIMULATED = DATA_ORIGINS.SIMULATED;
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

function makeServices(adminId) {
  return [
    {
      name: 'Payments API',
      description: 'Simulated service that handles payment authorisation and checkout.',
      environment: 'Production',
      criticality: 'Critical',
    },
    {
      name: 'Search API',
      description: 'Simulated service that serves product search queries.',
      environment: 'Production',
      criticality: 'High',
    },
    {
      name: 'Notification Worker',
      description: 'Simulated background worker that sends notification messages.',
      environment: 'Staging',
      criticality: 'Medium',
    },
  ].map((service) => ({
    ...service,
    normalizedName: normalizeServiceName(service.name),
    ownerUserId: adminId,
    healthStatus: 'Unknown',
    healthSource: 'Simulated',
    dataOrigin: SIMULATED,
  }));
}

function makeIncidents({ adminId, services, now }) {
  const payments = services.get('Payments API');
  const search = services.get('Search API');
  const notifications = services.get('Notification Worker');

  const checkoutSymptoms = [
    'HTTP 5xx spike on checkout',
    'p99 latency increase',
    'Database connection pool saturation',
  ];
  const searchSymptoms = ['Search request timeouts', 'HTTP 5xx spike on search', 'Elevated search latency'];

  const resolvedCause = (description, category, at) => ({
    description,
    category,
    confirmedBy: adminId,
    confirmedAt: new Date(at),
  });

  const timelineEntry = (body, at) => ({ body, authorId: adminId, createdAt: new Date(at) });

  const action = (description, type, status, at) => ({
    description,
    type,
    status,
    ownerId: adminId,
    createdAt: new Date(at),
    updatedAt: new Date(at),
  });

  return [
    {
      key: 'A',
      title: 'Checkout requests fail with connection pool exhaustion',
      description:
        'Simulated checkout requests returned HTTP 5xx while the database connection pool was saturated under peak traffic.',
      severity: 'SEV2',
      status: 'Resolved',
      serviceId: payments._id,
      assigneeId: adminId,
      createdAt: now - 21 * DAY,
      resolvedAt: now - 20 * DAY - 20 * HOUR,
      symptoms: checkoutSymptoms,
      impact: 'Simulated checkout disruption for about one hour.',
      confirmedRootCause: resolvedCause(
        'Database connection pool exhausted under peak load',
        'Capacity',
        now - 20 * DAY - 21 * HOUR,
      ),
      resolutionSummary:
        'Increased the database connection pool size and added a drain step to the deployment runbook.',
      timeline: [
        timelineEntry('On-call confirmed the checkout HTTP 5xx spike in simulated dashboards.', now - 21 * DAY + 10 * 60 * 1000),
        timelineEntry('Pool saturation reproduced in the staging environment.', now - 21 * DAY + 3 * HOUR),
        timelineEntry('Pool size increased and traffic drained; error rate returned to normal.', now - 20 * DAY - 21 * HOUR),
      ],
      actions: [
        action('Increase database connection pool size', 'Corrective', 'Done', now - 20 * DAY - 19 * HOUR),
        action('Add pool saturation review to the deployment checklist', 'Preventive', 'Open', now - 20 * DAY - 18 * HOUR),
      ],
      statusPath: ['Investigating', 'Mitigated', 'Resolved'],
      causeAt: now - 20 * DAY - 21 * HOUR,
    },
    {
      key: 'B',
      title: 'Checkout requests fail again with connection pool exhaustion',
      description:
        'Simulated checkout requests return HTTP 5xx after the database connection pool reaches its limit during a traffic spike.',
      severity: 'SEV2',
      status: 'Mitigated',
      serviceId: payments._id,
      assigneeId: adminId,
      createdAt: now - 2 * DAY,
      resolvedAt: null,
      symptoms: checkoutSymptoms,
      impact: 'Simulated intermittent checkout errors during a traffic spike.',
      confirmedRootCause: resolvedCause(
        'Database connection pool saturated after a traffic spike',
        'Capacity',
        now - 1 * DAY,
      ),
      resolutionSummary: 'Pool capacity increased and traffic rebalanced; monitoring for stability.',
      timeline: [
        timelineEntry('Checkout HTTP 5xx spike reported again in simulated monitoring.', now - 2 * DAY + 15 * 60 * 1000),
        timelineEntry('Traffic rebalanced to reduce load on the primary database.', now - 1 * DAY - 2 * HOUR),
      ],
      actions: [
        action('Tune the connection pool maximum for peak traffic', 'Corrective', 'InProgress', now - 1 * DAY - HOUR),
      ],
      statusPath: ['Investigating', 'Mitigated'],
      causeAt: now - 1 * DAY,
    },
    {
      key: 'C',
      title: 'Payments API latency rises after configuration reload',
      description:
        'Simulated latency increase on Payments API after a configuration reload changed cache timeout values.',
      severity: 'SEV3',
      status: 'Resolved',
      serviceId: payments._id,
      assigneeId: adminId,
      createdAt: now - 10 * DAY,
      resolvedAt: now - 10 * DAY + 3 * HOUR,
      symptoms: ['Elevated response latency', 'Cache miss rate increase'],
      impact: 'Simulated slower checkout responses for a short period.',
      confirmedRootCause: resolvedCause(
        'Cache timeout configured too low after a configuration reload',
        'Configuration Error',
        now - 10 * DAY + 2 * HOUR,
      ),
      resolutionSummary: 'Reverted the caching configuration and added validation for timeout values.',
      timeline: [
        timelineEntry('Latency increase noticed after the configuration reload.', now - 10 * DAY + 30 * 60 * 1000),
      ],
      actions: [action('Validate cache timeout settings before reload', 'Preventive', 'Done', now - 10 * DAY + 3 * HOUR)],
      statusPath: ['Investigating', 'Resolved'],
      causeAt: now - 10 * DAY + 2 * HOUR,
    },
    {
      key: 'D',
      title: 'Search API returns stale results after database replica lag',
      description:
        'Simulated product search results lag behind the database replica after replication delay on the database cluster.',
      severity: 'SEV2',
      status: 'Resolved',
      serviceId: search._id,
      assigneeId: adminId,
      createdAt: now - 15 * DAY,
      resolvedAt: now - 14 * DAY,
      symptoms: ['Stale search results', 'Replica lag increase', 'HTTP 5xx spike on search'],
      impact: 'Simulated stale product listings for several hours.',
      confirmedRootCause: resolvedCause(
        'Replication delay on the read replica after a write surge',
        'Database',
        now - 15 * DAY + 5 * HOUR,
      ),
      resolutionSummary: 'Replica lag reduced by tuning replication and adding lag alerts to the runbook.',
      timeline: [timelineEntry('Replica lag confirmed in simulated database metrics.', now - 15 * DAY + HOUR)],
      actions: [action('Add replica lag review to the search runbook', 'Preventive', 'Done', now - 14 * DAY)],
      statusPath: ['Investigating', 'Mitigated', 'Resolved'],
      causeAt: now - 15 * DAY + 5 * HOUR,
    },
    {
      key: 'E',
      title: 'Search API times out during bulk indexing',
      description:
        'Simulated search request timeouts while a bulk indexing job saturated the search cluster and database connections.',
      severity: 'SEV3',
      status: 'Open',
      serviceId: search._id,
      assigneeId: null,
      createdAt: now - 1 * DAY,
      resolvedAt: null,
      symptoms: searchSymptoms,
      impact: 'Simulated slow search during a bulk indexing window.',
      confirmedRootCause: null,
      resolutionSummary: null,
      timeline: [],
      actions: [],
      statusPath: [],
      causeAt: null,
    },
    {
      key: 'F',
      title: 'Notification worker stops processing queued messages',
      description:
        'Simulated notification queue stopped draining after a dependency upgrade changed the message format.',
      severity: 'SEV3',
      status: 'Closed',
      serviceId: notifications._id,
      assigneeId: adminId,
      createdAt: now - 30 * DAY,
      resolvedAt: now - 29 * DAY,
      symptoms: ['Queue backlog grows', 'No outbound message attempts'],
      impact: 'Simulated delayed notifications for one day.',
      confirmedRootCause: resolvedCause(
        'Dependency upgrade changed the expected message format',
        'Dependency Failure',
        now - 29 * DAY - 2 * HOUR,
      ),
      resolutionSummary: 'Pinned the dependency version and added a queue drain check.',
      timeline: [timelineEntry('Backlog confirmed; dependency version pinned in staging.', now - 29 * DAY - 4 * HOUR)],
      actions: [action('Pin the notification dependency version', 'Corrective', 'Done', now - 29 * DAY)],
      statusPath: ['Investigating', 'Mitigated', 'Resolved', 'Closed'],
      causeAt: now - 29 * DAY - 2 * HOUR,
    },
    {
      key: 'G',
      title: 'Notification worker memory usage climbs steadily',
      description:
        'Simulated memory usage increases on the notification worker after a batch size change was applied.',
      severity: 'SEV4',
      status: 'Investigating',
      serviceId: notifications._id,
      assigneeId: null,
      createdAt: now - 3 * DAY,
      resolvedAt: null,
      symptoms: ['Memory usage increase', 'Periodic worker restarts'],
      impact: 'Simulated occasional delayed notifications.',
      confirmedRootCause: null,
      resolutionSummary: null,
      timeline: [timelineEntry('Memory growth reproduced with a larger batch size.', now - 2 * DAY)],
      actions: [],
      statusPath: ['Investigating'],
      causeAt: null,
    },
  ];
}

function makeRunbooks({ adminId, services, incidents }) {
  const payments = services.get('Payments API');
  const search = services.get('Search API');
  const incidentA = incidents.get('A');
  const incidentB = incidents.get('B');
  const incidentD = incidents.get('D');
  const incidentE = incidents.get('E');

  return [
    {
      title: 'Recover checkout database connectivity',
      category: 'Database',
      instructions:
        '1. Confirm database connection pool saturation in simulated metrics.\n2. Check the pool size configuration for the Payments API.\n3. Apply the approved recovery procedure and drain excess traffic.\n4. Verify checkout responses return to normal before closing the incident.',
      serviceIds: [payments._id],
      incidentIds: [incidentA._id, incidentB._id],
    },
    {
      title: 'Rebuild search index safely',
      category: 'Recovery',
      instructions:
        '1. Pause the bulk indexing job.\n2. Check replica lag and search cluster health.\n3. Rebuild the index in the staging environment first.\n4. Resume indexing and watch request timeouts for 30 minutes.',
      serviceIds: [search._id],
      incidentIds: [incidentD._id, incidentE._id],
    },
    {
      title: 'Roll back a failed deployment',
      category: 'Deployment',
      instructions:
        '1. Identify the last known good release tag.\n2. Roll back the deployment and confirm health checks.\n3. Record the rollback in the incident timeline.',
      serviceIds: [payments._id],
      incidentIds: [],
    },
  ].map((runbook) => ({
    ...runbook,
    createdBy: adminId,
    updatedBy: adminId,
    dataOrigin: SIMULATED,
  }));
}

function buildIncidentEvents(incident, adminId) {
  const events = [];
  const base = {
    incidentId: incident._id,
    actorId: adminId,
    occurredAt: incident.createdAt,
  };
  let version = 1;
  events.push({
    ...base,
    eventType: 'CREATED',
    field: 'status',
    oldValue: null,
    newValue: 'Open',
    version,
  });

  let previousStatus = 'Open';
  for (const nextStatus of incident.statusPath ?? []) {
    version += 1;
    const at =
      nextStatus === 'Resolved' && incident.resolvedAt
        ? incident.resolvedAt
        : new Date(new Date(incident.createdAt).getTime() + version * HOUR);
    if (incident.confirmedRootCause) {
      version += 1;
      events.push({
        ...base,
        eventType: 'ROOT_CAUSE_CONFIRMED',
        field: 'confirmedRootCause',
        oldValue: null,
        newValue: {
          description: incident.confirmedRootCause.description,
          category: incident.confirmedRootCause.category,
          resolutionSummary: incident.resolutionSummary,
        },
        occurredAt: new Date(incident.confirmedRootCause.confirmedAt),
        version,
      });
    }
    events.push({
      ...base,
      eventType: 'STATUS_CHANGED',
      field: 'status',
      oldValue: previousStatus,
      newValue: nextStatus,
      occurredAt: new Date(at),
      version,
    });
    previousStatus = nextStatus;
  }

  return { events, finalVersion: version };
}

async function main() {
  dotenv.config({
    path: [resolve(here, '../../.env'), resolve(here, '../.env')],
    quiet: true,
  });
  const config = loadAdminSeedConfig(process.env);
  const logger = createLogger(config.logLevel);
  const nodeEnv = (process.env.NODE_ENV || 'development').trim();
  const resetDemo = process.argv.includes('--reset-demo');

  await connectDatabase(config.mongodbUri, { logger });
  await ensureAdminAccount(config, { logger });
  const admin = await User.findOne({ email: config.email }).select('_id').lean();
  const adminId = admin._id;

  const existingSimulated = await Incident.countDocuments({ dataOrigin: SIMULATED });
  if (existingSimulated > 0) {
    if (!resetDemo) {
      logger.info('seed.demo_exists', { simulatedIncidents: existingSimulated });
      logger.info('seed.demo_skipped', { hint: 'Run with --reset-demo to rebuild simulated data.' });
      await disconnectDatabase();
      return;
    }
    if (nodeEnv === 'production') {
      throw new Error('Refusing to reset simulated demo data when NODE_ENV=production');
    }
    const simulatedIncidentIds = (await Incident.find({ dataOrigin: SIMULATED }).select('_id').lean()).map(
      (item) => item._id,
    );
    await IncidentEvent.deleteMany({ incidentId: { $in: simulatedIncidentIds } });
    await Incident.deleteMany({ dataOrigin: SIMULATED });
    await Runbook.deleteMany({ dataOrigin: SIMULATED });
    await Service.deleteMany({ dataOrigin: SIMULATED });
    logger.info('seed.demo_reset', {
      incidents: simulatedIncidentIds.length,
      note: 'Only SIMULATED records were removed.',
    });
  }

  const now = Date.now();
  const services = await Service.insertMany(makeServices(adminId));
  const serviceByName = new Map(services.map((service) => [service.name, service]));

  const incidentSeeds = makeIncidents({ adminId, services: serviceByName, now });
  const incidentByKey = new Map();
  for (const seed of incidentSeeds) {
    const doc = await Incident.create({
      title: seed.title,
      description: seed.description,
      severity: seed.severity,
      status: seed.status,
      serviceId: seed.serviceId,
      assigneeId: seed.assigneeId,
      createdBy: adminId,
      resolvedAt: seed.resolvedAt ? new Date(seed.resolvedAt) : null,
      version: 1,
      symptoms: seed.symptoms,
      impact: seed.impact,
      confirmedRootCause: seed.confirmedRootCause,
      resolutionSummary: seed.resolutionSummary,
      timeline: seed.timeline,
      actions: seed.actions,
      dataOrigin: SIMULATED,
    });
    const { events, finalVersion } = buildIncidentEvents(
      { ...seed, _id: doc._id, statusPath: seed.statusPath },
      adminId,
    );
    await IncidentEvent.insertMany(events);
    await Incident.updateOne(
      { _id: doc._id },
      { $set: { version: finalVersion, createdAt: new Date(seed.createdAt), updatedAt: new Date(now) } },
      { timestamps: false },
    );
    incidentByKey.set(seed.key, { ...doc.toObject(), createdAt: new Date(seed.createdAt) });
  }

  const runbooks = makeRunbooks({
    adminId,
    services: serviceByName,
    incidents: incidentByKey,
  });
  await Runbook.insertMany(runbooks);

  logger.info('seed.demo_created', {
    dataOrigin: SIMULATED,
    services: services.length,
    incidents: incidentByKey.size,
    runbooks: runbooks.length,
    note: 'All demonstration records are fictional and labelled SIMULATED.',
  });

  await disconnectDatabase();
}

main().catch((error) => {
  const logger = createLogger('error');
  logger.error('seed.failed', { errorName: error?.name, message: error?.message });
  process.exit(1);
});
