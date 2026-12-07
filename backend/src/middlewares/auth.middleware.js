const { timingSafeEqual } = require('node:crypto');
const { internalApiKey } = require('../config/env');
const { asyncRoute, httpError } = require('../http');
const { verifySession } = require('../services/auth.service');

const requireUser = asyncRoute(async (req, res, next) => {
  const authorization = req.get('Authorization') || '';
  const match = authorization.length <= 2048 && authorization.match(/^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/i);
  if (!match) throw httpError(401, 'Vui lòng đăng nhập.');
  const { user, hash } = await verifySession(match[1]);
  req.user = user;
  req.sessionHash = hash;
  next();
});

const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(httpError(403, 'Bạn không có quyền thực hiện thao tác này.'));
  next();
};

const requireInternalKey = (req, res, next) => {
  if (internalApiKey.length < 32) return next(httpError(503, 'API nội bộ chưa được cấu hình.'));
  const actual = Buffer.from(req.get('X-PortMed-Internal-Key') || '');
  const expected = Buffer.from(internalApiKey);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return next(httpError(401, 'Khóa API nội bộ không hợp lệ.'));
  }
  next();
};

module.exports = { requireUser, allowRoles, requireInternalKey };
