const { pool } = require('../config/db');
const { asyncRoute, httpError, id, page } = require('../http');

function reportPeriod(period, value) {
  const localToday = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const date = value ?? localToday;
  if (!['day', 'week', 'month'].includes(period) ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw httpError(400, 'period hoặc date không hợp lệ.');
  }
  const start = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(start.getTime()) || start.toISOString().slice(0, 10) !== date ||
      start.getUTCFullYear() < 1970 || start.getUTCFullYear() > 9998) {
    throw httpError(400, 'Ngày báo cáo không hợp lệ.');
  }

  if (period === 'month') start.setUTCDate(1);
  if (period === 'week') start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  const end = new Date(start);
  if (period === 'month') end.setUTCMonth(end.getUTCMonth() + 1);
  else end.setUTCDate(end.getUTCDate() + (period === 'week' ? 7 : 1));

  return { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) };
}

function scopedBranch(user, branchId) {
  const branch = branchId === undefined ? null : id(branchId, 'branchId');
  if (user.branchId && branch && user.branchId !== branch) throw httpError(403, 'Chi nhánh nằm ngoài phạm vi quản lý.');
  return user.branchId ?? branch;
}

const getBranchReports = asyncRoute(async (req, res) => {
  const branch = scopedBranch(req.user, req.query.branchId);
  const period = req.query.period ?? 'day';
  const { from, to } = reportPeriod(period, req.query.date);
  const [rows] = await pool.execute(
    `SELECT b.id AS branchId, b.name AS branchName,
         COALESCE(i.skuCount, 0) AS skuCount, COALESCE(i.lowStock, 0) AS lowStock,
         COALESCE(p.reservationCount, 0) AS reservationCount,
         COALESCE(p.completed, 0) AS completed, COALESCE(p.rejected, 0) AS rejected
     FROM branches b
     LEFT JOIN (
       SELECT branch_id, COUNT(*) AS skuCount, SUM(quantity_available <= reorder_threshold) AS lowStock
       FROM branch_inventory WHERE (? IS NULL OR branch_id = ?) GROUP BY branch_id
     ) i ON i.branch_id = b.id
     LEFT JOIN (
       SELECT branch_id, COUNT(*) AS reservationCount,
         SUM(status = 'COMPLETED') AS completed, SUM(status = 'REJECTED') AS rejected
       FROM prescriptions
       WHERE created_at >= CAST(? AS DATETIME) - INTERVAL 7 HOUR
         AND created_at < CAST(? AS DATETIME) - INTERVAL 7 HOUR
         AND (? IS NULL OR branch_id = ?) GROUP BY branch_id
     ) p ON p.branch_id = b.id
     WHERE b.is_active = 1 AND (? IS NULL OR b.id = ?) ORDER BY b.id`,
    [branch, branch, from, to, branch, branch, branch, branch]
  );
  if (branch && rows.length === 0) throw httpError(404, 'Không tìm thấy chi nhánh.');
  const data = rows.map((row) => {
    const reservationCount = Number(row.reservationCount);
    const completed = Number(row.completed);
    const rejected = Number(row.rejected);
    return {
      branchId: row.branchId, branchName: row.branchName, skuCount: Number(row.skuCount),
      lowStock: Number(row.lowStock), reservationCount, completed, rejected,
      completionRate: reservationCount ? Math.round(10000 * completed / reservationCount) / 100 : 0,
      rejectionRate: reservationCount ? Math.round(10000 * rejected / reservationCount) / 100 : 0,
    };
  });
  res.set('Cache-Control', 'no-store').json({ success: true, data, period, from, to });
});

const getReportInventory = asyncRoute(async (req, res) => {
  const branch = scopedBranch(req.user, req.params.id);
  const [limit, offset] = page(req.query);
  const { lowStock } = req.query;
  if (lowStock !== undefined && !['true', 'false'].includes(lowStock)) {
    throw httpError(400, 'lowStock phải là true hoặc false.');
  }
  const [[active]] = await pool.execute('SELECT id FROM branches WHERE id = ? AND is_active = 1', [branch]);
  if (!active) throw httpError(404, 'Không tìm thấy chi nhánh.');
  const [rows] = await pool.execute(
    `SELECT m.id AS medicineId, m.sku, m.name, m.category, bi.quantity_available AS quantityAvailable,
       bi.quantity_reserved AS quantityReserved, bi.reorder_threshold AS reorderThreshold,
       (bi.quantity_available <= bi.reorder_threshold) AS lowStock
     FROM branch_inventory bi JOIN medicines m ON m.id = bi.medicine_id
     WHERE bi.branch_id = ? AND (? = 0 OR bi.quantity_available <= bi.reorder_threshold)
     ORDER BY m.name, m.id LIMIT ? OFFSET ?`,
    [branch, Number(lowStock === 'true'), limit, offset]
  );
  res.set('Cache-Control', 'no-store').json({
    success: true, data: rows.map((row) => ({ ...row, lowStock: Boolean(Number(row.lowStock)) })),
  });
});

module.exports = { getBranchReports, getReportInventory };
