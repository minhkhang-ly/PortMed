const express = require('express');
const { asyncRoute, id, page, httpError } = require('../http');
const { requireUser, allowRoles } = require('../middlewares/auth.middleware');
const Refill = require('../models/refill.model');

const router = express.Router();
router.use(requireUser, allowRoles('CUSTOMER'));

router.get('/', asyncRoute(async (req, res) => {
  const [limit, offset] = page(req.query);
  const data = await Refill.list(req.user.id, limit, offset);
  res.set('Cache-Control', 'no-store').json({ success: true, data });
}));

router.put('/:prescriptionId/:medicineId', asyncRoute(async (req, res) => {
  const { intervalDays, leadDays = 1 } = req.body || {};
  if (!Number.isInteger(intervalDays) || intervalDays < 2 || intervalDays > 365 ||
      !Number.isInteger(leadDays) || leadDays < 1 || leadDays >= intervalDays) {
    throw httpError(400, 'Chu kỳ cần từ 2 đến 365 ngày và số ngày nhắc trước phải nhỏ hơn chu kỳ.');
  }
  const prescriptionId = id(req.params.prescriptionId, 'prescriptionId');
  const medicineId = id(req.params.medicineId, 'medicineId');
  const data = await Refill.schedule(req.user.id, prescriptionId, medicineId, intervalDays, leadDays);
  res.set('Cache-Control', 'no-store').json({ success: true, data });
}));

router.delete('/:prescriptionId/:medicineId', asyncRoute(async (req, res) => {
  await Refill.cancel(req.user.id, id(req.params.prescriptionId), id(req.params.medicineId));
  res.sendStatus(204);
}));

module.exports = router;
