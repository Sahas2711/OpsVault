import { sendSuccess } from '../../shared/response.js';

export function createRunbookController({ runbookService }) {
  return {
    async create(req, res) {
      const runbook = await runbookService.createRunbook({
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { status: 201, data: { runbook }, requestId: req.id });
    },

    async list(req, res) {
      const { items, meta } = await runbookService.listRunbooks({ query: req.valid.query });
      return sendSuccess(res, { data: { items }, meta, requestId: req.id });
    },

    async get(req, res) {
      const runbook = await runbookService.getRunbook({
        runbookId: req.valid.params.runbookId,
      });
      return sendSuccess(res, { data: { runbook }, requestId: req.id });
    },

    async update(req, res) {
      const runbook = await runbookService.updateRunbook({
        runbookId: req.valid.params.runbookId,
        input: req.valid.body,
        actor: req.user,
      });
      return sendSuccess(res, { data: { runbook }, requestId: req.id });
    },
  };
}
