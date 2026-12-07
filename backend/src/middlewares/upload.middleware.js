const multer = require('multer');
const { httpError } = require('../http');

const uploadPrescriptionImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 5, fieldSize: 4096 },
});

function validateImage(file) {
  const buffer = file?.buffer;
  const kind = buffer?.subarray(0, 8).toString('hex') || '';
  if (kind.startsWith('ffd8ff')) return;
  if (kind === '89504e470d0a1a0a') return;
  if (buffer?.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return;
  throw httpError(400, 'Hãy gửi ảnh đơn thuốc JPG, PNG hoặc WEBP (tối đa 5 MB).');
}

module.exports = { uploadPrescriptionImage, validateImage };
