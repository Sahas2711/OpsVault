import { sendSuccess } from '../../shared/response.js';

export function createAuthController({ authService }) {
  return {
    async register(req, res) {
      const user = await authService.register(req.valid.body);
      return sendSuccess(res, { status: 201, data: { user }, requestId: req.id });
    },

    async login(req, res) {
      const result = await authService.login(req.valid.body);
      return sendSuccess(res, { data: result, requestId: req.id });
    },

    async me(req, res) {
      const user = await authService.getCurrentUser(req.user.id);
      return sendSuccess(res, { data: { user }, requestId: req.id });
    },
  };
}
