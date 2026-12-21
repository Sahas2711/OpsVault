import { badRequest, notFound } from '../../shared/errors.js';
import { buildPageMeta, parsePagination, parseSort } from '../../shared/pagination.js';
import { literalContains } from '../../shared/search.js';
import { Runbook, RUNBOOK_POPULATE } from './runbook.model.js';
import { toRunbookDetail } from './runbook.dto.js';

const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'title', 'category'];

export function createRunbookService({ serviceLookup, incidentQuery }) {
  function dedupeIds(ids = []) {
    return [...new Set(ids.map((id) => String(id)))];
  }

  async function assertServicesExist(ids) {
    for (const id of ids) {
      if (!(await serviceLookup.exists(id))) {
        throw badRequest([{ field: 'serviceIds', message: `Service ${id} does not exist` }]);
      }
    }
  }

  async function assertIncidentsExist(ids) {
    for (const id of ids) {
      if (!(await incidentQuery.exists(id))) {
        throw badRequest([{ field: 'incidentIds', message: `Incident ${id} does not exist` }]);
      }
    }
  }

  async function loadPopulated(runbookId) {
    const runbook = await Runbook.findById(runbookId).populate(RUNBOOK_POPULATE).lean();
    if (!runbook) throw notFound('Runbook not found');
    return runbook;
  }

  return {
    async createRunbook({ input, actor }) {
      const serviceIds = dedupeIds(input.serviceIds);
      const incidentIds = dedupeIds(input.incidentIds);
      await assertServicesExist(serviceIds);
      await assertIncidentsExist(incidentIds);

      const created = await Runbook.create({
        title: input.title,
        category: input.category,
        instructions: input.instructions,
        serviceIds,
        incidentIds,
        createdBy: actor.id,
        updatedBy: actor.id,
      });
      return toRunbookDetail(await loadPopulated(created._id));
    },

    async listRunbooks({ query }) {
      const { page, limit, skip } = parsePagination(query);
      const sort = parseSort(query, SORTABLE_FIELDS, 'updatedAt');
      const filter = {};
      if (query.category) filter.category = query.category;
      if (query.serviceId) filter.serviceIds = query.serviceId;
      if (query.incidentId) filter.incidentIds = query.incidentId;
      if (query.q) {
        const pattern = literalContains(query.q);
        filter.$or = [{ title: pattern }, { instructions: pattern }];
      }

      const [total, runbooks] = await Promise.all([
        Runbook.countDocuments(filter),
        Runbook.find(filter).populate(RUNBOOK_POPULATE).sort(sort).skip(skip).limit(limit).lean(),
      ]);

      return {
        items: runbooks.map(toRunbookDetail),
        meta: buildPageMeta({ total, page, limit }),
      };
    },

    async getRunbook({ runbookId }) {
      return toRunbookDetail(await loadPopulated(runbookId));
    },

    async updateRunbook({ runbookId, input, actor }) {
      const runbook = await Runbook.findById(runbookId);
      if (!runbook) throw notFound('Runbook not found');

      if (input.title !== undefined) runbook.title = input.title;
      if (input.category !== undefined) runbook.category = input.category;
      if (input.instructions !== undefined) runbook.instructions = input.instructions;
      if (input.serviceIds !== undefined) {
        const serviceIds = dedupeIds(input.serviceIds);
        await assertServicesExist(serviceIds);
        runbook.serviceIds = serviceIds;
      }
      if (input.incidentIds !== undefined) {
        const incidentIds = dedupeIds(input.incidentIds);
        await assertIncidentsExist(incidentIds);
        runbook.incidentIds = incidentIds;
      }
      runbook.updatedBy = actor.id;
      await runbook.save();
      return toRunbookDetail(await loadPopulated(runbook._id));
    },
  };
}
