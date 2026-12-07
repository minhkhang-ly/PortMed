const { pool } = require('../src/config/db');
const { createAccount } = require('../src/services/auth.service');

async function main() {
  const [role, phone, email, fullName, branchId = null] = process.argv.slice(2);
  if (!['PHARMACIST', 'MANAGER', 'ADMIN'].includes(role)) {
    throw new Error('Cú pháp: npm run create-staff -- PHARMACIST|MANAGER|ADMIN <phone> <email> "<full name>" [branchId]');
  }
  const user = await createAccount({ role, phone, email, fullName, branchId, password: process.env.PORTMED_STAFF_PASSWORD });
  console.log(`Đã tạo tài khoản ${user.role} #${user.id}.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
