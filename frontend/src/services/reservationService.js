import { reservationApi } from './api';

export const MAX_PRESCRIPTION_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (khớp giới hạn multer phía Backend)
export const ALLOWED_PRESCRIPTION_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_PRESCRIPTION_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Kiểm tra định dạng và dung lượng file ảnh đơn thuốc trước khi preview / upload.
 */
export function validatePrescriptionFile(file) {
  if (!file) {
    return { valid: false, error: 'Vui lòng chọn ảnh đơn thuốc.' };
  }

  const fileName = (file.name || '').toLowerCase();
  const hasValidMime = ALLOWED_PRESCRIPTION_MIME_TYPES.includes(file.type);
  const hasValidExt = ALLOWED_PRESCRIPTION_EXTENSIONS.some((ext) => fileName.endsWith(ext));

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Định dạng không hỗ trợ. Vui lòng chọn ảnh JPG, PNG hoặc WEBP.',
    };
  }

  if (file.size > MAX_PRESCRIPTION_FILE_SIZE) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `Ảnh vượt quá dung lượng tối đa 5 MB (tệp hiện tại: ${sizeMb} MB). Vui lòng nén hoặc chọn ảnh khác.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Format kích thước file hiển thị thân thiện (KB / MB).
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * [PLACEHOLDER CHO LUỒNG UPLOAD TRỰC TIẾP CLOUD — CLOUDINARY / S3 SIGNED URL]
 *
 * Lưu ý kiến trúc PortMed hiện tại:
 * - Backend `POST /api/prescriptions` đang nhận trực tiếp `multipart/form-data` (field `prescriptionImage`)
 *   và tự đẩy ảnh lên Cloudinary ở chế độ private (có chữ ký tạm thời khi dược sĩ xem).
 * - Nếu Tuần 4+ chuyển sang mô hình Frontend upload thẳng lên Cloud bằng Pre-signed URL (S3 / Cloudinary),
 *   chỉ cần hiện thực hàm dưới đây:
 *     1) Gọi API xin chữ ký: `const { uploadUrl, fields, imageKey } = await apiClient.post('/uploads/presign', ...)`
 *     2) Upload trực tiếp file lên Cloud bằng `fetch(uploadUrl, { method: 'PUT' | 'POST', body: ... })`
 *     3) Trả về `{ imageRef: imageKey, imageUrl }` để truyền vào payload tạo đơn đặt giữ.
 */
export async function uploadPrescriptionImageToCloud(file) {
  // Placeholder: giữ sẵn chữ ký hàm để dễ cắm luồng Direct Cloud Upload khi cần
  return {
    mode: 'backend-multipart',
    file,
  };
}

/**
 * Chuẩn hóa số điện thoại gửi Backend (loại bỏ khoảng trắng, dấu gạch ngang, dấu chấm).
 */
export function normalizePhoneNumber(phone) {
  return String(phone || '').replace(/[\s.-]/g, '').trim();
}

/**
 * Tạo đơn đặt giữ thuốc theo đơn thông qua REST API Backend (`POST /api/prescriptions`).
 *
 * Payload multipart/form-data khớp OpenAPI & Controller Backend:
 * - `branchId`: ID chi nhánh nhận thuốc
 * - `prescriptionImage`: File ảnh JPG/PNG/WEBP (<= 5MB)
 * - `customerName`: Họ tên khách hàng (<= 120 ký tự)
 * - `customerPhone`: Số điện thoại liên hệ (`^\+?[0-9]{8,15}$`)
 * - `note`: Ghi chú thêm cho dược sĩ (tùy chọn, <= 1000 ký tự)
 * - `reservationIntent`: Mã khởi tạo từ Chatbot AI (tùy chọn)
 */
export async function submitPrescriptionReservation({
  branchId,
  file,
  customerName,
  customerPhone,
  note,
  reservationIntent,
}) {
  // Bước 1: Chuẩn bị tệp ảnh (hiện gửi qua multipart của Backend; có thể thay bằng upload Cloud trực tiếp)
  await uploadPrescriptionImageToCloud(file);

  // Bước 2: Đóng gói multipart/form-data gửi về Backend
  const formData = new FormData();
  formData.append('branchId', String(branchId));
  formData.append('prescriptionImage', file);
  formData.append('customerName', customerName.trim());
  formData.append('customerPhone', normalizePhoneNumber(customerPhone));
  if (note && note.trim()) {
    formData.append('note', note.trim());
  }
  if (reservationIntent) {
    formData.append('reservationIntent', reservationIntent);
  }

  const response = await reservationApi.create(formData);
  return {
    source: 'api',
    data: response.data?.data || response.data,
  };
}

/**
 * Giả lập gửi đơn đặt giữ ở chế độ Demo Offline (dùng khi chưa bật Backend / chưa cấu hình Cloudinary).
 */
export async function submitMockPrescriptionReservation({
  branchId,
  branchName,
  customerName,
  customerPhone,
  note,
}) {
  await new Promise((resolve) => setTimeout(resolve, 750));

  const randomSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return {
    source: 'mock',
    data: {
      id: `MOCK-${Date.now()}`,
      reservationCode: `RX-DEMO-${randomSuffix}`,
      branchId: Number(branchId),
      branchName: branchName || `Chi nhánh #${branchId}`,
      customerName: customerName.trim(),
      customerPhone: normalizePhoneNumber(customerPhone),
      note: note?.trim() || '',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    },
  };
}
