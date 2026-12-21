import { badRequest, duplicate, notFound } from '../../shared/errors.js';
import { buildPageMeta, parsePagination, parseSort } from '../../shared/pagination.js';
import { literalContains } from '../../shared/search.js';
import { Service, normalizeServiceName } from './service.model.js';
import { toServiceDto } from './service.dto.js';

const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'name', 'environment', 'criticality'];

function assertHealthPair(input, { requireBoth = false } = {}) {
  const hasStatus = input.healthStatus !== undefined;
  const hasSource = input.healthSource !== undefined;
  if (requireBoth && (!hasStatus || !hasSource)) {
    throw badRequest([
      {
        field: hasStatus ? 'healthSource' : 'healthStatus',
        message: 'healthStatus and healthSource must be supplied together',
      },
    ]);
  }
  if (hasStatus !== hasSource) {
    throw badRequest([
      {
        field: hasStatus ? 'healthSource' : 'healthStatus',
        message: 'healthStatus and healthSource must be supplied together',
      },
    ]);
  }
}

export function createServiceService({ userLookup, incidentQuery }) {
  async function assertOwnerExists(ownerUserId) {
    if (!(await userLookup.exists(ownerUserId))) {
      throw badRequest([{ field: 'ownerUserId', message: 'Owner does not exist' }]);
    }
  }

  return {
    async createService({ input }) {
      assertHealthPair(input);
      await assertOwnerExists(input.ownerUserId);
      const normalizedName = normalizeServiceName(input.name);
      const existing = await Service.findOne({ normalizedName }).select('_id').lean();
      if (existing) {
        throw duplicate('A service with this name already exists');
      }
      try {
        const service = await Service.create({
          name: input.name,
          normalizedName,
          description: input.description ?? '',
          environment: input.environment,
          ownerUserId: input.ownerUserId,
          criticality: input.criticality,
          healthStatus: input.healthStatus ?? 'Unknown',
          healthSource: input.healthSource ?? 'Manual',
        });
        const populated = await Service.findById(service._id)
          .populate('ownerUserId', 'name role')
          .lean();
        return toServiceDto(populated);
      } catch (error) {
        if (error?.code === 11000) {
          throw duplicate('A service with this name already exists');
        }
        throw error;
      }
    },

    async listServices({ query }) {
      const { page, limit, skip } = parsePagination(query);
      const sort = parseSort(query, SORTABLE_FIELDS, 'createdAt');
      const filter = {};
      if (query.environment) filter.environment = query.environment;
      if (query.criticality) filter.criticality = query.criticality;
      if (query.q) filter.name = literalContains(query.q);

      const [total, services] = await Promise.all([
        Service.countDocuments(filter),
        Service.find(filter)
          .populate('ownerUserId', 'name role')
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
      ]);

      return {
        items: services.map(toServiceDto),
        meta: buildPageMeta({ total, page, limit }),
      };
    },

    async getService({ serviceId, query = {} }) {
      const service = await Service.findById(serviceId)
        .populate('ownerUserId', 'name role')
        .lean();
      if (!service) {
        throw notFound('Service not found');
      }
      const related = await incidentQuery.listByService({ serviceId, query });
      return {
        service: toServiceDto(service),
        incidents: related.items,
        meta: related.meta,
      };
    },

    async updateService({ serviceId, input }) {
      assertHealthPair(input);
      const service = await Service.findById(serviceId);
      if (!service) {
        throw notFound('Service not found');
      }
      if (input.ownerUserId !== undefined) {
        await assertOwnerExists(input.ownerUserId);
        service.ownerUserId = input.ownerUserId;
      }
      if (input.name !== undefined) {
        const normalizedName = normalizeServiceName(input.name);
        const clash = await Service.findOne({ normalizedName, _id: { $ne: service._id } })
          .select('_id')
          .lean();
        if (clash) {
          throw duplicate('A service with this name already exists');
        }
        service.name = input.name;
        service.normalizedName = normalizedName;
      }
      if (input.description !== undefined) service.description = input.description;
      if (input.environment !== undefined) service.environment = input.environment;
      if (input.criticality !== undefined) service.criticality = input.criticality;
      if (input.healthStatus !== undefined) service.healthStatus = input.healthStatus;
      if (input.healthSource !== undefined) service.healthSource = input.healthSource;

      try {
        await service.save();
      } catch (error) {
        if (error?.code === 11000) {
          throw duplicate('A service with this name already exists');
        }
        throw error;
      }
      const populated = await Service.findById(service._id)
        .populate('ownerUserId', 'name role')
        .lean();
      return toServiceDto(populated);
    },

    async setHealth({ serviceId, healthStatus, healthSource }) {
      assertHealthPair({ healthStatus, healthSource }, { requireBoth: true });
      const service = await Service.findById(serviceId);
      if (!service) {
        throw notFound('Service not found');
      }
      service.healthStatus = healthStatus;
      service.healthSource = healthSource;
      await service.save();
      const populated = await Service.findById(service._id)
        .populate('ownerUserId', 'name role')
        .lean();
      return toServiceDto(populated);
    },
  };
}
