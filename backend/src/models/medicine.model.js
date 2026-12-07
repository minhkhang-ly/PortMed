const { pool } = require('../config/db');

const medicineColumns = `m.id, m.sku, m.name, m.active_ingredient AS activeIngredient, m.category,
  m.dosage_form AS dosageForm, m.strength, m.manufacturer, m.unit, m.price,
  m.requires_prescription AS requiresPrescription, m.leaflet_url AS leafletUrl, m.description`;

const MedicineModel = {
  async findAll({ q, category, branchId, limit, offset }) {
    const keyword = `%${q.replace(/[!%_]/g, '!$&')}%`;
    const [rows] = await pool.execute(
      `SELECT ${medicineColumns}, b.id AS branchId, bi.quantity_available AS quantityAvailable
       FROM medicines m
       LEFT JOIN branches b ON b.id = ? AND b.is_active = 1
       LEFT JOIN branch_inventory bi ON bi.medicine_id = m.id AND bi.branch_id = b.id
       WHERE (? IS NULL OR bi.id IS NOT NULL)
         AND (m.name LIKE ? ESCAPE '!' OR m.active_ingredient LIKE ? ESCAPE '!' OR m.category LIKE ? ESCAPE '!')
         AND (? IS NULL OR m.category = ?)
       ORDER BY m.name, m.id LIMIT ? OFFSET ?`,
      [branchId, branchId, keyword, keyword, keyword, category, category, limit, offset]
    );
    return rows.map((row) => ({ ...row, requiresPrescription: Boolean(row.requiresPrescription) }));
  },

  async findById(id) {
    const [[medicine]] = await pool.execute(`SELECT ${medicineColumns} FROM medicines m WHERE m.id = ?`, [id]);
    if (!medicine) return null;
    const [inventory] = await pool.execute(
      `SELECT b.id AS branchId, b.name AS branchName, bi.quantity_available AS quantityAvailable
       FROM branch_inventory bi JOIN branches b ON b.id = bi.branch_id
       WHERE bi.medicine_id = ? AND b.is_active = 1 ORDER BY b.name, b.id`,
      [id]
    );
    return { ...medicine, requiresPrescription: Boolean(medicine.requiresPrescription), inventory };
  },
};

module.exports = MedicineModel;
