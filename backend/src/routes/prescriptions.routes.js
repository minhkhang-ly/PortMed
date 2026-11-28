const express = require('express');
const prescriptionsController = require('../controllers/prescriptions.controller');
const { uploadPrescriptionImage } = require('../middlewares/upload.middleware');

const router = express.Router();

// GET /api/prescriptions
router.get('/', prescriptionsController.getPrescriptions);

// POST /api/prescriptions (tải ảnh đơn thuốc & đặt giữ)
router.post(
  '/',
  uploadPrescriptionImage.single('prescriptionImage'),
  prescriptionsController.createPrescription
);

// PATCH /api/prescriptions/:id/review (dược sĩ xác nhận / từ chối đơn)
router.patch('/:id/review', prescriptionsController.reviewPrescription);

module.exports = router;
