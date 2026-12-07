const express = require('express');
const { getHealthStatus } = require('../controllers/health.controller');
const medicinesRoutes = require('./medicines.routes');
const prescriptionsRoutes = require('./prescriptions.routes');
const branchesRoutes = require('./branches.routes');
const chatbotRoutes = require('./chatbot.routes');
const authRoutes = require('./auth.routes');
const notificationRoutes = require('./notifications.routes');
const reportRoutes = require('./reports.routes');
const internalRoutes = require('./internal.routes');
const refillRoutes = require('./refills.routes');

const router = express.Router();

router.get('/health', getHealthStatus);
router.use('/auth', authRoutes);
router.use('/medicines', medicinesRoutes);
router.use('/prescriptions', prescriptionsRoutes);
router.use('/branches', branchesRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/internal', internalRoutes);
router.use('/refills', refillRoutes);

module.exports = router;
