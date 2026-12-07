const { createHash, randomBytes } = require('node:crypto');
const { pool, transaction } = require('../config/db');
const { httpError } = require('../http');
const { notify } = require('../services/notification.service');

const statuses = ['PENDING', 'APPROVED', 'READY_FOR_PICKUP', 'REJECTED', 'COMPLETED', 'CANCELLED', 'EXPIRED'];
const heldStatuses = ['APPROVED', 'READY_FOR_PICKUP'];
const transitions = {
  PENDING: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['READY_FOR_PICKUP', 'REJECTED', 'CANCELLED', 'EXPIRED'],
  READY_FOR_PICKUP: ['COMPLETED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
};
const statusLabels = {
  APPROVED: 'Đơn đã được giữ thuốc',
  READY_FOR_PICKUP: 'Đơn đã sẵn sàng nhận tại quầy',
  REJECTED: 'Đơn đã bị từ chối',
  COMPLETED: 'Đơn đã được nhận',
  CANCELLED: 'Đơn đã hủy',
  EXPIRED: 'Đơn đã hết hạn giữ',
};
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short',
});
const columns = `p.id, p.reservation_code AS reservationCode, p.branch_id AS branchId,
  p.customer_name AS customerName, p.customer_phone AS customerPhone, p.customer_id AS customerId,
  p.pharmacist_id AS pharmacistId, p.customer_note AS customerNote, p.pharmacist_note AS pharmacistNote,
  p.status, p.pickup_from AS pickupFrom, p.reserved_until AS reservedUntil,
  p.created_at AS createdAt, p.updated_at AS updatedAt`;
const handoffHash = (token) => createHash('sha256').update(token).digest('hex');

function checkAccess(row, user) {
  const allowed = user.role === 'CUSTOMER' ? row?.customerId === user.id : row?.branchId === user.branchId;
  if (!row || !allowed) throw httpError(404, 'Không tìm thấy đơn đặt giữ.');
}

async function findAll(user, status, limit, offset) {
  const customer = user.role === 'CUSTOMER';
  const [rows] = await pool.execute(
    `SELECT ${columns} FROM prescriptions p
     WHERE ${customer ? 'p.customer_id' : 'p.branch_id'} = ? AND (? IS NULL OR p.status = ?)
     ORDER BY p.created_at DESC, p.id DESC LIMIT ? OFFSET ?`,
    [customer ? user.id : user.branchId, status, status, limit, offset]
  );
  return rows;
}

async function findById(prescriptionId, user) {
  const [[row]] = await pool.execute(`SELECT ${columns} FROM prescriptions p WHERE p.id = ?`, [prescriptionId]);
  checkAccess(row, user);
  const [items] = await pool.execute(
    `SELECT pi.medicine_id AS medicineId, m.name, pi.quantity
     FROM prescription_items pi JOIN medicines m ON m.id = pi.medicine_id
     WHERE pi.prescription_id = ? ORDER BY pi.medicine_id`,
    [prescriptionId]
  );
  return { ...row, items };
}

async function findImage(prescriptionId, user) {
  const [[row]] = await pool.execute(
    'SELECT branch_id AS branchId, image_url AS imageRef FROM prescriptions WHERE id = ?',
    [prescriptionId]
  );
  checkAccess(row, user);
  return row.imageRef;
}

async function startIntent(userId, branchId) {
  const token = randomBytes(32).toString('hex');
  await pool.execute(
    `INSERT INTO reservation_intents (token_hash, user_id, branch_id, expires_at)
     VALUES (?, ?, ?, UTC_TIMESTAMP() + INTERVAL 15 MINUTE)`,
    [handoffHash(token), userId, branchId]
  );
  return { branchId, reservationIntent: token, expiresIn: 900 };
}

async function audit(connection, prescriptionId, actorId, from, to, reason, inventoryChanges) {
  await connection.execute(
    `INSERT INTO prescription_audit
      (prescription_id, actor_id, from_status, to_status, reason, inventory_changes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [prescriptionId, actorId, from, to, reason, JSON.stringify(inventoryChanges)]
  );
}

async function create({ reservationCode, customerId, customerName, customerPhone, branchId, imageRef, note, intent }) {
  return transaction(async (connection) => {
    if (intent) {
      const [consumed] = await connection.execute(
        `DELETE FROM reservation_intents WHERE token_hash = ? AND user_id = ? AND branch_id = ?
         AND expires_at > UTC_TIMESTAMP()`,
        [handoffHash(intent), customerId, branchId]
      );
      if (!consumed.affectedRows) throw httpError(409, 'Yêu cầu khởi tạo đặt giữ đã hết hạn hoặc không hợp lệ.');
    }
    const [result] = await connection.execute(
      `INSERT INTO prescriptions (reservation_code, customer_id, customer_name, customer_phone, branch_id, image_url, customer_note)
       SELECT ?, ?, ?, ?, b.id, ?, ? FROM branches b WHERE b.id = ? AND b.is_active = 1`,
      [reservationCode, customerId, customerName, customerPhone, imageRef, note, branchId]
    );
    if (!result.affectedRows) throw httpError(404, 'Không tìm thấy chi nhánh.');
    const id = String(result.insertId);
    await audit(connection, id, customerId, null, 'PENDING', null, []);
    return { id, reservationCode, branchId, status: 'PENDING' };
  });
}

async function applyInventoryChanges(connection, branchId, items, status) {
  const changes = [];
  for (const { medicineId, quantity } of items) {
    const available = status === 'APPROVED' ? -quantity : status === 'COMPLETED' ? 0 : quantity;
    const reserved = status === 'APPROVED' ? quantity : -quantity;
    const [result] = await connection.execute(
      `UPDATE branch_inventory SET quantity_available = quantity_available + ?, quantity_reserved = quantity_reserved + ?
       WHERE branch_id = ? AND medicine_id = ? AND quantity_available >= ? AND quantity_reserved >= ?`,
      [available, reserved, branchId, medicineId, Math.max(0, -available), Math.max(0, -reserved)]
    );
    if (!result.affectedRows) throw httpError(409, `Tồn kho không đủ hoặc không hợp lệ cho thuốc #${medicineId}.`);
    changes.push({ branchId, medicineId, availableDelta: available, reservedDelta: reserved });
  }
  return changes;
}

