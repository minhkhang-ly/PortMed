const express = require('express');
const prescriptionsController = require('../controllers/prescriptions.controller');
const { uploadPrescriptionImage } = require('../middlewares/upload.middleware');
const { requireUser, allowRoles } = require('../middlewares/auth.middleware');

const router = express.Router();
const customer = allowRoles('CUSTOMER');
const pharmacist = allowRoles('PHARMACIST');

router.use(requireUser, allowRoles('CUSTOMER', 'PHARMACIST'));
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.get('/', prescriptionsController.getPrescriptions);
router.get('/:id', prescriptionsController.getPrescription);
router.get('/:id/image', pharmacist, prescriptionsController.getImage);
router.get('/:id/audit', pharmacist, prescriptionsController.getAudit);

router.post(
  '/',
  customer,
  uploadPrescriptionImage.single('prescriptionImage'),
  prescriptionsController.createPrescription
);

router.patch('/:id/review', pharmacist, prescriptionsController.reviewPrescription);
router.patch('/:id/status', prescriptionsController.updateStatus);

module.exports = router;
