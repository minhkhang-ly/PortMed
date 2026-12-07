const express = require('express');
const { pool } = require('../config/db');
const { asyncRoute, id, page, httpError } = require('../http');
const { requireUser } = require('../middlewares/auth.middleware');

const router = express.Router();
router.use(requireUser);

router.get('/', asyncRoute(async (req, res) => {
  const [limit, offset] = page(req.query);
  const [rows] = await pool.execute(
    `SELECT id, prescription_id AS prescriptionId, title, message, is_read AS isRead, sent_at AS sentAt
     FROM notifications WHERE user_id = ? AND channel = 'IN_APP'
     ORDER BY sent_at DESC, id DESC LIMIT ? OFFSET ?`,
    [req.user.id, limit, offset]
  );
  res.set('Cache-Control', 'no-store').json({
    success: true, data: rows.map((row) => ({ ...row, isRead: Boolean(row.isRead) })),
  });
}));

router.patch('/:id/read', asyncRoute(async (req, res) => {
  const [result] = await pool.execute(
    "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ? AND channel = 'IN_APP'",
    [id(req.params.id), req.user.id]
  );
  if (!result.affectedRows) throw httpError(404, 'Không tìm thấy thông báo.');
  res.sendStatus(204);
}));

module.exports = router;
