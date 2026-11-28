const express = require('express');
const { getHealthStatus } = require('../controllers/health.controller');
const medicinesRoutes = require('./medicines.routes');
const prescriptionsRoutes = require('./prescriptions.routes');
const branchesRoutes = require('./branches.routes');
const chatbotRoutes = require('./chatbot.routes');

const router = express.Router();

router.get('/health', getHealthStatus);
router.use('/medicines', medicinesRoutes);
router.use('/prescriptions', prescriptionsRoutes);
router.use('/branches', branchesRoutes);
router.use('/chatbot', chatbotRoutes);

module.exports = router;
