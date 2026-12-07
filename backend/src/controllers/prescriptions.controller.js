const { randomBytes } = require('node:crypto');
const Branch = require('../models/branch.model');
const Prescription = require('../models/prescription.model');
const images = require('../services/prescription-image.service');
const { sendPendingEmails } = require('../services/email.service');
const { validateImage } = require('../middlewares/upload.middleware');
const { pool } = require('../config/db');
const { asyncRoute, httpError, id, page, inputText, phoneNumber } = require('../http');

const getPrescriptions = asyncRoute(async (req, res) => {
  const { status } = req.query;
  if (status !== undefined && !Prescription.statuses.includes(status)) {
    throw httpError(400, 'Trạng thái đơn không hợp lệ.');
  }
  const [limit, offset] = page(req.query);
  const data = await Prescription.findAll(req.user, status ?? null, limit, offset);
  res.json({ success: true, data });
});

const getPrescription = asyncRoute(async (req, res) => {
  const data = await Prescription.findById(id(req.params.id), req.user);
  res.json({ success: true, data });
});

const createPrescription = asyncRoute(async (req, res) => {
  const body = req.body || {};
  const branchId = id(body.branchId, 'branchId');
  const customerName = inputText(body.customerName ?? req.user.fullName, 'Họ và tên', 120);
  const customerPhone = phoneNumber(body.customerPhone ?? req.user.phone);
  const note = inputText(body.note, 'Ghi chú', 1000, { optional: true });
  const intent = body.reservationIntent;
  if (intent !== undefined && (typeof intent !== 'string' || !/^[a-f\d]{64}$/.test(intent))) {
    throw httpError(400, 'Yêu cầu khởi tạo đặt giữ không hợp lệ.');
  }
  validateImage(req.file);
  if (!await Branch.findActiveById(branchId)) throw httpError(404, 'Không tìm thấy chi nhánh.');

  const reservationCode = `RX-${randomBytes(10).toString('hex').toUpperCase()}`;
  const publicId = randomBytes(16).toString('hex');
  const imageRef = await images.uploadImage(req.file.buffer, publicId);
  let data;
  try {
    data = await Prescription.create({
      reservationCode, customerId: req.user.id, customerName, customerPhone, branchId, imageRef, note, intent,
    });
  } catch (error) {
    try {
      // An interrupted COMMIT can still have saved the order and its image reference.
      const [[saved]] = await pool.execute('SELECT id FROM prescriptions WHERE reservation_code = ?', [reservationCode]);
      if (!saved) await images.removeImage(publicId);
    } catch {
      console.error('[PortMed] Chưa dọn được ảnh đơn thuốc chưa xác nhận.');
    }
    throw error;
  }
  res.status(201).location(`/api/prescriptions/${data.id}`).json({ success: true, data });
});

function reviewItems(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 50) {
    throw httpError(400, 'Cần từ 1 đến 50 loại thuốc để duyệt.');
  }
  const items = new Map();
  for (const item of value) {
    const medicineId = id(item?.medicineId, 'medicineId');
    const quantity = item.quantity;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 2147483647 || items.has(medicineId)) {
      throw httpError(400, 'Số lượng không hợp lệ hoặc thuốc bị trùng.');
    }
    items.set(medicineId, { medicineId, quantity });
  }
  // All stock-changing paths acquire inventory rows by ascending medicine ID.
  return [...items.values()].sort((a, b) => (BigInt(a.medicineId) < BigInt(b.medicineId) ? -1 : 1));
}

function pickupDate(value, field) {
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)
    ? new Date(value) : new Date(NaN);
  if (!Number.isFinite(date.getTime()) || value.slice(0, 19) !== date.toISOString().slice(0, 19)) {
    throw httpError(400, `${field} phải là ngày giờ ISO UTC hợp lệ.`);
  }
  return date;
}

function deliverQueuedEmails() {
  sendPendingEmails().catch((error) => console.error('[PortMed] Tác vụ email thất bại:', error.code || 'EMAIL_ERROR'));
}

const reviewPrescription = asyncRoute(async (req, res) => {
  const body = req.body || {};
  const { status } = body;
  if (!['APPROVED', 'REJECTED'].includes(status)) throw httpError(400, 'Trạng thái duyệt không hợp lệ.');
  const reason = inputText(body.note, 'Lý do', 1000, { optional: status === 'APPROVED' });
  const change = { status, reason };
  if (status === 'APPROVED') {
    change.items = reviewItems(body.items);
    change.pickupFrom = pickupDate(body.pickupFrom, 'pickupFrom');
    change.pickupUntil = pickupDate(body.pickupUntil, 'pickupUntil');
    if (change.pickupFrom >= change.pickupUntil) throw httpError(400, 'Khung giờ nhận thuốc không hợp lệ.');
  }
  const data = await Prescription.changeStatus(id(req.params.id), req.user, change);
  deliverQueuedEmails();
  res.json({ success: true, data });
});

const updateStatus = asyncRoute(async (req, res) => {
  const { status, note, originalVerified } = req.body || {};
  const allowed = req.user.role === 'CUSTOMER'
    ? ['CANCELLED'] : ['READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'];
  if (!allowed.includes(status)) throw httpError(403, 'Bạn không có quyền đặt trạng thái này.');

  let reason = inputText(note, 'Ghi chú', 1000, { optional: true });
  if (status === 'COMPLETED') {
    if (originalVerified !== true) throw httpError(400, 'Cần xác nhận đã đối chiếu đơn thuốc gốc tại quầy.');
    reason = reason ? `Đã đối chiếu đơn gốc. ${reason}` : 'Đã đối chiếu đơn gốc.';
  }

  const data = await Prescription.changeStatus(id(req.params.id), req.user, { status, reason });
  deliverQueuedEmails();
  res.json({ success: true, data });
});

const getImage = asyncRoute(async (req, res) => {
  const imageRef = await Prescription.findImage(id(req.params.id), req.user);
  res.json({ success: true, data: images.signedImageUrl(imageRef) });
});

const getAudit = asyncRoute(async (req, res) => {
  res.json({ success: true, data: await Prescription.findAudit(id(req.params.id), req.user) });
});

const startReservation = asyncRoute(async (req, res) => {
  const branchId = id(req.body?.branchId, 'branchId');
  if (!await Branch.findActiveById(branchId)) throw httpError(404, 'Không tìm thấy chi nhánh.');
  const data = await Prescription.startIntent(req.user.id, branchId);
  res.set('Cache-Control', 'no-store').status(201).json({ success: true, data });
});

module.exports = {
  getPrescriptions, getPrescription, createPrescription, reviewPrescription, updateStatus, getImage, getAudit, startReservation,
};
