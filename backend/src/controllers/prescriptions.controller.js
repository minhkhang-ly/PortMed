// Skeleton Controller: Khách hàng tải ảnh đơn thuốc & Dược sĩ duyệt/từ chối giữ tồn kho
const getPrescriptions = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Placeholder API danh sách đơn đặt giữ thuốc',
    data: [],
  });
};

const createPrescription = async (req, res) => {
  res.status(201).json({
    success: true,
    message: 'Placeholder API tạo yêu cầu đặt giữ thuốc theo đơn',
    fileReceived: Boolean(req.file),
    data: null,
  });
};

const reviewPrescription = async (req, res) => {
  res.status(200).json({
    success: true,
    message: `Placeholder API dược sĩ duyệt/từ chối đơn #${req.params.id}`,
    data: null,
  });
};

module.exports = {
  getPrescriptions,
  createPrescription,
  reviewPrescription,
};
