const express = require('express');
const { pool } = require('../config/db');
const { asyncRoute, httpError } = require('../http');
const { requireUser } = require('../middlewares/auth.middleware');
const { createAccount, signIn, changePassword, requestPasswordReset, resetPassword } = require('../services/auth.service');

const router = express.Router();
const attempts = new Map();
const windowMs = 60 * 1000;
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of attempts) if (entry.until <= now) attempts.delete(key);
}, windowMs).unref();

function throttle(req, res, next) {
  const key = `${req.ip}:${req.route.path}`;
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.until <= now) attempts.set(key, { count: 1, until: now + windowMs });
  else if (++entry.count > 10) {
    res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)));
    return next(httpError(429, 'Vui lòng thử lại sau.'));
  }
  next();
}

router.post('/register', throttle, asyncRoute(async (req, res) => {
  const { fullName, phone, email, password } = req.body || {};
  const user = await createAccount({ fullName, phone, email, password });
  res.status(201).json({ success: true, data: user });
}));

router.post('/login', throttle, asyncRoute(async (req, res) => {
  const { phone, password } = req.body || {};
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, data: await signIn(phone, password) });
}));

router.get('/me', requireUser, (req, res) => {
  res.set('Cache-Control', 'no-store').json({ success: true, data: req.user });
});

router.post('/logout', requireUser, asyncRoute(async (req, res) => {
  await pool.execute('DELETE FROM sessions WHERE token_hash = ?', [req.sessionHash]);
  res.sendStatus(204);
}));

router.post('/change-password', requireUser, throttle, asyncRoute(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  await changePassword(req.user.id, currentPassword, newPassword);
  res.sendStatus(204);
}));

router.post('/forgot-password', throttle, asyncRoute(async (req, res) => {
  await requestPasswordReset(req.body?.email);
  res.status(202).json({ success: true, message: 'Nếu email đã đăng ký, PortMed sẽ gửi mã đặt lại mật khẩu.' });
}));

router.post('/reset-password', throttle, asyncRoute(async (req, res) => {
  const { token, newPassword } = req.body || {};
  await resetPassword(token, newPassword);
  res.sendStatus(204);
}));

module.exports = router;
