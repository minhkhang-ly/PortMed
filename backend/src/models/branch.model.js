const { pool } = require('../config/db');

// Skeleton Model cho bảng branches
const BranchModel = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM branches WHERE is_active = 1 ORDER BY id ASC');
    return rows;
  },
};

module.exports = BranchModel;
