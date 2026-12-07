import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  MapPin,
  Phone,
  Clock,
  Building2,
  User,
  FileText,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RefreshCw,
  ArrowLeft,
  ClipboardCheck,
  Sparkles,
  Image as ImageIcon,
  LogIn,
  Database,
} from 'lucide-react';
import { useBranch } from '../context/BranchContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ImagePreview, Input } from '../components/common';
import {
  formatFileSize,
  normalizePhoneNumber,
  submitMockPrescriptionReservation,
  submitPrescriptionReservation,
  validatePrescriptionFile,
} from '../services/reservationService';
import { formatDateTime } from '../utils/formatters';

const MAX_NOTE_LENGTH = 1000;
const PHONE_REGEX = /^\+?[0-9]{8,15}$/;

function getSubmitErrorInfo(err) {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;

  if (status === 401) {
    return {
      code: 'AUTH_REQUIRED',
      message:
        serverMessage ||
        'Bạn cần đăng nhập tài khoản Khách hàng để gửi đơn thuốc lên hệ thống PortMed.',
    };
  }
  if (status === 403) {
    return {
      code: 'FORBIDDEN',
      message:
        serverMessage ||
        'Chỉ tài khoản Khách hàng (Customer) mới có thể tạo đơn đặt giữ thuốc.',
    };
  }
  if (status === 413) {
    return {
      code: 'FILE_TOO_LARGE',
      message: serverMessage || 'Ảnh đơn thuốc vượt quá giới hạn tối đa 5 MB.',
    };
  }
  if (status === 502 || status === 503) {
    return {
      code: 'CLOUD_UNAVAILABLE',
      message:
        serverMessage ||
        'Dịch vụ lưu trữ ảnh (Cloudinary) trên Backend chưa được cấu hình hoặc tạm gián đoạn.',
    };
  }
  if (!err?.response) {
    return {
      code: 'NETWORK_ERROR',
      message:
        'Không thể kết nối tới Backend API PortMed. Bạn có thể kiểm tra lại máy chủ hoặc gửi thử ở chế độ Demo (Mock).',
    };
  }
  return {
    code: 'SERVER_ERROR',
    message: serverMessage || `Không thể gửi yêu cầu (mã lỗi ${status}). Vui lòng thử lại.`,
  };
}

