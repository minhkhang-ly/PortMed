const { randomBytes, createHash } = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, transaction } = require('../config/db');
const { jwtSecret } = require('../config/env');
const { httpError, id, inputText, phoneNumber } = require('../http');
const { emailConfigured, sendEmail } = require('./email.service');

const tokenHash = (token) => createHash('sha256').update(token).digest('hex');
const dummyHash = '$2b$10$7IQipkXJLsqhgn2d4exm6.7gxk8LaYZ7SFQdAO3k0YNsBghKWYyZi';
const jwtClaims = { issuer: 'portmed', audience: 'portmed-api' };
const expiresIn = 86400;

function emailAddress(value) {
  const email = inputText(value, 'Email', 150).toLowerCase();
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) throw httpError(400, 'Email không hợp lệ.');
  return email;
}

function validatePassword(password, minLength = 8) {
  if (typeof password !== 'string' || password.length < minLength || Buffer.byteLength(password) > 72) {
    throw httpError(400, `Mật khẩu cần ít nhất ${minLength} ký tự và tối đa 72 byte.`);
  }
}

async function createAccount({ fullName, phone, email, password, role = 'CUSTOMER', branchId = null }) {
  const name = inputText(fullName, 'Họ và tên', 120);
  const normalPhone = phoneNumber(phone);
  const normalEmail = emailAddress(email);
  validatePassword(password);
  if (!['CUSTOMER', 'PHARMACIST', 'MANAGER', 'ADMIN'].includes(role)) {
    throw httpError(400, 'Vai trò không hợp lệ.');
  }
  if (role === 'PHARMACIST' || branchId !== null) {
    branchId = id(branchId, 'branchId');
    const [branches] = await pool.execute('SELECT id FROM branches WHERE id = ? AND is_active = 1', [branchId]);
    if (branches.length === 0) throw httpError(404, 'Không tìm thấy chi nhánh.');
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (full_name, phone, email, password_hash, role, branch_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, normalPhone, normalEmail, hash, role, branchId]
    );
    return { id: String(result.insertId), fullName: name, phone: normalPhone, email: normalEmail, role, branchId };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw httpError(409, 'Số điện thoại hoặc email đã được sử dụng.');
    throw error;
  }
}

async function signIn(phone, password) {
  const normalPhone = phoneNumber(phone);
  validatePassword(password, 1);
  if (Buffer.byteLength(jwtSecret) < 32) throw httpError(503, 'Chưa cấu hình khóa JWT.');

  return transaction(async (connection) => {
    const [[user]] = await connection.execute(
      `SELECT id, full_name AS fullName, phone, email, role, branch_id AS branchId, password_hash
       FROM users WHERE phone = ? AND is_active = 1 FOR UPDATE`,
      [normalPhone]
    );
    if (!await bcrypt.compare(password, user?.password_hash || dummyHash) || !user) {
      throw httpError(401, 'Số điện thoại hoặc mật khẩu không đúng.');
    }
    const token = jwt.sign({}, jwtSecret, {
      ...jwtClaims, subject: user.id, expiresIn, jwtid: randomBytes(16).toString('hex'), algorithm: 'HS256',
    });
    await connection.execute(
      'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 24 HOUR)',
      [tokenHash(token), user.id]
    );
    delete user.password_hash;
    return { token, expiresIn, user };
  });
}

async function verifySession(token) {
  if (Buffer.byteLength(jwtSecret) < 32) throw httpError(503, 'Chưa cấu hình khóa JWT.');
  let claims;
  try {
    claims = jwt.verify(token, jwtSecret, { ...jwtClaims, algorithms: ['HS256'] });
  } catch {
    throw httpError(401, 'Phiên đăng nhập hết hạn hoặc không hợp lệ.');
  }
  const hash = tokenHash(token);
  const [[user]] = await pool.execute(
    `SELECT u.id, u.full_name AS fullName, u.phone, u.role, u.branch_id AS branchId
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.user_id = ? AND s.expires_at > UTC_TIMESTAMP() AND u.is_active = 1`,
    [hash, claims.sub]
  );
  if (!user) throw httpError(401, 'Phiên đăng nhập hết hạn hoặc không hợp lệ.');
  return { user, hash };
}

async function replacePassword(connection, userId, hash) {
  await connection.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId]);
  await connection.execute('DELETE FROM sessions WHERE user_id = ?', [userId]);
  await connection.execute('DELETE FROM password_resets WHERE user_id = ?', [userId]);
}

async function changePassword(userId, currentPassword, newPassword) {
  validatePassword(currentPassword, 1);
  validatePassword(newPassword);
  return transaction(async (connection) => {
    const [[user]] = await connection.execute(
      'SELECT password_hash FROM users WHERE id = ? AND is_active = 1 FOR UPDATE', [userId]
    );
    if (!user || !await bcrypt.compare(currentPassword, user.password_hash)) {
      throw httpError(401, 'Mật khẩu hiện tại không đúng.');
    }
    await replacePassword(connection, userId, await bcrypt.hash(newPassword, 10));
  });
}

async function requestPasswordReset(value) {
  const email = emailAddress(value);
  if (!emailConfigured) throw httpError(503, 'Chưa cấu hình gửi email.');
  const [[user]] = await pool.execute('SELECT id FROM users WHERE email = ? AND is_active = 1', [email]);
  if (!user) return;

  const token = randomBytes(32).toString('hex');
  await pool.execute(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 30 MINUTE)
     ON DUPLICATE KEY UPDATE token_hash = ?, expires_at = UTC_TIMESTAMP() + INTERVAL 30 MINUTE`,
    [user.id, tokenHash(token), tokenHash(token)]
  );
  sendEmail(email, 'PortMed - Đặt lại mật khẩu', `Mã đặt lại mật khẩu có hiệu lực 30 phút:\n${token}`)
    .catch((error) => console.error('[PortMed] Gửi mail đặt lại mật khẩu thất bại:', error.code || 'SMTP_ERROR'));
}

async function resetPassword(token, newPassword) {
  if (typeof token !== 'string' || !/^[a-f\d]{64}$/.test(token)) {
    throw httpError(400, 'Mã đặt lại mật khẩu không hợp lệ.');
  }
  validatePassword(newPassword);
  const hash = tokenHash(token);
  const [[reset]] = await pool.execute('SELECT user_id AS userId FROM password_resets WHERE token_hash = ?', [hash]);
  if (!reset) throw httpError(400, 'Mã đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.');

  const newHash = await bcrypt.hash(newPassword, 10);
  return transaction(async (connection) => {
    const [[user]] = await connection.execute('SELECT id FROM users WHERE id = ? AND is_active = 1 FOR UPDATE', [reset.userId]);
    const [consumed] = await connection.execute(
      'DELETE FROM password_resets WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP()', [hash]
    );
    if (!user || !consumed.affectedRows) throw httpError(400, 'Mã đặt lại mật khẩu đã hết hạn hoặc không hợp lệ.');
    await replacePassword(connection, user.id, newHash);
  });
}

module.exports = { createAccount, signIn, verifySession, changePassword, requestPasswordReset, resetPassword };
