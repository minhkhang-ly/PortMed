function httpError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function id(value, field = 'id') {
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) {
    throw httpError(400, `${field} không hợp lệ.`);
  }
  const result = String(value);
  if (!/^[1-9]\d{0,19}$/.test(result) || BigInt(result) > 18446744073709551615n) {
    throw httpError(400, `${field} không hợp lệ.`);
  }
  return result;
}

function inputText(value, field, max, { optional = false } = {}) {
  if (optional && (value === undefined || value === null || value === '')) return null;
  if (typeof value !== 'string' || value.trim().length > max || !value.trim()) {
    throw httpError(400, `${field} không hợp lệ.`);
  }
  return value.trim();
}

function phoneNumber(value) {
  const phone = inputText(value, 'Số điện thoại', 20);
  if (!/^\+?[0-9]{8,15}$/.test(phone)) throw httpError(400, 'Số điện thoại không hợp lệ.');
  return phone;
}

function page({ limit = '50', offset = '0' }) {
  if (typeof limit !== 'string' || !/^\d{1,3}$/.test(limit) || Number(limit) < 1 || Number(limit) > 100 ||
      typeof offset !== 'string' || !/^\d{1,7}$/.test(offset)) {
    throw httpError(400, 'limit hoặc offset không hợp lệ.');
  }
  return [Number(limit), Number(offset)];
}

module.exports = { asyncRoute, httpError, id, inputText, phoneNumber, page };