export default function ReservationPage() {
  const { branches, selectedBranchId, selectBranch, isLiveData } = useBranch();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const fileInputRef = useRef(null);

  const [branchId, setBranchId] = useState(() => String(selectedBranchId || branches[0]?.id || ''));
  const [customerName, setCustomerName] = useState(() => user?.fullName || user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(() => user?.phone || '');
  const [note, setNote] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  // Đồng bộ chi nhánh mặc định khi BranchContext cập nhật (ví dụ khi vừa chọn từ MedicineDetailPage)
  useEffect(() => {
    setBranchId((prev) => {
      if (selectedBranchId && branches.some((b) => String(b.id) === String(selectedBranchId))) {
        return String(selectedBranchId);
      }
      if (!prev && branches[0]?.id) {
        return String(branches[0].id);
      }
      return prev;
    });
  }, [selectedBranchId, branches]);

  // Điền sẵn họ tên và SĐT từ tài khoản đang đăng nhập nếu người dùng chưa tự nhập
  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.fullName || user.name || '');
      setCustomerPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  // Giải phóng Object URL mỗi khi đổi ảnh hoặc rời trang để tránh rò rỉ bộ nhớ
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const currentBranch = useMemo(
    () => branches.find((b) => String(b.id) === String(branchId)) || branches[0] || null,
    [branches, branchId]
  );

  const hasLiveCustomerToken = useMemo(() => {
    const token = localStorage.getItem('portmed_token');
    const isCustomer = !user?.role || user.role === 'customer';
    return Boolean(token && !token.startsWith('mock-token-') && isCustomer);
  }, [isAuthenticated, user]);

  const handleBranchChange = (nextBranchId) => {
    setBranchId(nextBranchId);
    if (nextBranchId) {
      selectBranch(Number(nextBranchId));
    }
    setFieldErrors((prev) => ({ ...prev, branchId: undefined }));
  };

  const handleSelectFile = (file) => {
    if (!file) return;
    const validation = validatePrescriptionFile(file);
    if (!validation.valid) {
      setFieldErrors((prev) => ({ ...prev, file: validation.error }));
      showToast({
        type: 'error',
        title: 'Ảnh đơn thuốc chưa hợp lệ',
        message: validation.error,
      });
      return;
    }

    setSelectedFile(file);
    setFieldErrors((prev) => ({ ...prev, file: undefined }));
    setSubmitError(null);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleSelectFile(file);
    }
    // Reset input value để người dùng có thể chọn lại cùng 1 file sau khi xóa
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleSelectFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setFieldErrors((prev) => ({ ...prev, file: undefined }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!branchId) {
      nextErrors.branchId = 'Vui lòng chọn chi nhánh nhà thuốc nhận hàng.';
    }

    if (!selectedFile) {
      nextErrors.file = 'Vui lòng tải lên ảnh đơn thuốc (JPG, PNG hoặc WEBP, tối đa 5 MB).';
    } else {
      const fileCheck = validatePrescriptionFile(selectedFile);
      if (!fileCheck.valid) {
        nextErrors.file = fileCheck.error;
      }
    }

    const trimmedName = customerName.trim();
    if (!trimmedName) {
      nextErrors.customerName = 'Vui lòng nhập họ và tên người nhận.';
    } else if (trimmedName.length > 120) {
      nextErrors.customerName = 'Họ và tên không vượt quá 120 ký tự.';
    }

    const normalizedPhone = normalizePhoneNumber(customerPhone);
    if (!normalizedPhone) {
      nextErrors.customerPhone = 'Vui lòng nhập số điện thoại để dược sĩ liên hệ.';
    } else if (!PHONE_REGEX.test(normalizedPhone)) {
      nextErrors.customerPhone = 'Số điện thoại không hợp lệ (cần 8–15 chữ số, ví dụ: 0909123456).';
    }

    if (note.trim().length > MAX_NOTE_LENGTH) {
      nextErrors.note = `Ghi chú không vượt quá ${MAX_NOTE_LENGTH} ký tự.`;
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e, { forceMock = false } = {}) => {
    if (e) e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      showToast({
        type: 'warning',
        title: 'Thiếu thông tin đặt giữ',
        message: 'Vui lòng kiểm tra lại các trường đánh dấu đỏ trước khi gửi.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = forceMock
        ? await submitMockPrescriptionReservation({
            branchId,
            branchName: currentBranch?.name,
            customerName,
            customerPhone,
            note,
          })
        : await submitPrescriptionReservation({
            branchId,
            file: selectedFile,
            customerName,
            customerPhone,
            note,
          });

      setCreatedOrder({
        ...result.data,
        source: result.source,
        branchName: result.data?.branchName || currentBranch?.name || `Chi nhánh #${branchId}`,
        branchAddress: currentBranch?.address || '',
        branchPhone: currentBranch?.phone || '',
        customerName: result.data?.customerName || customerName.trim(),
        customerPhone: result.data?.customerPhone || normalizePhoneNumber(customerPhone),
        note: result.data?.note ?? note.trim(),
        fileName: selectedFile?.name || '',
      });

      showToast({
        type: 'success',
        title:
          result.source === 'mock'
            ? 'Đã tạo đơn đặt giữ mẫu (Demo)'
            : 'Đã gửi yêu cầu đặt giữ thành công',
        message: `Mã đơn: ${result.data?.reservationCode || result.data?.id}. Dược sĩ sẽ kiểm tra tồn kho và sớm phản hồi.`,
      });
    } catch (err) {
      const errorInfo = getSubmitErrorInfo(err);
      setSubmitError(errorInfo);
      showToast({
        type: 'error',
        title: 'Chưa thể gửi đơn đặt giữ',
        message: errorInfo.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetOrder = () => {
    setCreatedOrder(null);
    setSelectedFile(null);
    setNote('');
    setFieldErrors({});
    setSubmitError(null);
  };

  // Màn hình xác nhận sau khi gửi yêu cầu thành công
  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="warning">Chờ dược sĩ xác nhận</Badge>
              {createdOrder.source === 'mock' && (
                <Badge variant="neutral">Chế độ Demo (Offline)</Badge>
              )}
            </div>

            <h1 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Đã tiếp nhận yêu cầu đặt giữ thuốc
            </h1>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-slate-600">
              Đơn thuốc của bạn đã được chuyển tới Dược sĩ tại chi nhánh đã chọn. Vui lòng giữ điện
              thoại để nhận thông báo xác nhận tồn kho và khung giờ đến nhận thuốc.
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-3.5 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Mã đơn đặt giữ</dt>
              <dd className="mt-0.5 break-all font-mono text-base font-bold text-teal-700">
                {createdOrder.reservationCode || `#${createdOrder.id}`}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Thời gian gửi</dt>
              <dd className="mt-0.5 text-slate-800">
                {formatDateTime(createdOrder.createdAt || new Date().toISOString())}
              </dd>
            </div>
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Chi nhánh nhận thuốc</dt>
              <dd className="mt-0.5 break-words font-semibold text-slate-900">
                {createdOrder.branchName}
              </dd>
              {createdOrder.branchAddress && (
                <p className="mt-0.5 break-words text-xs text-slate-500">
                  {createdOrder.branchAddress}
                </p>
              )}
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Người đặt giữ</dt>
              <dd className="mt-0.5 break-words font-medium text-slate-800">
                {createdOrder.customerName}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Số điện thoại</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{createdOrder.customerPhone}</dd>
            </div>
            {createdOrder.note && (
              <div className="min-w-0 sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">Ghi chú gửi dược sĩ</dt>
                <dd className="mt-0.5 break-words text-slate-700">{createdOrder.note}</dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Lưu ý khi đến quầy:</strong> Đối với thuốc kê đơn (Rx), vui lòng mang theo{' '}
              <strong>đơn thuốc gốc của bác sĩ</strong> để Dược sĩ đối chiếu đúng quy định GPP trước
              khi giao thuốc.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button onClick={handleResetOrder} className="w-full sm:w-auto">
              Gửi thêm đơn thuốc khác
            </Button>
            <Link to="/" className="w-full sm:w-auto">
              <Button variant="secondary" className="w-full sm:w-auto">
                <ArrowLeft className="h-4 w-4" />
                Quay lại trang tra cứu thuốc
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header trang */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-teal-700 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Quay lại tra cứu thuốc</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Tải ảnh đơn thuốc &amp; Đặt giữ thuốc
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Gửi hình ảnh đơn thuốc của bác sĩ và chọn chi nhánh PortMed gần bạn. Dược sĩ sẽ kiểm tra
            tồn kho thực tế, xác nhận đơn và giữ thuốc sẵn tại quầy.
          </p>
        </div>

        <Badge variant="teal" className="self-start whitespace-nowrap sm:self-auto">
          <Sparkles className="mr-1 h-3.5 w-3.5" />
          Chuẩn nhà thuốc GPP
        </Badge>
      </div>

      {/* Banner nhắc đăng nhập khi chưa có phiên khách hàng thật */}
      {!hasLiveCustomerToken && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <LogIn className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <p className="leading-relaxed">
              {isAuthenticated ? (
                <>
                  Bạn đang đăng nhập ở chế độ xem thử (<strong>{user?.name}</strong>). Khi gửi lên
                  Backend thật cần tài khoản Khách hàng đã xác thực, hoặc bạn có thể dùng nút{' '}
                  <strong>Gửi thử (Demo)</strong> bên dưới để kiểm tra luồng đặt giữ.
                </>
              ) : (
                <>
                  Đăng nhập tài khoản Khách hàng để tự động điền thông tin và theo dõi trạng thái
                  đơn đặt giữ. Bạn vẫn có thể xem trước giao diện hoặc gửi thử ở chế độ Demo.
                </>
              )}
            </p>
          </div>
          {!isAuthenticated && (
            <Link to="/login" className="shrink-0">
              <Button size="sm" variant="outline" className="whitespace-nowrap bg-white">
                Đăng nhập
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Bố cục chính: 2 cột trên Desktop (7/5), xếp dọc trên Mobile */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Cột trái: Form đặt giữ & Upload ảnh đơn thuốc */}
        <form
          onSubmit={(e) => handleSubmit(e, { forceMock: false })}
          noValidate
          className="space-y-6 lg:col-span-7"
        >
          {/* Bước 1: Chọn chi nhánh nhận thuốc */}
          <Card
            title="1. Chọn chi nhánh nhà thuốc nhận hàng"
            subtitle={
              isLiveData
                ? 'Danh sách chi nhánh đang hoạt động từ hệ thống PortMed'
                : 'Đang hiển thị danh sách chi nhánh mẫu'
            }
          >
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="reservation-branch"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                >
                  <Building2 className="h-4 w-4 shrink-0 text-teal-600" />
                  <span>
                    Chi nhánh PortMed <span className="text-rose-500">*</span>
                  </span>
                </label>
                <select
                  id="reservation-branch"
                  value={branchId}
                  onChange={(e) => handleBranchChange(e.target.value)}
                  className={`h-10 w-full max-w-full truncate rounded-lg border bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    fieldErrors.branchId
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-teal-500 focus:ring-teal-200'
                  }`}
                >
                  <option value="" disabled>
                    -- Chọn chi nhánh nhận thuốc --
                  </option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.code ? `${branch.code} — ` : ''}
                      {branch.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.branchId && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.branchId}</p>
                )}
              </div>

              {/* Thẻ tóm tắt địa chỉ / giờ mở cửa chi nhánh đang chọn */}
              {currentBranch && (
                <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3.5 text-xs text-slate-700 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-teal-900">{currentBranch.name}</p>
                    {currentBranch.code && <Badge variant="teal">{currentBranch.code}</Badge>}
                  </div>
                  {currentBranch.address && (
                    <p className="flex items-start gap-1.5 text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <span className="break-words">{currentBranch.address}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                    {currentBranch.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                        {currentBranch.phone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                      {currentBranch.openHours || '07:00 - 22:00'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Bước 2: Tải ảnh đơn thuốc (Drag & Drop + Preview + Validate) */}
          <Card
            title="2. Hình ảnh đơn thuốc"
            subtitle="Hỗ trợ định dạng JPG, PNG, WEBP — dung lượng tối đa 5 MB"
          >
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                id="prescription-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={handleFileInputChange}
                className="sr-only"
              />

              {!selectedFile ? (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-9 text-center transition ${
                    isDragging
                      ? 'border-teal-500 bg-teal-50/70'
                      : fieldErrors.file
                        ? 'border-rose-300 bg-rose-50/40 hover:border-rose-400'
                        : 'border-slate-300 bg-slate-50/70 hover:border-teal-400 hover:bg-teal-50/30'
                  }`}
                >
                  <div
                    className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                      isDragging
                        ? 'bg-teal-100 text-teal-700'
                        : 'bg-white text-teal-600 shadow-sm'
                    }`}
                  >
                    <UploadCloud className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {isDragging
                      ? 'Thả ảnh đơn thuốc vào đây'
                      : 'Kéo thả ảnh vào đây hoặc nhấn để chọn tệp'}
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                    Chụp rõ toàn bộ đơn thuốc (tên thuốc, hàm lượng, liều dùng và chữ ký bác sĩ).
                    Định dạng JPG, PNG, WEBP ≤ 5 MB.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-teal-600 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-700 shadow-sm">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Chọn ảnh từ thiết bị
                  </span>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <ImagePreview
                    src={previewUrl}
                    alt={`Xem trước đơn thuốc: ${selectedFile.name}`}
                    className="bg-white"
                  />

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(selectedFile.size)} • Sẵn sàng gửi dược sĩ
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Chọn ảnh khác
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleRemoveFile}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa ảnh
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {fieldErrors.file && (
                <p role="alert" className="flex items-start gap-1.5 text-xs text-rose-600">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{fieldErrors.file}</span>
                </p>
              )}
            </div>
          </Card>

          {/* Bước 3: Thông tin liên hệ & ghi chú cho dược sĩ */}
          <Card
            title="3. Thông tin người đặt giữ"
            subtitle="Dược sĩ sẽ liên hệ qua số điện thoại này để báo tình trạng tồn kho và giờ lấy thuốc"
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  name="customerName"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-teal-600" />
                      Họ và tên <span className="text-rose-500">*</span>
                    </span>
                  }
                  placeholder="VD: Nguyễn Văn An"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (fieldErrors.customerName) {
                      setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                    }
                  }}
                  error={fieldErrors.customerName}
                  maxLength={120}
                  autoComplete="name"
                />

                <Input
                  name="customerPhone"
                  type="tel"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-teal-600" />
                      Số điện thoại <span className="text-rose-500">*</span>
                    </span>
                  }
                  placeholder="VD: 0909 123 456"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (fieldErrors.customerPhone) {
                      setFieldErrors((prev) => ({ ...prev, customerPhone: undefined }));
                    }
                  }}
                  error={fieldErrors.customerPhone}
                  autoComplete="tel"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="reservation-note"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5 text-teal-600" />
                    <span>Ghi chú cho dược sĩ (tùy chọn)</span>
                  </label>
                  <span
                    className={`text-[11px] ${
                      note.length > MAX_NOTE_LENGTH ? 'font-semibold text-rose-600' : 'text-slate-400'
                    }`}
                  >
                    {note.length}/{MAX_NOTE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="reservation-note"
                  rows={3}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (fieldErrors.note) {
                      setFieldErrors((prev) => ({ ...prev, note: undefined }));
                    }
                  }}
                  maxLength={MAX_NOTE_LENGTH}
                  placeholder="VD: Muốn ghé nhận khoảng 17h hôm nay, hoặc cần tư vấn thêm thuốc thay thế cùng hoạt chất..."
                  className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    fieldErrors.note
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-teal-500 focus:ring-teal-200'
                  }`}
                />
                {fieldErrors.note && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.note}</p>
                )}
              </div>

              {/* Thông báo lỗi khi gửi API kèm tùy chọn thử lại / Demo */}
              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div className="space-y-1">
                      <p className="font-semibold text-rose-800">Không thể hoàn tất gửi yêu cầu</p>
                      <p className="leading-relaxed text-rose-700">{submitError.message}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-6">
                    {submitError.code === 'AUTH_REQUIRED' && (
                      <Link to="/login">
                        <Button size="sm" variant="primary">
                          <LogIn className="h-3.5 w-3.5" />
                          Đăng nhập ngay
                        </Button>
                      </Link>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={submitting}
                      onClick={() => handleSubmit(null, { forceMock: true })}
                      className="bg-white"
                    >
                      <Database className="h-3.5 w-3.5" />
                      Gửi thử ở chế độ Demo (Offline)
                    </Button>
                  </div>
                </div>
              )}

              {/* Nhóm nút gửi yêu cầu */}
              <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="submit"
                  size="lg"
                  loading={submitting}
                  className="w-full sm:flex-1"
                >
                  {submitting ? 'Đang gửi đơn thuốc...' : 'Xác nhận gửi yêu cầu đặt giữ'}
                </Button>

                {!hasLiveCustomerToken && (
                  <Button
                    type="button"
                    size="lg"
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => handleSubmit(null, { forceMock: true })}
                    className="w-full whitespace-nowrap sm:w-auto"
                    title="Kiểm thử giao diện luồng đặt giữ khi chưa bật Backend hoặc chưa đăng nhập"
                  >
                    <Database className="h-4 w-4" />
                    Gửi thử (Demo)
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </form>

        {/* Cột phải: Quy trình duyệt đơn & Cam kết bảo mật thông tin đơn thuốc */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
          <Card
            title="Quy trình xác nhận & đặt giữ"
            subtitle="Đảm bảo đúng thuốc, đủ tồn kho trước khi bạn di chuyển"
          >
            <ol className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  1
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">Tải ảnh đơn &amp; chọn chi nhánh</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Ảnh đơn thuốc được gửi trực tiếp tới quầy dược sĩ của chi nhánh bạn chọn.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  2
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    Dược sĩ kiểm tra tồn kho &amp; xác nhận
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Dược sĩ đối chiếu danh mục thuốc trên đơn, kiểm tra tồn kho thực tế và giữ suất
                    thuốc kèm khung giờ đến lấy.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                  3
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    Mang đơn gốc đến quầy nhận thuốc
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Xuất trình mã đơn đặt giữ và đơn thuốc gốc tại quầy để dược sĩ tư vấn liều dùng
                    và bàn giao nhanh, không phải chờ đợi.
                  </p>
                </div>
              </li>
            </ol>
          </Card>

          <Card>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-teal-800">
                <Lock className="h-4 w-4 shrink-0 text-teal-600" />
                <h3 className="text-sm font-semibold">Bảo mật thông tin đơn thuốc</h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                Hình ảnh đơn thuốc và thông tin liên hệ của bạn được lưu trữ riêng tư trên hệ thống
                PortMed. Chỉ <strong>Dược sĩ phụ trách chi nhánh tiếp nhận</strong> mới được cấp
                quyền xem ảnh đơn qua liên kết bảo mật có thời hạn để thẩm định và giữ thuốc.
              </p>
              <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>
                  PortMed tuân thủ chuẩn <strong>GPP</strong>: không bán thuốc kê đơn khi chưa có
                  xác nhận của dược sĩ và đối chiếu đơn gốc tại quầy.
                </span>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
