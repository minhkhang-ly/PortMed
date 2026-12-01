export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '0 ₫';
  }
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(amount));
};

export const formatDateTime = (isoString) => {
  if (!isoString) return '--';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '--';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
};

export const getStockBadgeConfig = (quantity) => {
  if (quantity <= 0) {
    return { label: 'Hết hàng', variant: 'danger' };
  }
  if (quantity <= 10) {
    return { label: 'Sắp hết', variant: 'warning' };
  }
  return { label: 'Còn hàng', variant: 'success' };
};

export const RESERVATION_STATUS_MAP = {
  pending: { label: 'Chờ duyệt', variant: 'warning' },
  approved: { label: 'Đã duyệt', variant: 'success' },
  rejected: { label: 'Từ chối', variant: 'danger' },
  completed: { label: 'Đã nhận', variant: 'info' },
};

export const getReservationStatusConfig = (status) => {
  return RESERVATION_STATUS_MAP[status] || { label: status || 'Không rõ', variant: 'neutral' };
};
