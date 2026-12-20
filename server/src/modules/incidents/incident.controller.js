import { sendSuccess } from '../../shared/response.js';

export function createIncidentController({ incidentService }) {
  return {
    async create(req, res) {
      const incident = await incidentService.createIncident({
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { incident }, requestId: req.id });
    },

    async list(req, res) {
      const { items, meta } = await incidentService.listIncidents({ query: req.valid.query });
      return sendSuccess(res, { data: { items }, meta, requestId: req.id });
    },

    async get(req, res) {
      const result = await incidentService.getIncident({
        incidentId: req.valid.params.incidentId,
        query: req.valid.query,
      });
      return sendSuccess(res, {
        data: {
          incident: result.incident,
          runbooks: result.runbooks,
          events: result.events,
        },
        meta: { events: result.eventsMeta },
        requestId: req.id,
      });
    },

    async update(req, res) {
      const incident = await incidentService.updateIncident({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { incident }, requestId: req.id });
    },

    async transition(req, res) {
      const incident = await incidentService.transitionIncident({
        incidentId: req.valid.params.incidentId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { incident }, requestId: req.id });
    },

    async events(req, res) {
      const { items, meta } = await incidentService.listEvents({
        incidentId: req.valid.params.incidentId,
        query: req.valid.query,
      });
      return sendSuccess(res, { data: { items }, meta, requestId: req.id });
    },
  };
}
