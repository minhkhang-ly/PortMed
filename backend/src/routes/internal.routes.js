const express = require('express');
const { getMedicines } = require('../controllers/medicines.controller');
const { getBranchInventory } = require('../controllers/branches.controller');
const { startReservation } = require('../controllers/prescriptions.controller');
const { requireInternalKey, requireUser, allowRoles } = require('../middlewares/auth.middleware');

const router = express.Router();
router.use(requireInternalKey);
router.get('/medicines', getMedicines);
router.get('/branches/:id/inventory', getBranchInventory);
router.post('/reservation-intents', requireUser, allowRoles('CUSTOMER'), startReservation);

module.exports = router;
