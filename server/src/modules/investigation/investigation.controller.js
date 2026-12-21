import { sendSuccess } from '../../shared/response.js';

export function createInvestigationController({ investigationService }) {
  return {
    async appendTimeline(req, res) {
      const incident = await investigationService.appendTimeline({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { incident }, requestId: req.id });
    },

    async updateInvestigation(req, res) {
      const incident = await investigationService.updateInvestigation({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { incident }, requestId: req.id });
    },

    async addSuspectedCause(req, res) {
      const incident = await investigationService.addSuspectedCause({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { incident }, requestId: req.id });
    },

    async setConfirmedCause(req, res) {
      const incident = await investigationService.setConfirmedCause({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { incident }, requestId: req.id });
    },

    async addAction(req, res) {
      const incident = await investigationService.addAction({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { incident }, requestId: req.id });
    },

    async updateAction(req, res) {
      const incident = await investigationService.updateAction({
        incidentId: req.valid.params.incidentId,
        actionId: req.valid.params.actionId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { incident }, requestId: req.id });
    },
  };
}
