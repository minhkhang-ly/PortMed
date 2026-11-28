// Skeleton Controller: Danh sách chi nhánh, tồn kho theo chi nhánh & báo cáo quản lý
const getBranches = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Placeholder API danh sách chi nhánh nhà thuốc PortMed',
    data: [],
  });
};

const getBranchInventory = async (req, res) => {
  res.status(200).json({
    success: true,
    message: `Placeholder API tồn kho của chi nhánh #${req.params.id}`,
    data: [],
  });
};

module.exports = {
  getBranches,
  getBranchInventory,
};
