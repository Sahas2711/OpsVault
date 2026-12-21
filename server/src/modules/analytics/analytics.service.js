import { computeAnalytics } from './analytics.calculations.js';

export function createAnalyticsService({ incidentQuery, serviceLookup }) {
  return {
    async getSummary() {
      const [incidents, services] = await Promise.all([
        incidentQuery.listAllForAnalytics(),
        serviceLookup.listAll(),
      ]);
      return computeAnalytics({ incidents, services });
    },
  };
}
