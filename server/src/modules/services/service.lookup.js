import { Service } from './service.model.js';

/**
 * Service-layer access to service facts for other modules.
 */
export function createServiceLookup() {
  return {
    async exists(serviceId) {
      const found = await Service.exists({ _id: serviceId });
      return Boolean(found);
    },

    async listAll() {
      return Service.find({}).select('name').lean();
    },

    async findById(serviceId) {
      return Service.findById(serviceId).select('name environment').lean();
    },
  };
}
