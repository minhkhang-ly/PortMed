const { pool } = require('../config/db');
const { expireReservations } = require('../models/prescription.model');
const { sendDue } = require('../models/refill.model');
const { sendPendingEmails } = require('./email.service');

function startMaintenance() {
  let running = false;
  return setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const results = await Promise.allSettled([
        expireReservations(),
        sendDue(),
        pool.query('DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP() LIMIT 500'),
        pool.query('DELETE FROM reservation_intents WHERE expires_at <= UTC_TIMESTAMP() LIMIT 500'),
        pool.query('DELETE FROM password_resets WHERE expires_at <= UTC_TIMESTAMP() LIMIT 500'),
      ]);
      for (const result of results) {
        if (result.status === 'rejected') {
          console.error('[PortMed] Tác vụ backend thất bại:', result.reason?.code || 'BACKEND_ERROR');
        }
      }
      await sendPendingEmails();
    } catch (error) {
      console.error('[PortMed] Tác vụ email thất bại:', error.code || 'EMAIL_ERROR');
    } finally {
      running = false;
    }
  }, 60 * 1000).unref();
}

module.exports = { startMaintenance };
