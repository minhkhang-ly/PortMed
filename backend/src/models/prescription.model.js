const { pool } = require('../config/db');

// Skeleton Model cho bảng prescriptions
const PrescriptionModel = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM prescriptions ORDER BY created_at DESC LIMIT 50');
    return rows;
  },
};

module.exports = PrescriptionModel;
