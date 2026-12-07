const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { randomBytes } = require('node:crypto');
const { PassThrough } = require('node:stream');
const { once } = require('node:events');
const mysql = require('mysql2/promise');
const { id, page } = require('../src/http');
const { validateImage } = require('../src/middlewares/upload.middleware');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aV9sAAAAASUVORK5CYII=', 'base64');

test('Input validates IDs, pagination and actual image signatures', () => {
  assert.equal(id('18446744073709551615'), '18446744073709551615');
  assert.throws(() => id('18446744073709551616'), { statusCode: 400 });
  assert.throws(() => id([1]), { statusCode: 400 });
  assert.deepEqual(page({}), [50, 0]);
  assert.throws(() => page({ limit: '101' }), { statusCode: 400 });
  assert.throws(() => validateImage({ buffer: Buffer.from('not a PNG'), originalname: 'rx.png' }), { statusCode: 400 });
  assert.doesNotThrow(() => validateImage({ buffer: png }));
});

test('Backend workflows over HTTP and MySQL', {
  skip: !process.env.PORTMED_TEST_MYSQL_PORT && 'Set PORTMED_TEST_MYSQL_PORT to enable the MySQL integration test.',
  timeout: 50000,
}, async (t) => {
  const database = `portmed_test_${randomBytes(8).toString('hex')}`;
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
  await admin.query(schema);

  Object.assign(process.env, {
    DB_HOST: connection.host, DB_PORT: connection.port, DB_USER: connection.user,
    DB_PASS: connection.password, DB_NAME: database,
    PORTMED_JWT_SECRET: randomBytes(32).toString('hex'),
    PORTMED_INTERNAL_API_KEY: randomBytes(32).toString('hex'),
    CLOUDINARY_URL: 'cloudinary://fake-key:fake-secret@portmed-test',
    SMTP_HOST: 'smtp.invalid', SMTP_FROM: 'portmed@example.test',
  });
  const outbox = [];
  t.mock.method(require('nodemailer'), 'createTransport', () => ({
    sendMail: async (mail) => { outbox.push(mail); },
  }));
  const cloud = require('cloudinary').v2;
  t.mock.method(cloud.uploader, 'upload_stream', (options, callback) => {
    assert.equal(options.type, 'authenticated');
    assert.equal(options.overwrite, false);
    const stream = new PassThrough();
    stream.on('finish', () => callback(null, { format: 'png' }));
    stream.resume();
    return stream;
  });
  const destroy = t.mock.method(cloud.uploader, 'destroy', async () => ({ result: 'ok' }));

  const app = require('../src/app');
  const { pool } = require('../src/config/db');
  const { createAccount } = require('../src/services/auth.service');
  const { expireReservations } = require('../src/models/prescription.model');
  const { sendDue } = require('../src/models/refill.model');
  const { sendPendingEmails } = require('../src/services/email.service');
  const server = app.listen(0, '127.0.0.1');
  t.after(async () => {
    try {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    } finally {
      await pool.end();
    }
  });
  await once(server, 'listening');

  async function request(path, { status = 200, method = 'GET', body, token, key } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (key) headers['X-PortMed-Internal-Key'] = key;
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method, headers, body, signal: AbortSignal.timeout(10000),
    });
    const result = response.status === 204 ? {} : await response.json();
    assert.equal(response.status, status, `${method} ${path} ${JSON.stringify(result)}`);
    return result;
  }

  await pool.query(`INSERT INTO branches (id, code, name, address, phone) VALUES
    (1, 'CN1', 'Chi nhánh 1', 'Địa chỉ 1', '0900000001'),
    (2, 'CN2', 'Chi nhánh 2', 'Địa chỉ 2', '0900000002')`);
  await pool.query(`INSERT INTO medicines (id, sku, name, active_ingredient, category) VALUES
    (1, 'T1', 'Thuốc demo A', 'Hoạt chất A', 'Nhóm A'),
    (2, 'T2', 'Thuốc demo B', 'Hoạt chất B', 'Nhóm B'),
    (3, 'T3', 'Thuốc demo C', 'Hoạt chất C', NULL)`);
  await pool.query(`INSERT INTO branch_inventory (branch_id, medicine_id, quantity_available, reorder_threshold) VALUES
    (1, 1, 3, 1), (1, 2, 3, 1), (2, 1, 50, 1)`);

  const password = 'test-password-01';
  const account = { fullName: 'Khách kiểm thử', phone: '0900000101', email: 'customer@example.test', password };
  const register = await request('/auth/register', {
    method: 'POST', body: { ...account, role: 'ADMIN' }, status: 201,
  });
  assert.equal(register.data.role, 'CUSTOMER');
  const staff = [
    { phone: '0900000102', email: 'staff1@example.test', role: 'PHARMACIST', branchId: '1' },
    { phone: '0900000103', email: 'staff2@example.test', role: 'PHARMACIST', branchId: '2' },
    { phone: '0900000104', email: 'manager@example.test', role: 'MANAGER', branchId: '1' },
  ];
  for (const user of staff) await createAccount({ ...user, fullName: user.role, password });
  async function login(phone, used = password) {
    return (await request('/auth/login', { method: 'POST', body: { phone, password: used } })).data.token;
  }
  const [customer, pharmacist, pharmacist2, manager] = await Promise.all(
    [account, ...staff].map((user) => login(user.phone))
  );
  const [[stored]] = await pool.execute('SELECT password_hash FROM users WHERE phone = ?', [account.phone]);
  assert.match(stored.password_hash, /^\$2[aby]\$/);
  await request('/prescriptions', { status: 401 });
  await request('/auth/me', { status: 401 });
  assert.equal((await request('/auth/me', { token: pharmacist })).data.branchId, '1');
  assert.equal((await request('/auth/me', { token: manager })).data.role, 'MANAGER');
  await request('/prescriptions', { token: manager, status: 403 });
  await request('/reports/branches?branchId=2', { token: manager, status: 403 });
  await request('/internal/medicines', { status: 401 });

  assert.equal((await request('/branches')).data.length, 2);
  assert.equal((await request('/medicines')).data.length, 3);
  const catalog = await request('/medicines?q=hoat%20chat&branchId=1&category=Nh%C3%B3m%20A');
  assert.equal(catalog.data.length, 1);
  assert.equal(catalog.data[0].quantityAvailable, 3);
  assert.equal((await request('/medicines/1')).data.inventory.length, 2);
  const internalKey = process.env.PORTMED_INTERNAL_API_KEY;
  assert.equal((await request('/internal/branches/2/inventory', { key: internalKey })).data[0].quantityAvailable, 50);
  const { data: handoff } = await request('/internal/reservation-intents', {
    method: 'POST', key: internalKey, token: customer, body: { branchId: 1 }, status: 201,
  });

  async function submit({ branchId = '1', intent, image = png, status = 201 } = {}) {
    const body = new FormData();
    body.set('branchId', branchId);
    if (intent) body.set('reservationIntent', intent);
    body.set('prescriptionImage', new Blob([image], { type: 'image/png' }), 'demo.png');
    return (await request('/prescriptions', { method: 'POST', token: customer, body, status })).data;
  }

  await submit({ image: Buffer.from('wrong file'), status: 400 });
  await submit({ image: Buffer.alloc(5 * 1024 * 1024 + 1), status: 413 });
  const first = await submit({ intent: handoff.reservationIntent });
  await submit({ intent: handoff.reservationIntent, status: 409 });
  assert.equal(destroy.mock.callCount(), 1);
  const second = await submit();
  const third = await submit();
  assert.equal((await request('/prescriptions?status=PENDING', { token: pharmacist })).data.length, 3);
  assert.deepEqual((await request('/prescriptions', { token: pharmacist2 })).data, []);
  await request(`/prescriptions/${first.id}/image`, { token: customer, status: 403 });
  await request(`/prescriptions/${first.id}/image`, { token: pharmacist2, status: 404 });
  const { data: image } = await request(`/prescriptions/${first.id}/image`, { token: pharmacist });
  const signed = new URL(image.url);
  assert.equal(signed.protocol, 'https:');
  assert.equal(signed.searchParams.get('type'), 'authenticated');
  assert.ok(signed.searchParams.get('signature'));
  assert.equal(image.expiresIn, 120);

  const pickup = {
    pickupFrom: new Date(Date.now() - 30000).toISOString(),
    pickupUntil: new Date(Date.now() + 3600000).toISOString(),
  };
  const review = (order, body, status = 200, token = pharmacist) => request(`/prescriptions/${order.id}/review`, {
    method: 'PATCH', token, body, status,
  });
  const approve = (order, items, status = 200, token = pharmacist) => review(order, {
    status: 'APPROVED', ...pickup, items,
  }, status, token);
  const transition = (order, body, status = 200, token = pharmacist) => request(`/prescriptions/${order.id}/status`, {
    method: 'PATCH', token, body, status,
  });
  const items = [{ medicineId: '1', quantity: 3 }, { medicineId: '2', quantity: 2 }];
  await approve(first, items, 404, pharmacist2);
  await approve(third, [{ medicineId: '1', quantity: 1 }, { medicineId: '2', quantity: 4 }], 409);
  assert.equal((await request('/branches/1/inventory')).data[0].quantityAvailable, 3);
  const race = await Promise.allSettled([approve(first, items), approve(second, items)]);
  assert.equal(race.filter((attempt) => attempt.status === 'fulfilled').length, 1);
  assert.match(race.find((attempt) => attempt.status === 'rejected').reason.message, /409/);
  const [winner, loser] = race[0].status === 'fulfilled' ? [first, second] : [second, first];
  const afterHold = await request('/reports/branches/1/inventory?lowStock=true', { token: manager });
  assert.equal(afterHold.data[0].quantityAvailable, 0);
  assert.equal(afterHold.data[0].quantityReserved, 3);
  await approve(winner, items, 409);
  await review(loser, { status: 'REJECTED' }, 400);
  await review(loser, { status: 'REJECTED', note: 'Lý do từ chối cho dữ liệu kiểm thử.' });
  await transition(winner, { status: 'READY_FOR_PICKUP' });
  await transition(winner, { status: 'COMPLETED' }, 400);
  await transition(winner, { status: 'COMPLETED', originalVerified: true });
  assert.equal((await request(`/prescriptions/${winner.id}`, { token: customer })).data.items.length, 2);

  const history = await request(`/prescriptions/${winner.id}/audit`, { token: pharmacist });
  assert.deepEqual(history.data.map((x) => x.toStatus), ['PENDING', 'APPROVED', 'READY_FOR_PICKUP', 'COMPLETED']);
  assert.equal(history.data[1].inventoryChanges[0].availableDelta, -3);
  assert.equal(history.data[3].inventoryChanges[0].reservedDelta, -3);
  await assert.rejects(pool.execute('DELETE FROM prescription_audit WHERE prescription_id = ?', [winner.id]), {
    sqlState: '45000',
  });

  await approve(third, [{ medicineId: '2', quantity: 1 }]);
  await pool.execute('UPDATE prescriptions SET reserved_until = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE id = ?', [third.id]);
  await Promise.all([expireReservations(), expireReservations()]);
  assert.equal((await request(`/prescriptions/${third.id}`, { token: customer })).data.status, 'EXPIRED');
  const cancelled = await submit();
  await approve(cancelled, [{ medicineId: '2', quantity: 1 }]);
  await transition(cancelled, { status: 'CANCELLED' }, 200, customer);
  assert.equal((await request('/branches/1/inventory')).data[1].quantityAvailable, 1);
  const report = await request('/reports/branches?period=week', { token: manager });
  assert.equal(report.data[0].reservationCount, 4);
  assert.equal(report.data[0].completionRate, 25);
  assert.equal(report.data[0].rejectionRate, 25);
  assert.equal((await request('/reports/branches?period=month', { token: manager })).data.length, 1);
  await request('/reports/branches?date=2026-02-31', { token: manager, status: 400 });

  const refillPath = `/refills/${winner.id}/1`;
  await request(refillPath, { method: 'PUT', token: customer, body: { intervalDays: 30, leadDays: 3 } });
  await pool.execute('UPDATE refill_reminders SET due_on = CURRENT_DATE() WHERE prescription_id = ?', [winner.id]);
  await Promise.all([sendDue(), sendDue()]);
  const list = await request('/notifications', { token: customer });
  const reminders = list.data.filter((entry) => entry.title.includes('nhắc mua lại'));
  assert.equal(reminders.length, 1);
  assert.ok(list.data.some((entry) => entry.message.includes('Giờ nhận tại quầy')));
  await request(`/notifications/${reminders[0].id}/read`, { method: 'PATCH', token: customer, status: 204 });
  assert.equal((await request('/notifications', { token: customer })).data[0].isRead, true);
  await sendPendingEmails();
  assert.ok(outbox.some((mail) => mail.text.includes('Giờ nhận tại quầy')));
  assert.ok(outbox.some((mail) => mail.subject.includes('nhắc mua lại')));

  await request('/auth/forgot-password', { method: 'POST', body: { email: account.email }, status: 202 });
  const resetMail = outbox.find((mail) => mail.subject.includes('Đặt lại mật khẩu'));
  const resetToken = resetMail.text.split('\n').at(-1);
  await request('/auth/reset-password', {
    method: 'POST', body: { token: resetToken, newPassword: 'test-password-02' }, status: 204,
  });
  await request('/auth/reset-password', {
    method: 'POST', body: { token: resetToken, newPassword: 'test-password-03' }, status: 400,
  });
  await request('/prescriptions', { token: customer, status: 401 });
  const refreshed = await login(account.phone, 'test-password-02');
  await request('/auth/change-password', {
    method: 'POST', token: refreshed, body: { currentPassword: 'test-password-02', newPassword: 'test-password-04' }, status: 204,
  });
  await request('/prescriptions', { token: refreshed, status: 401 });
  const afterChange = await login(account.phone, 'test-password-04');
  await request('/auth/logout', { method: 'POST', token: afterChange, status: 204 });
  await request('/auth/me', { token: afterChange, status: 401 });
  await request('/prescriptions', { token: afterChange, status: 401 });
});
