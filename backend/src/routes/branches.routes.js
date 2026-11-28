const express = require('express');
const branchesController = require('../controllers/branches.controller');

const router = express.Router();

// GET /api/branches
router.get('/', branchesController.getBranches);

// GET /api/branches/:id/inventory
router.get('/:id/inventory', branchesController.getBranchInventory);

module.exports = router;
