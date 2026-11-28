// Skeleton Controller: Tra cứu thuốc/hoạt chất & kiểm tra tồn kho theo chi nhánh
const getMedicines = async (req, res) => {
  const { q = '', branchId = null } = req.query;
  res.status(200).json({
    success: true,
    message: 'Placeholder API tra cứu thuốc & hoạt chất',
    filters: { q, branchId },
    data: [],
  });
};

const getMedicineById = async (req, res) => {
  res.status(200).json({
    success: true,
    message: `Placeholder API chi tiết thuốc #${req.params.id}`,
    data: null,
  });
};

module.exports = {
  getMedicines,
  getMedicineById,
};
