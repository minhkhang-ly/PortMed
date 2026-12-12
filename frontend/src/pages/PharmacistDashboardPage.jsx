import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  Building2,
  Phone,
  Package,
  AlertTriangle,
  FileText,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { reservationApi } from '../services/api';
import { Badge, Button, Card, Modal } from '../components/common';
import { formatDateTime } from '../utils/formatters';

function createPrescriptionSvgUrl({ code, patient, doctor, items, date }) {
  const itemLines = items
    .map(
      (item, idx) =>
        `<text x="36" y="${210 + idx * 54}" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#0f172a">${idx + 1}. ${item.medicineName}</text>
         <text x="52" y="${232 + idx * 54}" font-family="Arial, sans-serif" font-size="13" fill="#475569">SL: ${item.quantity} ${item.unit} — ${item.dosage}</text>`
    )
    .join('');

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="560" height="440" viewBox="0 0 560 440">
      <rect width="560" height="440" fill="#ffffff" rx="12"/>
      <rect x="14" y="14" width="532" height="412" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" rx="10"/>
      <rect x="14" y="14" width="532" height="72" fill="#0f766e" rx="10"/>
      <text x="36" y="46" font-family="Arial, sans-serif" font-size="19" font-weight="bold" fill="#ffffff">ĐƠN THUỐC ĐIỆN TỬ (MẪU ĐỐI CHIẾU GPP)</text>
      <text x="36" y="70" font-family="Arial, sans-serif" font-size="12" fill="#ccfbf1">Phòng khám Đa khoa TP.HCM • Mã đơn đặt giữ: ${code}</text>
      <text x="36" y="116" font-family="Arial, sans-serif" font-size="14" fill="#334155">Bệnh nhân: <tspan font-weight="bold" fill="#0f172a">${patient}</tspan></text>
      <text x="36" y="140" font-family="Arial, sans-serif" font-size="14" fill="#334155">Ngày kê đơn: ${date} • Bác sĩ: ${doctor}</text>
      <line x1="36" y1="158" x2="524" y2="158" stroke="#cbd5e1" stroke-width="1"/>
      <text x="36" y="182" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f766e">CHỈ ĐỊNH THUỐC (Rx / OTC):</text>
      ${itemLines}
      <line x1="36" y1="354" x2="524" y2="354" stroke="#cbd5e1" stroke-dasharray="4 4"/>
      <text x="36" y="382" font-family="Arial, sans-serif" font-size="12" fill="#64748b">Lưu ý: Mang đơn thuốc gốc khi đến quầy nhận thuốc kê đơn.</text>
      <text x="395" y="406" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0f766e">Đã ký xác nhận</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const INITIAL_BRANCH_STOCK = [
  { medicineId: 3, sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', unit: 'Hộp', available: 42, reserved: 2 },
  { medicineId: 5, sku: 'MED-AUGM-625', name: 'Augmentin 625mg', unit: 'Hộp', available: 19, reserved: 1 },
  { medicineId: 6, sku: 'MED-AMLO-5', name: 'Amlodipin 5mg', unit: 'Hộp', available: 28, reserved: 0 },
  { medicineId: 7, sku: 'MED-ORES-245', name: 'Oresol 245', unit: 'Hộp', available: 60, reserved: 0 },
];

const INITIAL_DEMO_ORDERS = [
  {
    id: 1001,
    code: 'RX-2026-001',
    customerName: 'Nguyễn Văn Hùng',
    customerPhone: '0909 123 456',
    branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
    note: 'Ghé lấy thuốc khoảng 16h30 chiều nay, nhờ dược sĩ giữ trước.',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    items: [
      { medicineId: 5, medicineName: 'Augmentin 625mg', quantity: 1, unit: 'Hộp', dosage: 'Ngày uống 2 lần sau ăn' },
      { medicineId: 3, medicineName: 'Panadol Extra 500mg', quantity: 2, unit: 'Hộp', dosage: 'Uống 1 viên khi sốt > 38.5°C' },
    ],
    imageUrl: createPrescriptionSvgUrl({
      code: 'RX-2026-001',
      patient: 'Nguyễn Văn Hùng',
      doctor: 'BS. Lê Minh Quân',
      date: '12/12/2026',
      items: [
        { medicineName: 'Augmentin 625mg (Amoxicillin 500mg + Clavulanic 125mg)', quantity: 1, unit: 'Hộp', dosage: 'Ngày uống 2 lần sau ăn' },
        { medicineName: 'Panadol Extra 500mg (Paracetamol 500mg + Caffeine 65mg)', quantity: 2, unit: 'Hộp', dosage: 'Uống 1 viên khi đau/sốt' },
      ],
    }),
  },
  {
    id: 1002,
    code: 'RX-2026-002',
    customerName: 'Trần Thị Mai',
    customerPhone: '0918 456 789',
    branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
    note: 'Đơn thuốc huyết áp dùng dài ngày 30 ngày.',
    status: 'PENDING',
    createdAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    items: [
      { medicineId: 6, medicineName: 'Amlodipin 5mg', quantity: 2, unit: 'Hộp', dosage: 'Uống 1 viên buổi sáng mỗi ngày' },
    ],
    imageUrl: createPrescriptionSvgUrl({
      code: 'RX-2026-002',
      patient: 'Trần Thị Mai',
      doctor: 'BS. Phạm Quốc Huy',
      date: '12/12/2026',
      items: [
        { medicineName: 'Amlodipin 5mg (Amlodipine besylate 5mg)', quantity: 2, unit: 'Hộp', dosage: 'Uống 1 viên/ngày vào buổi sáng' },
      ],
    }),
  },
  {
    id: 1003,
    code: 'RX-2026-003',
    customerName: 'Lê Quốc Bảo',
    customerPhone: '0933 789 012',
    branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
    note: 'Đã gọi xác nhận khung giờ lấy lúc 15:00.',
    status: 'APPROVED',
    pickupWindow: '14:00 – 18:00 hôm nay',
    createdAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    items: [
      { medicineId: 7, medicineName: 'Oresol 245', quantity: 1, unit: 'Hộp', dosage: 'Pha 1 gói với 200ml nước sôi để nguội' },
    ],
    imageUrl: createPrescriptionSvgUrl({
      code: 'RX-2026-003',
      patient: 'Lê Quốc Bảo',
      doctor: 'BS. Nguyễn Lan Anh',
      date: '12/12/2026',
      items: [
        { medicineName: 'Oresol 245 (Bù nước & Điện giải)', quantity: 1, unit: 'Hộp', dosage: 'Uống rải rác trong ngày' },
      ],
    }),
  },
];

const REJECT_PRESETS = [
  'Ảnh đơn thuốc bị mờ, không đọc rõ tên thuốc hoặc hàm lượng',
  'Hết tồn kho thuốc kê đơn tại chi nhánh hiện tại',
  'Đơn thuốc thiếu chữ ký / dấu xác nhận của bác sĩ hoặc đã quá hạn',
];

const STATUS_META = {
  PENDING: { label: 'Chờ duyệt', variant: 'warning' },
  APPROVED: { label: 'Đã duyệt & giữ tồn', variant: 'success' },
  READY_FOR_PICKUP: { label: 'Sẵn sàng nhận', variant: 'teal' },
  COMPLETED: { label: 'Đã giao thuốc', variant: 'info' },
  REJECTED: { label: 'Đã từ chối', variant: 'danger' },
};

export default function PharmacistDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState(INITIAL_DEMO_ORDERS);
  const [branchStock, setBranchStock] = useState(INITIAL_BRANCH_STOCK);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dataMode, setDataMode] = useState('demo'); // 'api' | 'demo'

  const [previewOrder, setPreviewOrder] = useState(null);
  const [approveOrder, setApproveOrder] = useState(null);
  const [rejectOrder, setRejectOrder] = useState(null);

  const [pickupSlot, setPickupSlot] = useState('14:00 – 18:00 hôm nay');
  const [approveNote, setApproveNote] = useState('Đã kiểm tra đơn hợp lệ và giữ đủ tồn kho tại quầy.');
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Thử tải đơn thật nếu đăng nhập bằng JWT Dược sĩ thật
  useEffect(() => {
    const token = localStorage.getItem('portmed_token');
    if (!token || token.startsWith('mock-token-')) return;

    let cancelled = false;
    reservationApi
      .getAll({ limit: 30 })
      .then((res) => {
        if (cancelled) return;
        const list = res.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          setOrders(
            list.map((o) => ({
              id: o.id,
              code: o.reservationCode || `RX-${o.id}`,
              customerName: o.customerName,
              customerPhone: o.customerPhone,
              branchName: o.branchName || `Chi nhánh #${o.branchId}`,
              note: o.customerNote || o.note || '',
              status: String(o.status || 'PENDING').toUpperCase(),
              createdAt: o.createdAt,
              items: o.items || [],
              imageUrl: '',
            }))
          );
          setDataMode('api');
        }
      })
      .catch(() => {
        // Giữ dữ liệu demo tương tác nếu chưa có đơn trên BE
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'PENDING').length;
    const approved = orders.filter((o) =>
      ['APPROVED', 'READY_FOR_PICKUP', 'COMPLETED'].includes(o.status)
    ).length;
    const rejected = orders.filter((o) => o.status === 'REJECTED').length;
    return { pending, approved, rejected };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleConfirmApprove = async () => {
    if (!approveOrder) return;
    setSubmitting(true);

    try {
      if (dataMode === 'api' && approveOrder.items?.length > 0) {
        const now = new Date();
        const from = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
        const until = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString();
        await reservationApi.approve(approveOrder.id, {
          items: approveOrder.items.map((it) => ({
            medicineId: it.medicineId,
            quantity: it.quantity,
          })),
          pickupFrom: from,
          pickupUntil: until,
          note: approveNote.trim(),
        });
      }

      // Trừ tồn kho khả dụng & tăng tồn đang giữ tương ứng với các thuốc trong đơn
      if (approveOrder.items?.length > 0) {
        setBranchStock((prev) =>
          prev.map((stock) => {
            const matched = approveOrder.items.find(
              (it) => Number(it.medicineId) === Number(stock.medicineId)
            );
            if (!matched) return stock;
            const deduct = Math.min(stock.available, Number(matched.quantity || 0));
            return {
              ...stock,
              available: stock.available - deduct,
              reserved: stock.reserved + deduct,
              justUpdated: true,
            };
          })
        );
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === approveOrder.id
            ? {
                ...o,
                status: 'APPROVED',
                pickupWindow: pickupSlot,
                pharmacistNote: approveNote.trim(),
              }
            : o
        )
      );

      showToast({
        type: 'success',
        title: `Đã duyệt đơn ${approveOrder.code}`,
        message: 'Hệ thống đã tự động trừ tồn kho khả dụng, chuyển sang giữ chỗ và gửi thông báo tới khách hàng.',
      });
      setApproveOrder(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Không thể duyệt đơn',
        message: err?.response?.data?.message || 'Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectOrder) return;
    const reason = rejectReason.trim();
    if (!reason) {
      showToast({
        type: 'warning',
        title: 'Thiếu lý do từ chối',
        message: 'Vui lòng nhập hoặc chọn lý do từ chối để thông báo cho khách hàng.',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (dataMode === 'api') {
        await reservationApi.reject(rejectOrder.id, { note: reason });
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === rejectOrder.id
            ? { ...o, status: 'REJECTED', rejectReason: reason }
            : o
        )
      );

      showToast({
        type: 'info',
        title: `Đã từ chối đơn ${rejectOrder.code}`,
        message: `Lý do gửi khách: ${reason}`,
      });
      setRejectOrder(null);
      setRejectReason('');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Không thể từ chối đơn',
        message: err?.response?.data?.message || 'Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDemo = () => {
    setOrders(INITIAL_DEMO_ORDERS);
    setBranchStock(INITIAL_BRANCH_STOCK);
    setStatusFilter('ALL');
    showToast({
      type: 'info',
      title: 'Đã làm mới dữ liệu kiểm thử',
      message: 'Khôi phục danh sách đơn chờ duyệt và tồn kho ban đầu.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Dashboard Dược sĩ – Duyệt đơn &amp; Giữ tồn kho
            </h1>
            <Badge variant="teal">Chuẩn GPP</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Phụ trách: <strong className="text-slate-800">{user?.name || 'Dược sĩ chi nhánh'}</strong>{' '}
            • Xem ảnh đơn thuốc, duyệt/từ chối và tự động trừ tồn kho khả dụng tại chi nhánh.
          </p>
        </div>

        {dataMode === 'demo' && (
          <Button size="sm" variant="secondary" onClick={handleResetDemo} className="self-start sm:self-auto">
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới dữ liệu Demo
          </Button>
        )}
      </div>

      {/* 3 Thẻ thống kê nhanh */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Đơn chờ xác nhận</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.pending}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Cần đối chiếu ảnh đơn thuốc</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Đã duyệt &amp; giữ tồn kho</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{stats.approved}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Tồn kho đã tự động trừ và khóa suất</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Đơn từ chối / cần bổ sung</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">{stats.rejected}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Đã gửi lý do cho khách hàng</p>
        </div>
      </div>

      {/* Danh sách đơn đặt giữ */}
      <Card
        title="Danh sách đơn đặt giữ thuốc tại chi nhánh"
        subtitle="Nhấn Xem ảnh để kiểm tra đơn bác sĩ, sau đó chọn Duyệt (tự động trừ tồn kho) hoặc Từ chối"
        actions={
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: `Tất cả (${orders.length})` },
              { id: 'PENDING', label: `Chờ duyệt (${stats.pending})` },
              { id: 'APPROVED', label: `Đã duyệt (${stats.approved})` },
              { id: 'REJECTED', label: `Từ chối (${stats.rejected})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  statusFilter === tab.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Mã đơn</th>
                <th className="px-5 py-3">Khách hàng</th>
                <th className="px-5 py-3">Chi nhánh &amp; Thuốc trên đơn</th>
                <th className="px-5 py-3">Thời gian</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((rx) => {
                const statusInfo = STATUS_META[rx.status] || { label: rx.status, variant: 'neutral' };
                const isPending = rx.status === 'PENDING';

                return (
                  <tr key={rx.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-teal-700">
                      {rx.code}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{rx.customerName}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="h-3 w-3" />
                        {rx.customerPhone}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="flex items-center gap-1 text-xs font-medium text-slate-700">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                        {rx.branchName}
                      </p>
                      {rx.items?.length > 0 && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {rx.items.map((it) => `${it.medicineName} (x${it.quantity})`).join(', ')}
                        </p>
                      )}
                      {rx.rejectReason && (
                        <p className="mt-1 text-xs text-rose-600">Lý do: {rx.rejectReason}</p>
                      )}
                      {rx.pickupWindow && rx.status === 'APPROVED' && (
                        <p className="mt-1 text-xs text-emerald-700">
                          Khung giờ lấy: {rx.pickupWindow}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(rx.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusInfo.variant} className="whitespace-nowrap">
                        {statusInfo.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewOrder(rx)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Xem ảnh
                        </button>

                        {isPending && (
                          <>
                            <button
                              type="button"
                              onClick={() => setApproveOrder(rx)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectOrder(rx);
                                setRejectReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-rose-700"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Từ chối
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bảng theo dõi biến động tồn kho chi nhánh theo thời gian thực khi duyệt đơn */}
      <Card
        title="Biến động tồn kho chi nhánh (Khả dụng vs Đang giữ chỗ)"
        subtitle="Khi Dược sĩ bấm Duyệt đơn, số lượng tồn khả dụng tự động giảm và chuyển sang cột Đang giữ"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {branchStock.map((item) => (
            <div
              key={item.medicineId}
              className={`rounded-xl border p-3.5 transition ${
                item.justUpdated
                  ? 'border-emerald-300 bg-emerald-50/60'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                  <p className="font-mono text-[11px] text-slate-400">{item.sku}</p>
                </div>
                <Package className="h-4 w-4 shrink-0 text-teal-600" />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                <div>
                  <span className="text-slate-500">Khả dụng: </span>
                  <strong className="text-slate-900">
                    {item.available} {item.unit}
                  </strong>
                </div>
                <Badge variant={item.reserved > 0 ? 'teal' : 'neutral'}>
                  Đang giữ: {item.reserved}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Modal 1: Xem ảnh đơn thuốc */}
      <Modal
        isOpen={Boolean(previewOrder)}
        onClose={() => setPreviewOrder(null)}
        title={`Ảnh đơn thuốc — ${previewOrder?.code || ''}`}
        maxWidth="max-w-2xl"
        footer={
          previewOrder && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setPreviewOrder(null)}>
                Đóng
              </Button>
              {previewOrder.status === 'PENDING' && (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      const target = previewOrder;
                      setPreviewOrder(null);
                      setRejectOrder(target);
                      setRejectReason('');
                    }}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Từ chối đơn
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      const target = previewOrder;
                      setPreviewOrder(null);
                      setApproveOrder(target);
                    }}
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Duyệt &amp; giữ tồn kho
                  </Button>
                </>
              )}
            </>
          )
        }
      >
        {previewOrder && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={previewOrder.imageUrl}
                alt={`Ảnh đơn thuốc ${previewOrder.code}`}
                className="mx-auto max-h-[360px] w-full object-contain"
              />
            </div>

            <div className="grid gap-3 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
              <div>
                <p className="text-slate-500">Khách hàng</p>
                <p className="font-semibold text-slate-900">
                  {previewOrder.customerName} ({previewOrder.customerPhone})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Chi nhánh tiếp nhận</p>
                <p className="font-semibold text-slate-900">{previewOrder.branchName}</p>
              </div>
              {previewOrder.note && (
                <div className="sm:col-span-2">
                  <p className="text-slate-500">Ghi chú của khách</p>
                  <p className="text-slate-800">{previewOrder.note}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 2: Xác nhận duyệt đơn & trừ tồn kho */}
      <Modal
        isOpen={Boolean(approveOrder)}
        onClose={() => setApproveOrder(null)}
        title={`Duyệt đơn & trừ tồn kho — ${approveOrder?.code || ''}`}
        maxWidth="max-w-xl"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setApproveOrder(null)}>
              Hủy
            </Button>
            <Button size="sm" loading={submitting} onClick={handleConfirmApprove}>
              <ShieldCheck className="h-4 w-4" />
              Xác nhận duyệt &amp; giữ tồn kho
            </Button>
          </>
        }
      >
        {approveOrder && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <strong>Đối chiếu tồn kho tự động:</strong> Khi bấm xác nhận, số lượng thuốc dưới đây
              sẽ được trừ khỏi tồn khả dụng và khóa giữ riêng cho khách{' '}
              <strong>{approveOrder.customerName}</strong>.
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Danh sách thuốc giữ suất trên đơn
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {approveOrder.items.map((item) => {
                  const stockRow = branchStock.find(
                    (s) => Number(s.medicineId) === Number(item.medicineId)
                  );
                  const currentQty = stockRow?.available ?? 0;
                  const afterQty = Math.max(0, currentQty - item.quantity);

                  return (
                    <div
                      key={item.medicineId}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{item.medicineName}</p>
                        <p className="text-slate-500">Số lượng giữ: {item.quantity} {item.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500">Tồn kho sau khi trừ</p>
                        <p className="font-semibold text-teal-700">
                          {currentQty} → {afterQty} {item.unit}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Khung giờ hẹn khách đến lấy
                </label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                >
                  <option value="14:00 – 18:00 hôm nay">14:00 – 18:00 hôm nay</option>
                  <option value="18:00 – 21:30 hôm nay">18:00 – 21:30 hôm nay</option>
                  <option value="08:00 – 12:00 ngày mai">08:00 – 12:00 ngày mai</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Ghi chú gửi khách hàng
                </label>
                <input
                  type="text"
                  value={approveNote}
                  onChange={(e) => setApproveNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 3: Từ chối đơn */}
      <Modal
        isOpen={Boolean(rejectOrder)}
        onClose={() => setRejectOrder(null)}
        title={`Từ chối đơn đặt giữ — ${rejectOrder?.code || ''}`}
        maxWidth="max-w-lg"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRejectOrder(null)}>
              Hủy
            </Button>
            <Button variant="danger" size="sm" loading={submitting} onClick={handleConfirmReject}>
              <XCircle className="h-4 w-4" />
              Xác nhận từ chối
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Vui lòng nêu rõ lý do từ chối để hệ thống gửi thông báo hướng dẫn khách chụp lại đơn
              hoặc chọn chi nhánh khác.
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-600">Chọn nhanh lý do phổ biến:</p>
            <div className="flex flex-wrap gap-1.5">
              {REJECT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRejectReason(preset)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:border-teal-400 hover:bg-teal-50"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
              <FileText className="h-3.5 w-3.5 text-teal-600" />
              Lý do từ chối chi tiết <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối đơn đặt giữ..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
