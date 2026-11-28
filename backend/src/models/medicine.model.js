const { pool } = require('../config/db');

// Skeleton Model cho bảng medicines
const MedicineModel = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM medicines ORDER BY id DESC LIMIT 50');
    return rows;
  },
};

module.exports = MedicineModel;
