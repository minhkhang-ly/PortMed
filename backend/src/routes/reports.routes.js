const express = require('express');
const { requireUser, allowRoles } = require('../middlewares/auth.middleware');
const { getBranchReports, getReportInventory } = require('../controllers/reports.controller');

const router = express.Router();
router.use(requireUser, allowRoles('MANAGER', 'ADMIN'));
router.get('/branches', getBranchReports);
router.get('/branches/:id/inventory', getReportInventory);

module.exports = router;
