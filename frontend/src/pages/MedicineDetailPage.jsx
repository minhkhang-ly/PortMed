import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  AlertCircle,
  Building2,
  FileText,
  FileUp,
  Pill,
  ShieldAlert,
  RefreshCw,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Database,
  Package,
} from 'lucide-react';
import { medicineApi } from '../services/api';
import { useBranch } from '../context/BranchContext';
import { MOCK_BRANCHES, MOCK_MEDICINES } from '../data/mockData';
import { Badge, Button, Card, EmptyState } from '../components/common';
import { formatCurrency, getStockBadgeConfig } from '../utils/formatters';

function getMockMedicineDetail(id) {
  const med = MOCK_MEDICINES.find((m) => String(m.id) === String(id));
  if (!med) return null;
  return {
    ...med,
    requiresPrescription: Boolean(med.requiresPrescription ?? med.isPrescription),
    inventory: (med.branchStocks || []).map((s) => {
      const branch = MOCK_BRANCHES.find((b) => String(b.id) === String(s.branchId));
      return {
        branchId: s.branchId,
        branchName: branch?.name || `Chi nhánh #${s.branchId}`,
        code: branch?.code || '',
        address: branch?.address || '',
        phone: branch?.phone || '',
        openHours: branch?.openHours || '07:00 - 22:00',
        quantityAvailable: s.quantity,
      };
    }),
  };
}

function getApiErrorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.code === 'ECONNABORTED') {
    return 'Yêu cầu tới máy chủ quá thời gian chờ. Vui lòng thử lại.';
  }
  if (!err?.response) {
    return 'Không thể kết nối tới Backend API PortMed. Vui lòng kiểm tra kết nối mạng hoặc trạng thái máy chủ.';
  }
  return `Máy chủ trả về lỗi (${err.response.status}). Vui lòng thử lại sau.`;
}

function isSafeHttpUrl(url) {
  if (typeof url !== 'string') return false;
  return /^https?:\/\//i.test(url.trim());
}

function MedicineDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải thông tin chi tiết thuốc"
      className="mx-auto max-w-4xl space-y-6 animate-pulse"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-5 w-44 rounded bg-slate-200" />
        <div className="h-9 w-full rounded-lg bg-slate-200 sm:w-44" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-7 w-2/3 rounded bg-slate-200" />
            <div className="h-3.5 w-32 rounded bg-slate-100" />
          </div>
          <div className="space-y-1.5 sm:text-right">
            <div className="h-3 w-20 rounded bg-slate-100 sm:ml-auto" />
            <div className="h-7 w-28 rounded bg-slate-200 sm:ml-auto" />
          </div>
        </div>

        <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="h-4 w-40 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="space-y-1.5">
          <div className="h-5 w-56 rounded bg-slate-200" />
          <div className="h-3 w-72 rounded bg-slate-100" />
        </div>
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5 flex-1">
                <div className="h-4 w-52 rounded bg-slate-200" />
                <div className="h-3 w-64 rounded bg-slate-100" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-4 w-16 rounded bg-slate-200" />
                <div className="h-5 w-20 rounded-full bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MedicineDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { branches, selectedBranchId, selectBranch } = useBranch();

  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [isMockData, setIsMockData] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const mockCandidate = useMemo(() => getMockMedicineDetail(id), [id]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setLoading(true);
    setNotFound(false);
    setError(null);
    setIsMockData(false);

    medicineApi
      .getById(id, { signal: controller.signal })
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (data) {
          setMedicine(data);
        } else {
          setMedicine(null);
          setNotFound(true);
        }
      })
      .catch((err) => {
        if (cancelled || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return;
        }
        if (err?.response?.status === 404) {
          setMedicine(null);
          setNotFound(true);
          return;
        }
        setMedicine(null);
        setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id, retryTick]);

  // Bổ sung thông tin địa chỉ, SĐT, giờ mở cửa từ BranchContext vào danh sách inventory trả về từ API
  const enrichedInventory = useMemo(() => {
    const rawInventory = Array.isArray(medicine?.inventory) ? medicine.inventory : [];
    const branchMap = new Map(branches.map((b) => [String(b.id), b]));

    return rawInventory
      .map((item) => {
        const matchedBranch = branchMap.get(String(item.branchId));
        return {
          branchId: item.branchId,
          branchName: item.branchName || matchedBranch?.name || `Chi nhánh #${item.branchId}`,
          code: item.code || matchedBranch?.code || '',
          address: item.address || matchedBranch?.address || '',
          phone: item.phone || matchedBranch?.phone || '',
          openHours: item.openHours || matchedBranch?.openHours || '',
          quantityAvailable: Number(item.quantityAvailable ?? 0),
          isSelectedBranch: String(item.branchId) === String(selectedBranchId),
        };
      })
      .sort((a, b) => {
        // Ưu tiên chi nhánh đang chọn lên đầu, sau đó sắp xếp theo tồn kho giảm dần
        if (a.isSelectedBranch !== b.isSelectedBranch) {
          return a.isSelectedBranch ? -1 : 1;
        }
        return b.quantityAvailable - a.quantityAvailable;
      });
  }, [medicine, branches, selectedBranchId]);

  const filteredInventory = useMemo(() => {
    if (!onlyInStock) return enrichedInventory;
    return enrichedInventory.filter((item) => item.quantityAvailable > 0);
  }, [enrichedInventory, onlyInStock]);

  const inventoryStats = useMemo(() => {
    const totalBranches = enrichedInventory.length;
    const inStockBranches = enrichedInventory.filter((i) => i.quantityAvailable > 0).length;
    const totalUnits = enrichedInventory.reduce((sum, i) => sum + Math.max(0, i.quantityAvailable), 0);
    return { totalBranches, inStockBranches, totalUnits };
  }, [enrichedInventory]);

  const handleRetry = () => {
    setRetryTick((prev) => prev + 1);
  };

  const handleLoadMock = () => {
    if (!mockCandidate) return;
    setError(null);
    setNotFound(false);
    setMedicine(mockCandidate);
    setIsMockData(true);
  };

  const handleReserveAtBranch = (branchId) => {
    if (branchId) {
      selectBranch(Number(branchId));
    }
    navigate('/reservation');
  };

  if (loading) {
    return <MedicineDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            Không thể tải thông tin chi tiết thuốc
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            {error}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Button size="sm" onClick={handleRetry}>
              <RefreshCw className="h-3.5 w-3.5" />
              Thử lại
            </Button>
            {mockCandidate && (
              <Button size="sm" variant="outline" onClick={handleLoadMock}>
                <Database className="h-3.5 w-3.5" />
                Xem dữ liệu mẫu (Offline)
              </Button>
            )}
            <Link to="/">
              <Button size="sm" variant="secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Quay lại trang tra cứu
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !medicine) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <EmptyState
          icon={Pill}
          title="Không tìm thấy thông tin thuốc"
          description={`Mã thuốc #${id} không tồn tại trong hệ thống hoặc đã ngừng kinh doanh.`}
          action={
            <Link to="/">
              <Button variant="secondary" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" />
                Quay lại trang tra cứu
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Thanh điều hướng trên cùng */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Quay lại danh mục tra cứu</span>
        </Link>
        <Link to="/reservation" className="w-full sm:w-auto">
          <Button size="sm" className="w-full whitespace-nowrap sm:w-auto">
            <FileUp className="h-4 w-4 shrink-0" />
            <span>Đặt giữ thuốc theo đơn</span>
          </Button>
        </Link>
      </div>

      {/* Banner nếu đang xem ở chế độ dữ liệu mẫu */}
      {isMockData && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              Đang hiển thị <strong>dữ liệu mẫu (Offline)</strong>. Nhấn thử lại để đồng bộ tồn kho
              thực tế từ Backend API.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={handleRetry} className="shrink-0">
            <RefreshCw className="h-3.5 w-3.5" />
            Kết nối lại API
          </Button>
        </div>
      )}

      {/* Thẻ thông tin chi tiết thuốc */}
      <Card>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                  {medicine.name}
                </h1>
                {medicine.requiresPrescription ? (
                  <Badge variant="danger" className="shrink-0 whitespace-nowrap">
                    Thuốc kê đơn (Rx)
                  </Badge>
                ) : (
                  <Badge variant="info" className="shrink-0 whitespace-nowrap">
                    Không kê đơn (OTC)
                  </Badge>
                )}
              </div>
              {medicine.sku && (
                <p className="mt-1 font-mono text-xs text-slate-400">Mã SKU: {medicine.sku}</p>
              )}
            </div>

            {medicine.price !== undefined && medicine.price !== null && (
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs text-slate-500">Giá tham khảo</p>
                <p className="text-xl font-bold text-teal-700 sm:text-2xl">
                  {formatCurrency(medicine.price)}
                </p>
                {medicine.unit && <p className="text-[11px] text-slate-400">/ {medicine.unit}</p>}
              </div>
            )}
          </div>

          {medicine.requiresPrescription && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900 sm:text-sm">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p>
                <strong>Lưu ý quy định GPP:</strong> Đây là thuốc bán theo đơn. Quý khách vui lòng
                tải ảnh đơn thuốc hợp lệ để Dược sĩ xác nhận trước khi đến nhận tại chi nhánh.
              </p>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Hoạt chất chính</dt>
              <dd className="mt-0.5 break-words font-medium text-slate-900">
                {medicine.activeIngredient || 'Đang cập nhật'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Nhóm thuốc</dt>
              <dd className="mt-0.5 break-words text-slate-800">
                {medicine.category || 'Đang cập nhật'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Dạng bào chế &amp; Hàm lượng</dt>
              <dd className="mt-0.5 break-words text-slate-800">
                {[medicine.dosageForm, medicine.strength].filter(Boolean).join(' • ') ||
                  'Đang cập nhật'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">Nhà sản xuất / Quy cách</dt>
              <dd className="mt-0.5 break-words text-slate-800">
                {[medicine.manufacturer, medicine.unit].filter(Boolean).join(' • ') ||
                  'Đang cập nhật'}
              </dd>
            </div>
          </dl>

          {medicine.description && (
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">Thông tin mô tả</h2>
              <p className="break-words text-sm leading-relaxed text-slate-600">
                {medicine.description}
              </p>
            </div>
          )}

          {isSafeHttpUrl(medicine.leafletUrl) && (
            <div>
              <a
                href={medicine.leafletUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>Xem tờ hướng dẫn sử dụng (HDSD)</span>
              </a>
            </div>
          )}
        </div>
      </Card>

      {/* Thẻ tình trạng tồn kho theo từng chi nhánh */}
      <Card
        title="Tình trạng tồn kho theo từng chi nhánh"
        subtitle="Số lượng khả dụng cập nhật theo thời gian thực từ chuỗi nhà thuốc PortMed"
        actions={
          enrichedInventory.length > 0 && (
            <button
              type="button"
              onClick={() => setOnlyInStock((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition ${
                onlyInStock
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Chỉ xem chi nhánh còn hàng</span>
            </button>
          )
        }
      >
        {enrichedInventory.length > 0 && (
          <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-teal-600" />
              <div className="min-w-0">
                <p className="text-slate-500">Chi nhánh còn hàng</p>
                <p className="font-semibold text-slate-900">
                  {inventoryStats.inStockBranches} / {inventoryStats.totalBranches} chi nhánh
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 shrink-0 text-teal-600" />
              <div className="min-w-0">
                <p className="text-slate-500">Tổng tồn toàn chuỗi</p>
                <p className="font-semibold text-slate-900">
                  {inventoryStats.totalUnits} đơn vị
                </p>
              </div>
            </div>
          </div>
        )}

        {enrichedInventory.length === 0 ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>Hiện chưa có dữ liệu tồn kho cho sản phẩm này tại các chi nhánh.</span>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Hiện chưa có chi nhánh nào còn hàng cho thuốc này.
            </p>
            <button
              type="button"
              onClick={() => setOnlyInStock(false)}
              className="mt-2 text-xs font-medium text-teal-700 hover:underline"
            >
              Hiển thị tất cả chi nhánh ({enrichedInventory.length})
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredInventory.map((item) => {
              const badge = getStockBadgeConfig(item.quantityAvailable);
              const isAvailable = item.quantityAvailable > 0;

              return (
                <div
                  key={item.branchId}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center sm:p-4 ${
                    item.isSelectedBranch
                      ? 'border-teal-300 bg-teal-50/40'
                      : 'border-slate-100 bg-white hover:border-slate-200'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="break-words text-sm font-semibold text-slate-900">
                          {item.branchName}
                        </p>
                        {item.isSelectedBranch && (
                          <Badge variant="teal" className="shrink-0 whitespace-nowrap">
                            Chi nhánh đang chọn
                          </Badge>
                        )}
                      </div>

                      {item.address && (
                        <p className="flex items-start gap-1 break-words text-xs text-slate-500">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>{item.address}</span>
                        </p>
                      )}

                      {(item.phone || item.openHours) && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          {item.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                              {item.phone}
                            </span>
                          )}
                          {item.openHours && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                              {item.openHours}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-2.5 sm:shrink-0 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-center gap-2">
                      <span className="whitespace-nowrap text-sm font-semibold text-slate-800">
                        {item.quantityAvailable} đơn vị
                      </span>
                      <Badge variant={badge.variant} className="whitespace-nowrap">
                        {badge.label}
                      </Badge>
                    </div>

                    {isAvailable && (
                      <Button
                        size="sm"
                        variant={item.isSelectedBranch ? 'primary' : 'outline'}
                        onClick={() => handleReserveAtBranch(item.branchId)}
                        className="whitespace-nowrap"
                      >
                        Chọn &amp; Đặt giữ
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
