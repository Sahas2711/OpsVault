import { sendSuccess } from '../../shared/response.js';

export function createServiceController({ serviceService }) {
  return {
    async create(req, res) {
      const service = await serviceService.createService({ input: req.valid.body });
      return sendSuccess(res, { status: 201, data: { service }, requestId: req.id });
    },

    async list(req, res) {
      const { items, meta } = await serviceService.listServices({ query: req.valid.query });
      return sendSuccess(res, { data: { items }, meta, requestId: req.id });
    },

    async get(req, res) {
      const { service, incidents, meta } = await serviceService.getService({
        serviceId: req.valid.params.serviceId,
        query: req.valid.query,
      });
      return sendSuccess(res, {
        data: { service, incidents },
        meta,
        requestId: req.id,
      });
    },

    async update(req, res) {
      const service = await serviceService.updateService({
        serviceId: req.valid.params.serviceId,
        input: req.valid.body,
      });
      return sendSuccess(res, { data: { service }, requestId: req.id });
    },

    async setHealth(req, res) {
      const service = await serviceService.setHealth({
        serviceId: req.valid.params.serviceId,
        healthStatus: req.valid.body.healthStatus,
        healthSource: req.valid.body.healthSource,
      });
      return sendSuccess(res, { data: { service }, requestId: req.id });
    },
  };
}
