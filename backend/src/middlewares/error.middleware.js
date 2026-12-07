const multer = require('multer');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy endpoint: ${req.method} ${req.path}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const statusCode = err instanceof multer.MulterError
    ? (err.code === 'LIMIT_FILE_SIZE' ? 413 : 400)
    : (err.statusCode || 500);
  if (statusCode >= 500) console.error('[PortMed] API thất bại:', err.code || err.name);
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Lỗi máy chủ nội bộ.' : err.message,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
