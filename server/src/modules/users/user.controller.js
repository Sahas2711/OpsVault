import { sendSuccess } from '../../shared/response.js';

export function createUserController({ userService }) {
  return {
    async list(req, res) {
      const { items, meta } = await userService.listUsers({ query: req.valid.query });
      return sendSuccess(res, { data: { items }, meta, requestId: req.id });
    },

    async changeRole(req, res) {
      const user = await userService.changeRole({
        userId: req.valid.params.userId,
        role: req.valid.body.role,
      });
      return sendSuccess(res, { data: { user }, requestId: req.id });
    },

    async assignable(req, res) {
      const items = await userService.listAssignable();
      return sendSuccess(res, { data: { items }, requestId: req.id });
    },
  };
}
