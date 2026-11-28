const express = require('express');
const medicinesController = require('../controllers/medicines.controller');

const router = express.Router();

// GET /api/medicines?q=...&branchId=...
router.get('/', medicinesController.getMedicines);

// GET /api/medicines/:id
router.get('/:id', medicinesController.getMedicineById);

module.exports = router;
