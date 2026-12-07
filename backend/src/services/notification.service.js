async function notify(connection, userId, prescriptionId, title, message) {
  if (!userId) return;
  await connection.execute(
    'INSERT INTO notifications (user_id, prescription_id, title, message) VALUES (?, ?, ?, ?)',
    [userId, prescriptionId, title, message]
  );
  await connection.execute(
    `INSERT INTO email_outbox (recipient, subject, message)
     SELECT email, ?, ? FROM users WHERE id = ? AND is_active = 1 AND email IS NOT NULL`,
    [title, message, userId]
  );
}

module.exports = { notify };
