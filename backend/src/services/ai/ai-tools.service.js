const { pool } = require('../../config/db');

function escapeLike(value) {
  return `%${String(value || '').trim().slice(0, 200).replace(/[!%_]/g, '!$&')}%`;
}

function stockStatusOf(available, threshold) {
  if (available <= 0) return 'OUT_OF_STOCK';
  if (available <= threshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

/**
 * Tìm kiếm thuốc theo tên thương mại, hoạt chất, nhóm thuốc hoặc mã SKU từ MySQL.
 * Dùng cho Function Calling của Chatbot AI.
 */
async function searchMedicines(keyword = '') {
  const term = String(keyword || '').trim();
  const pattern = escapeLike(term);
  const [rows] = await pool.execute(
    `SELECT m.id, m.sku, m.name, m.active_ingredient AS activeIngredient,
            m.category, m.dosage_form AS dosageForm, m.strength,
            m.manufacturer, m.unit, m.price,
            m.requires_prescription AS requiresPrescription,
            m.leaflet_url AS leafletUrl, m.description
     FROM medicines m
     WHERE (? = '' OR m.name LIKE ? ESCAPE '!' OR m.active_ingredient LIKE ? ESCAPE '!'
            OR m.category LIKE ? ESCAPE '!' OR m.sku LIKE ? ESCAPE '!')
     ORDER BY m.name, m.id
     LIMIT 20`,
    [term, pattern, pattern, pattern, pattern]
  );

  return rows.map((row) => ({
    ...row,
    id: String(row.id),
    price: Number(row.price),
    requiresPrescription: Boolean(row.requiresPrescription),
  }));
}

/**
 * Kiểm tra tồn kho thực tế theo tên thuốc/hoạt chất và (tùy chọn) mã/tên/ID chi nhánh.
 * Dùng cho Function Calling của Chatbot AI.
 */
async function getBranchInventory(medicineName = '', branchCode = null) {
  const medTerm = String(medicineName || '').trim();
  if (!medTerm) return [];

  const medPattern = escapeLike(medTerm);
  const branchTerm = branchCode === null || branchCode === undefined ? '' : String(branchCode).trim();
  const branchPattern = escapeLike(branchTerm);
  const branchNumericId = /^[1-9]\d{0,18}$/.test(branchTerm) ? branchTerm : null;

  const [rows] = await pool.execute(
    `SELECT m.id AS medicineId, m.sku, m.name AS medicineName,
            m.active_ingredient AS activeIngredient, m.unit, m.price,
            m.requires_prescription AS requiresPrescription,
            b.id AS branchId, b.code AS branchCode, b.name AS branchName,
            b.address, b.phone, b.open_hours AS openHours,
            bi.quantity_available AS quantityAvailable,
            bi.quantity_reserved AS quantityReserved,
            bi.reorder_threshold AS reorderThreshold
     FROM branch_inventory bi
     JOIN medicines m ON m.id = bi.medicine_id
     JOIN branches b ON b.id = bi.branch_id
     WHERE b.is_active = 1
       AND (m.name LIKE ? ESCAPE '!' OR m.active_ingredient LIKE ? ESCAPE '!' OR m.sku LIKE ? ESCAPE '!')
       AND (? = '' OR UPPER(b.code) = UPPER(?) OR b.name LIKE ? ESCAPE '!' OR (? IS NOT NULL AND b.id = ?))
     ORDER BY m.name, b.id
     LIMIT 50`,
    [medPattern, medPattern, medPattern, branchTerm, branchTerm, branchPattern, branchNumericId, branchNumericId]
  );

  return rows.map((row) => {
    const quantityAvailable = Number(row.quantityAvailable);
    const quantityReserved = Number(row.quantityReserved);
    const reorderThreshold = Number(row.reorderThreshold);
    return {
      medicineId: String(row.medicineId),
      sku: row.sku,
      medicineName: row.medicineName,
      activeIngredient: row.activeIngredient,
      unit: row.unit,
      price: Number(row.price),
      requiresPrescription: Boolean(row.requiresPrescription),
      branchId: String(row.branchId),
      branchCode: row.branchCode,
      branchName: row.branchName,
      address: row.address,
      phone: row.phone,
      openHours: row.openHours,
      quantityAvailable,
      quantityReserved,
      reorderThreshold,
      stockStatus: stockStatusOf(quantityAvailable, reorderThreshold),
    };
  });
}

/**
 * Liệt kê danh sách các chi nhánh nhà thuốc đang hoạt động từ MySQL.
 * Dùng cho Function Calling của Chatbot AI.
 */
async function listActiveBranches() {
  const [rows] = await pool.query(
    `SELECT id, code, name, address, phone, open_hours AS openHours
     FROM branches
     WHERE is_active = 1
     ORDER BY id`
  );

  return rows.map((row) => ({
    ...row,
    id: String(row.id),
  }));
}

module.exports = {
  searchMedicines,
  getBranchInventory,
  listActiveBranches,
};
