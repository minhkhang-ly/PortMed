const { pool } = require('../config/db');

const BranchModel = {
  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, code, name, address, phone, open_hours AS openHours FROM branches WHERE is_active = 1 ORDER BY id'
    );
    return rows;
  },

  async findActiveById(id) {
    const [[row]] = await pool.execute(
      'SELECT id FROM branches WHERE id = ? AND is_active = 1',
      [id]
    );
    return row;
  },

  async findInventory(branchId, limit, offset) {
    const [rows] = await pool.execute(
      `SELECT m.id AS medicineId, m.sku, m.name, m.active_ingredient AS activeIngredient,
         bi.quantity_available AS quantityAvailable
       FROM branch_inventory bi JOIN medicines m ON m.id = bi.medicine_id
       WHERE bi.branch_id = ? ORDER BY m.name, m.id LIMIT ? OFFSET ?`,
      [branchId, limit, offset]
    );
    return rows;
  },
};

module.exports = BranchModel;
