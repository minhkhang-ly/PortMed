const { pool, transaction } = require('../config/db');
const { httpError } = require('../http');
const { notify } = require('../services/notification.service');

async function list(userId, limit, offset) {
  const [rows] = await pool.execute(
    `SELECT r.prescription_id AS prescriptionId, r.medicine_id AS medicineId, m.name AS medicineName,
        r.interval_days AS intervalDays, DATE_FORMAT(r.due_on, '%Y-%m-%d') AS dueOn, r.notified_at AS notifiedAt
     FROM refill_reminders r JOIN prescriptions p ON p.id = r.prescription_id
     JOIN medicines m ON m.id = r.medicine_id
     WHERE p.customer_id = ? ORDER BY r.due_on, r.prescription_id, r.medicine_id LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
  return rows;
}

async function schedule(userId, prescriptionId, medicineId, intervalDays, leadDays) {
  return transaction(async (connection) => {
    const [[purchase]] = await connection.execute(
      `SELECT DATE_FORMAT(
          DATE(p.updated_at + INTERVAL 7 HOUR) + INTERVAL ? DAY, '%Y-%m-%d'
        ) AS dueOn
       FROM prescriptions p JOIN prescription_items pi ON pi.prescription_id = p.id
       WHERE p.id = ? AND p.customer_id = ? AND p.status = 'COMPLETED' AND pi.medicine_id = ?
       FOR UPDATE`,
      [intervalDays - leadDays, prescriptionId, userId, medicineId]
    );
    if (!purchase) throw httpError(404, 'Không tìm thấy thuốc đã nhận trong đơn của bạn.');
    const [[existing]] = await connection.execute(
      'SELECT notified_at FROM refill_reminders WHERE prescription_id = ? AND medicine_id = ? FOR UPDATE',
      [prescriptionId, medicineId]
    );
    if (existing?.notified_at) throw httpError(409, 'Đã gửi nhắc mua lại cho lần nhận thuốc này.');
    await connection.execute(
      `INSERT INTO refill_reminders (prescription_id, medicine_id, interval_days, due_on) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE interval_days = ?, due_on = ?`,
      [prescriptionId, medicineId, intervalDays, purchase.dueOn, intervalDays, purchase.dueOn]
    );
    return { prescriptionId, medicineId, intervalDays, dueOn: purchase.dueOn };
  });
}

async function cancel(userId, prescriptionId, medicineId) {
  const [result] = await pool.execute(
    `DELETE r FROM refill_reminders r JOIN prescriptions p ON p.id = r.prescription_id
     WHERE r.prescription_id = ? AND r.medicine_id = ? AND p.customer_id = ? AND r.notified_at IS NULL`,
    [prescriptionId, medicineId, userId]
  );
  if (!result.affectedRows) throw httpError(404, 'Không tìm thấy lịch nhắc đang chờ.');
}

async function sendDue() {
  const [reminders] = await pool.query(
    `SELECT r.prescription_id AS prescriptionId, r.medicine_id AS medicineId
     FROM refill_reminders r JOIN prescriptions p ON p.id = r.prescription_id
     JOIN users u ON u.id = p.customer_id AND u.is_active = 1
     WHERE r.notified_at IS NULL AND r.due_on <= DATE(UTC_TIMESTAMP() + INTERVAL 7 HOUR)
     ORDER BY r.due_on, r.prescription_id, r.medicine_id LIMIT 100`
  );
  for (const { prescriptionId, medicineId } of reminders) {
    await transaction(async (connection) => {
      const [[row]] = await connection.execute(
        `SELECT customer_id AS customerId, reservation_code AS reservationCode
         FROM prescriptions WHERE id = ? FOR UPDATE`, [prescriptionId]
      );
      const [result] = await connection.execute(
        `UPDATE refill_reminders SET notified_at = UTC_TIMESTAMP()
         WHERE prescription_id = ? AND medicine_id = ? AND notified_at IS NULL
         AND due_on <= DATE(UTC_TIMESTAMP() + INTERVAL 7 HOUR)`,
        [prescriptionId, medicineId]
      );
      if (!result.affectedRows) return;
      await notify(connection, row.customerId, prescriptionId, 'Đến lịch nhắc mua lại thuốc',
        `Đã đến lịch nhắc bạn đặt cho đơn ${row.reservationCode}. Xem đơn trong PortMed để kiểm tra.`);
    });
  }
}

module.exports = { list, schedule, cancel, sendDue };
