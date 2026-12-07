const Branch = require('../models/branch.model');
const { asyncRoute, httpError, id, page } = require('../http');

const getBranches = asyncRoute(async (req, res) => {
  res.json({ success: true, data: await Branch.findAll() });
});

const getBranchInventory = asyncRoute(async (req, res) => {
  const branchId = id(req.params.id, 'branchId');
  const [limit, offset] = page(req.query);
  if (!await Branch.findActiveById(branchId)) throw httpError(404, 'Không tìm thấy chi nhánh.');
  res.json({ success: true, data: await Branch.findInventory(branchId, limit, offset) });
});

module.exports = { getBranches, getBranchInventory };