async function changeStatus(prescriptionId, user, change) {
  const { status, reason = null, pickupFrom, pickupUntil, items } = change;
  return transaction(async (connection) => {
    const [[row]] = await connection.execute(
      `SELECT ${columns}, (p.reserved_until <= UTC_TIMESTAMP()) AS expired
       FROM prescriptions p WHERE p.id = ? FOR UPDATE`,
      [prescriptionId]
    );
    if (user) checkAccess(row, user);
    else if (!row || !heldStatuses.includes(row.status) || !Number(row.expired)) return null;
    if (!transitions[row.status]?.includes(status)) throw httpError(409, 'Không thể chuyển trạng thái đơn.');
    if (Number(row.expired) && user && status !== 'CANCELLED') throw httpError(409, 'Đã quá giờ giữ thuốc.');

    let changes = [];
    if (status === 'APPROVED') {
      if (pickupUntil <= new Date()) throw httpError(400, 'Giờ nhận thuốc phải ở trong tương lai.');
      changes = await applyInventoryChanges(connection, row.branchId, items, status);
      for (const { medicineId, quantity } of items) {
        await connection.execute(
          'INSERT INTO prescription_items (prescription_id, medicine_id, quantity) VALUES (?, ?, ?)',
          [prescriptionId, medicineId, quantity]
        );
      }
    } else if (heldStatuses.includes(row.status) && status !== 'READY_FOR_PICKUP') {
      const [reserved] = await connection.execute(
        `SELECT medicine_id AS medicineId, quantity FROM prescription_items
         WHERE prescription_id = ? ORDER BY medicine_id`,
        [prescriptionId]
      );
      changes = await applyInventoryChanges(connection, row.branchId, reserved, status);
    }

    const approve = status === 'APPROVED';
    await connection.execute(
      `UPDATE prescriptions SET status = ?, pharmacist_id = COALESCE(?, pharmacist_id),
         pharmacist_note = COALESCE(?, pharmacist_note), pickup_from = ?, reserved_until = ?
       WHERE id = ?`,
      [
        status, user?.role === 'PHARMACIST' ? user.id : null, user?.role === 'PHARMACIST' ? reason : null,
        approve ? pickupFrom : row.pickupFrom, approve ? pickupUntil : row.reservedUntil, prescriptionId,
      ]
    );
    await audit(connection, prescriptionId, user?.id ?? null, row.status, status, reason, changes);
    const from = approve ? pickupFrom : row.pickupFrom;
    const until = approve ? pickupUntil : row.reservedUntil;
    const window = (approve || status === 'READY_FOR_PICKUP') && from && until
      ? ` Giờ nhận tại quầy từ ${dateTime.format(from)} đến ${dateTime.format(until)} (giờ Việt Nam). Hãy mang đơn thuốc gốc.`
      : '';
    await notify(connection, row.customerId, prescriptionId, statusLabels[status],
      `Mã đặt giữ ${row.reservationCode}. ${statusLabels[status]}.${window}`);

    return { id: prescriptionId, reservationCode: row.reservationCode, status, pickupFrom: from, reservedUntil: until };
  });
}

async function expireReservations() {
  const [rows] = await pool.query(
    `SELECT id FROM prescriptions WHERE status IN ('APPROVED', 'READY_FOR_PICKUP')
     AND reserved_until <= UTC_TIMESTAMP() ORDER BY reserved_until, id LIMIT 100`
  );
  for (const { id } of rows) {
    await changeStatus(id, null, { status: 'EXPIRED', reason: 'Quá thời hạn nhận thuốc tại quầy.' });
  }
}

async function findAudit(prescriptionId, user) {
  const [[row]] = await pool.execute('SELECT branch_id AS branchId FROM prescriptions WHERE id = ?', [prescriptionId]);
  checkAccess(row, user);
  const [logs] = await pool.execute(
    `SELECT actor_id AS actorId, from_status AS fromStatus, to_status AS toStatus, reason,
       inventory_changes AS inventoryChanges, created_at AS createdAt
     FROM prescription_audit WHERE prescription_id = ? ORDER BY id`,
    [prescriptionId]
  );
  return logs.map((log) => ({
    ...log, inventoryChanges: typeof log.inventoryChanges === 'string'
      ? JSON.parse(log.inventoryChanges) : log.inventoryChanges,
  }));
}

module.exports = { statuses, findAll, findById, findImage, startIntent, create, changeStatus, expireReservations, findAudit };
