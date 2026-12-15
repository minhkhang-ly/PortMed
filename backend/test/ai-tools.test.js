const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { randomBytes } = require('node:crypto');
const mysql = require('mysql2/promise');

test('AI tool helpers query real MySQL cleanly', {
  skip: !process.env.PORTMED_TEST_MYSQL_PORT && 'Set PORTMED_TEST_MYSQL_PORT to enable the MySQL AI tools test.',
  timeout: 30000,
}, async (t) => {
  const database = `portmed_ai_test_${randomBytes(6).toString('hex')}`;
  const connection = {
    host: '127.0.0.1',
    port: Number(process.env.PORTMED_TEST_MYSQL_PORT),
    user: process.env.PORTMED_TEST_MYSQL_USER || 'root',
    password: process.env.PORTMED_TEST_MYSQL_PASSWORD || '',
    multipleStatements: true,
  };

  const admin = await mysql.createConnection(connection);
  t.after(async () => {
    try {
      await admin.query('DROP DATABASE IF EXISTS ??', [database]);
    } finally {
      await admin.end();
    }
  });

  const schema = (await readFile('database/schema.sql', 'utf8')).replaceAll('portmed_db', database);
  await admin.query(schema);

  Object.assign(process.env, {
    DB_HOST: connection.host,
    DB_PORT: connection.port,
    DB_USER: connection.user,
    DB_PASS: connection.password,
    DB_NAME: database,
  });

  delete require.cache[require.resolve('../src/config/env')];
  delete require.cache[require.resolve('../src/config/db')];
  delete require.cache[require.resolve('../src/services/ai/ai-tools.service')];

  const { pool } = require('../src/config/db');
  const { searchMedicines, getBranchInventory, listActiveBranches } = require('../src/services/ai/ai-tools.service');
  t.after(async () => {
    await pool.end();
  });

  await pool.query(`INSERT INTO branches (id, code, name, address, phone, is_active) VALUES
    (1, 'PM-Q1', 'PortMed Quận 1', '128 NTMK, Q.3, TP.HCM', '02838221001', 1),
    (2, 'PM-TD', 'PortMed Thủ Đức', '245 Võ Văn Ngân, TP. Thủ Đức', '02838962002', 1),
    (3, 'PM-OFF', 'PortMed Đã Đóng', 'Địa chỉ đóng cửa', '02800000000', 0)`);

  await pool.query(`INSERT INTO medicines (id, sku, name, active_ingredient, category, price, requires_prescription) VALUES
    (1, 'MED-PARA-500', 'Panadol Extra 500mg', 'Paracetamol 500mg, Caffeine 65mg', 'Giảm đau - Hạ sốt', 215000, 0),
    (2, 'MED-AUGM-625', 'Augmentin 625mg', 'Amoxicillin 500mg, Acid Clavulanic 125mg', 'Kháng sinh kê đơn', 185000, 1)`);

  await pool.query(`INSERT INTO branch_inventory (branch_id, medicine_id, quantity_available, quantity_reserved, reorder_threshold) VALUES
    (1, 1, 42, 2, 10),
    (2, 1, 8, 0, 10),
    (3, 1, 99, 0, 10),
    (1, 2, 0, 1, 10)`);

  // 1. listActiveBranches excludes inactive branch
  const branches = await listActiveBranches();
  assert.equal(branches.length, 2);
  assert.deepEqual(branches.map((b) => b.code), ['PM-Q1', 'PM-TD']);

  // 2. searchMedicines by name & active ingredient
  const byName = await searchMedicines('Panadol');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].sku, 'MED-PARA-500');
  assert.equal(byName[0].price, 215000);
  assert.equal(byName[0].requiresPrescription, false);

  const byIngredient = await searchMedicines('Amoxicillin');
  assert.equal(byIngredient.length, 1);
  assert.equal(byIngredient[0].requiresPrescription, true);

  // SQL LIKE wildcard safely escaped
  assert.deepEqual(await searchMedicines('%_!'), []);

  // 3. getBranchInventory across all active branches
  const allInv = await getBranchInventory('Panadol');
  assert.equal(allInv.length, 2);
  assert.equal(allInv[0].branchCode, 'PM-Q1');
  assert.equal(allInv[0].stockStatus, 'IN_STOCK');
  assert.equal(allInv[1].branchCode, 'PM-TD');
  assert.equal(allInv[1].stockStatus, 'LOW_STOCK');

  // Filter by branchCode (code, name substring, and numeric id)
  const q1ByCode = await getBranchInventory('Panadol', 'PM-Q1');
  assert.equal(q1ByCode.length, 1);
  assert.equal(q1ByCode[0].quantityAvailable, 42);

  const tdByName = await getBranchInventory('Panadol', 'Thủ Đức');
  assert.equal(tdByName.length, 1);
  assert.equal(tdByName[0].branchCode, 'PM-TD');

  const augOut = await getBranchInventory('Augmentin', '1');
  assert.equal(augOut.length, 1);
  assert.equal(augOut[0].stockStatus, 'OUT_OF_STOCK');

  // Empty medicine name returns empty array safely
  assert.deepEqual(await getBranchInventory('   '), []);
});
