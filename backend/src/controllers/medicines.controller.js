const Medicine = require('../models/medicine.model');
const Branch = require('../models/branch.model');
const { asyncRoute, httpError, id, inputText, page } = require('../http');

const getMedicines = asyncRoute(async (req, res) => {
  const { q = '', category, branchId } = req.query;
  if (typeof q !== 'string' || q.length > 200) throw httpError(400, 'Từ khóa không hợp lệ.');
  const [limit, offset] = page(req.query);
  const branch = branchId === undefined ? null : id(branchId, 'branchId');
  if (branch && !await Branch.findActiveById(branch)) throw httpError(404, 'Không tìm thấy chi nhánh.');
  const group = inputText(category, 'Nhóm thuốc', 120, { optional: true });
  const data = await Medicine.findAll({ q: q.trim(), category: group, branchId: branch, limit, offset });
  res.json({ success: true, data });
});

const getMedicineById = asyncRoute(async (req, res) => {
  const data = await Medicine.findById(id(req.params.id, 'medicineId'));
  if (!data) throw httpError(404, 'Không tìm thấy thuốc.');
  res.json({ success: true, data });
});

module.exports = { getMedicines, getMedicineById };
