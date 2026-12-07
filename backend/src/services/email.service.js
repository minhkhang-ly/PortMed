const nodemailer = require('nodemailer');
const { smtp } = require('../config/env');
const { pool, transaction } = require('../config/db');

const mailer = smtp.host && smtp.from ? nodemailer.createTransport({
  host: smtp.host,
  port: smtp.port,
  secure: smtp.port === 465,
  requireTLS: smtp.port !== 465,
  auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
}) : null;

function sendEmail(to, subject, text, id) {
  return mailer.sendMail({ from: smtp.from, to, subject, text, messageId: id && `<portmed-${id}@portmed.local>` });
}

async function drainPendingEmails() {
  for (let i = 0; i < 10; i += 1) {
    const job = await transaction(async (connection) => {
      const [[row]] = await connection.query(
        `SELECT id, recipient, subject, message FROM email_outbox
         WHERE sent_at IS NULL AND next_attempt_at <= UTC_TIMESTAMP()
         ORDER BY next_attempt_at, id LIMIT 1 FOR UPDATE SKIP LOCKED`
      );
      if (!row) return null;
      await connection.execute(
        `UPDATE email_outbox
         SET next_attempt_at = UTC_TIMESTAMP() + INTERVAL LEAST(1440, 5 * POW(2, LEAST(attempts, 9))) MINUTE,
             attempts = attempts + 1
         WHERE id = ?`,
        [row.id]
      );
      return row;
    });
    if (!job) return;

    try {
      await sendEmail(job.recipient, job.subject, job.message, job.id);
    } catch (error) {
      console.error('[PortMed] Gửi mail thất bại:', error.code || 'SMTP_ERROR');
      continue;
    }
    await pool.execute('UPDATE email_outbox SET sent_at = UTC_TIMESTAMP() WHERE id = ?', [job.id]);
  }
}

let sending;
async function sendPendingEmails() {
  if (!mailer) return;
  if (!sending) {
    sending = drainPendingEmails().finally(() => { sending = null; });
  }
  return sending;
}

module.exports = { emailConfigured: Boolean(mailer), sendEmail, sendPendingEmails };
