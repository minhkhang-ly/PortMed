import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  MapPin,
  FileUp,
  Sparkles,
  Pill,
  Building2,
  ArrowRight,
  Wifi,
  WifiOff,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { useBranch } from '../context/BranchContext';
import { medicineApi } from '../services/api';
import { MOCK_MEDICINES } from '../data/mockData';
import { Badge, Button, EmptyState } from '../components/common';
import { formatCurrency, getStockBadgeConfig } from '../utils/formatters';

const QUICK_KEYWORDS = ['Paracetamol', 'Amoxicillin', 'Omeprazole', 'Metformin', 'Cetirizine'];

function normalizeMedicineFromMock(med, branchId) {
  const stockEntry = branchId
    ? med.branchStocks?.find((s) => String(s.branchId) === String(branchId))
    : null;
  const inStockBranches = med.branchStocks?.filter((s) => s.quantity > 0).length ?? 0;
  const totalBranches = med.branchStocks?.length ?? 0;

  return {
    id: med.id,
    sku: med.sku,
    name: med.name,
    activeIngredient: med.activeIngredient,
    category: med.category || med.dosageForm,
    dosageForm: med.dosageForm,
    manufacturer: med.manufacturer,
    unit: med.unit,
    price: med.price,
    requiresPrescription: Boolean(med.requiresPrescription ?? med.isPrescription),
    quantityAvailable: stockEntry ? stockEntry.quantity : null,
    inStockBranches,
    totalBranches,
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
    return 'Không thể kết nối tới Backend API PortMed. Vui lòng kiểm tra kết nối mạng hoặc đảm bảo máy chủ đang hoạt động.';
  }
  return `Máy chủ trả về lỗi (${err.response.status}). Vui lòng thử lại sau.`;
}

function MedicineCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-1/3 rounded bg-slate-100" />
          </div>
          <div className="h-5 w-16 shrink-0 rounded-full bg-slate-200" />
        </div>
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-2/3 rounded bg-slate-100" />
        </div>
        <div className="flex gap-2">
          <div className="h-5 w-24 rounded bg-slate-100" />
          <div className="h-5 w-16 rounded bg-slate-100" />
        </div>
        <div className="h-5 w-28 rounded bg-slate-200" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="h-5 w-24 rounded-full bg-slate-200" />
        <div className="h-4 w-16 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const {
    branches,
    loading: branchLoading,
    selectedBranchId,
    selectedBranch,
    selectBranch,
  } = useBranch();

  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [filterBySelectedBranch, setFilterBySelectedBranch] = useState(true);
  const [rxFilter, setRxFilter] = useState('all'); // 'all' | 'rx' | 'otc'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockFallback, setUseMockFallback] = useState(false);
  const [dataSource, setDataSource] = useState('api'); // 'api' | 'mock'
  const [retryTick, setRetryTick] = useState(0);

  const activeBranchId = filterBySelectedBranch ? selectedBranchId : null;

  // Debounce từ khóa tìm kiếm 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 250);
    return () => clearTimeout(timer);
  }, [keyword]);

  // Gọi REST API GET /api/medicines hoặc dùng dữ liệu mẫu nếu người dùng chọn chế độ offline
  useEffect(() => {
    if (filterBySelectedBranch && branchLoading && !useMockFallback) {
      setLoading(true);
      return undefined;
    }

    if (useMockFallback) {
      const q = debouncedKeyword.trim().toLowerCase();
      const fallback = MOCK_MEDICINES.filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.activeIngredient.toLowerCase().includes(q) ||
          (m.sku && m.sku.toLowerCase().includes(q)) ||
          (m.category && m.category.toLowerCase().includes(q)) ||
          (m.dosageForm && m.dosageForm.toLowerCase().includes(q))
      ).map((m) => normalizeMedicineFromMock(m, activeBranchId));
      setMedicines(fallback);
      setDataSource('mock');
      setError(null);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;

    const fetchMedicines = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = { limit: 50 };
        if (debouncedKeyword.trim()) params.q = debouncedKeyword.trim();
        if (activeBranchId && Number(activeBranchId) > 0) params.branchId = activeBranchId;

        const res = await medicineApi.search(params, { signal: controller.signal });
        const list = res.data?.data;

        if (!cancelled) {
          if (Array.isArray(list)) {
            setMedicines(list);
            setDataSource('api');
          } else {
            setMedicines([]);
            setError('Dữ liệu danh mục thuốc trả về từ máy chủ không đúng định dạng.');
          }
          setLoading(false);
        }
      } catch (err) {
        if (cancelled || err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return;
        }
        setMedicines([]);
        setError(getApiErrorMessage(err));
        setLoading(false);
      }
    };

    fetchMedicines();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debouncedKeyword, activeBranchId, filterBySelectedBranch, branchLoading, useMockFallback, retryTick]);

  // Reset bộ lọc nhóm thuốc nếu nhóm đã chọn không còn trong kết quả mới
  const categories = useMemo(() => {
    const set = new Set();
    medicines.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [medicines]);

  useEffect(() => {
    if (categoryFilter !== 'all' && !categories.includes(categoryFilter)) {
      setCategoryFilter('all');
    }
  }, [categories, categoryFilter]);

  const displayedMedicines = useMemo(() => {
    return medicines.filter((m) => {
      if (rxFilter === 'rx' && !m.requiresPrescription) return false;
      if (rxFilter === 'otc' && m.requiresPrescription) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (inStockOnly && filterBySelectedBranch) {
        if (m.quantityAvailable === null || m.quantityAvailable === undefined) return false;
        if (Number(m.quantityAvailable) <= 0) return false;
      }
      return true;
    });
  }, [medicines, rxFilter, categoryFilter, inStockOnly, filterBySelectedBranch]);

  const hasActiveFilters =
    Boolean(keyword.trim()) || rxFilter !== 'all' || categoryFilter !== 'all' || inStockOnly;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedKeyword(keyword);
  };

  const handleSelectQuickKeyword = (term) => {
    setKeyword(term);
    setDebouncedKeyword(term);
  };

  const handleClearSearch = () => {
    setKeyword('');
    setDebouncedKeyword('');
  };

  const handleResetFilters = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setRxFilter('all');
    setCategoryFilter('all');
    setInStockOnly(false);
  };

  const handleRetryApi = () => {
    setUseMockFallback(false);
    setError(null);
    setRetryTick((prev) => prev + 1);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero & Thanh tìm kiếm biệt dược / hoạt chất */}
      <section className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-700 p-5 text-white shadow-md sm:p-8">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium leading-snug">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Hệ thống nhà thuốc GPP tích hợp Chatbot AI tra cứu tờ HDSD</span>
          </span>

          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            Tra cứu thuốc &amp; kiểm tra tồn kho theo chi nhánh
          </h1>

          <p className="text-sm leading-relaxed text-teal-50 sm:text-base">
            Tìm nhanh theo tên thuốc (biệt dược) hoặc hoạt chất, xem số lượng tồn kho tại từng chi
            nhánh PortMed và gửi ảnh đơn thuốc để đặt giữ trước khi đến quầy.
          </p>

          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 pt-1 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 sm:h-5 sm:w-5" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                aria-label="Tìm kiếm theo tên thuốc hoặc hoạt chất"
                placeholder="Nhập tên thuốc, hoạt chất (VD: Paracetamol, Amoxicillin...)"
                className="h-11 w-full rounded-xl bg-white pl-10 pr-10 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-teal-200 sm:pl-11"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Link
              to="/reservation"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              <FileUp className="h-4 w-4 shrink-0" />
              <span>Tải ảnh đơn thuốc</span>
            </Link>
          </form>

          {/* Gợi ý tìm kiếm nhanh hoạt chất phổ biến */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
            <span className="mr-1 text-teal-100">Gợi ý nhanh:</span>
            {QUICK_KEYWORDS.map((term) => {
              const isActive = keyword.trim().toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleSelectQuickKeyword(term)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    isActive
                      ? 'bg-white text-teal-800 shadow-sm'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Thanh bộ lọc chi nhánh, phân loại Rx/OTC, nhóm thuốc & trạng thái nguồn dữ liệu */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3.5">
          {/* Hàng 1: Chọn chi nhánh + nhóm thuốc + trạng thái kết nối */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <label
                  htmlFor="home-branch-select"
                  className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm"
                >
                  <Building2 className="h-4 w-4 shrink-0 text-teal-600" />
                  <span>Chi nhánh:</span>
                </label>
                <select
                  id="home-branch-select"
                  value={filterBySelectedBranch ? String(selectedBranchId || '') : 'all'}
                  onChange={(e) => {
                    if (e.target.value === 'all') {
                      setFilterBySelectedBranch(false);
                      setInStockOnly(false);
                    } else {
                      setFilterBySelectedBranch(true);
                      selectBranch(Number(e.target.value));
                    }
                  }}
                  className="h-9 w-full max-w-full truncate rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200 sm:w-auto sm:min-w-[230px]"
                >
                  <option value="all">Tất cả chi nhánh</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              {categories.length > 0 && (
                <select
                  aria-label="Lọc theo nhóm thuốc"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 w-full max-w-full truncate rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200 sm:w-auto sm:max-w-[220px]"
                >
                  <option value="all">Tất cả nhóm thuốc</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {useMockFallback && (
                <button
                  type="button"
                  onClick={handleRetryApi}
                  className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-700 transition hover:bg-teal-100"
                >
                  <RefreshCw className="h-3 w-3" />
                  Kết nối lại API
                </button>
              )}
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  error
                    ? 'bg-rose-50 text-rose-700'
                    : dataSource === 'api'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                }`}
                title={
                  error
                    ? 'Mất kết nối hoặc lỗi từ Backend API'
                    : dataSource === 'api'
                      ? 'Đang kết nối trực tiếp Backend API'
                      : 'Đang hiển thị dữ liệu mẫu ngoại tuyến'
                }
              >
                {error ? (
                  <>
                    <WifiOff className="h-3 w-3 shrink-0" /> Lỗi kết nối API
                  </>
                ) : dataSource === 'api' ? (
                  <>
                    <Wifi className="h-3 w-3 shrink-0" /> API trực tiếp
                  </>
                ) : (
                  <>
                    <Database className="h-3 w-3 shrink-0" /> Dữ liệu mẫu
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Hàng 2: Tabs phân loại Rx/OTC & lọc còn hàng */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'otc', label: 'Không kê đơn (OTC)' },
                { id: 'rx', label: 'Thuốc kê đơn (Rx)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRxFilter(tab.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    rxFilter === tab.id
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              {filterBySelectedBranch && (
                <button
                  type="button"
                  onClick={() => setInStockOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    inStockOnly
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Chỉ còn hàng</span>
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500 transition hover:text-teal-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Banner nhắc nhở khi đang xem chế độ Dữ liệu mẫu */}
      {useMockFallback && !error && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              Bạn đang xem <strong>dữ liệu mẫu (Offline)</strong> để tham khảo giao diện. Số lượng
              tồn kho thực tế cần kết nối Backend API.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleRetryApi}
            className="shrink-0 whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Thử kết nối API
          </Button>
        </div>
      )}

      {/* Kết quả danh mục thuốc */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              Danh mục thuốc {!loading && !error ? `(${displayedMedicines.length})` : ''}
            </h2>
            {filterBySelectedBranch && selectedBranch ? (
              <p className="mt-0.5 flex items-start gap-1.5 text-xs text-slate-500 sm:items-center">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 sm:mt-0" />
                <span className="break-words">
                  Hiển thị tồn kho tại:{' '}
                  <strong className="text-slate-700">{selectedBranch.name}</strong>
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-500">
                Đang hiển thị toàn bộ danh mục hệ thống — chọn thuốc để xem tồn kho từng chi nhánh.
              </p>
            )}
          </div>

          {debouncedKeyword.trim() && !loading && !error && (
            <p className="text-xs text-slate-500">
              Từ khóa: <strong className="text-slate-700">&ldquo;{debouncedKeyword.trim()}&rdquo;</strong>
            </p>
          )}
        </div>

        {/* Trạng thái 1: Loading (Skeleton Grid) */}
        {loading ? (
          <div
            role="status"
            aria-label="Đang tải danh mục thuốc"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <MedicineCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          /* Trạng thái 2: Error state (Lỗi API / mất kết nối) */
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-5 py-10 text-center"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Không thể tải danh mục thuốc
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
              {error}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button size="sm" onClick={handleRetryApi}>
                <RefreshCw className="h-3.5 w-3.5" />
                Thử lại
              </Button>
              {filterBySelectedBranch && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setFilterBySelectedBranch(false);
                    setError(null);
                  }}
                >
                  Xem tất cả chi nhánh
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setError(null);
                  setUseMockFallback(true);
                }}
              >
                <Database className="h-3.5 w-3.5" />
                Xem dữ liệu mẫu (Offline)
              </Button>
            </div>
          </div>
        ) : displayedMedicines.length === 0 ? (
          /* Trạng thái 3: Empty state (Không tìm thấy thuốc phù hợp) */
          <EmptyState
            icon={Pill}
            title="Không tìm thấy thuốc phù hợp"
            description={
              debouncedKeyword.trim()
                ? `Không có kết quả nào khớp với "${debouncedKeyword.trim()}"${
                    filterBySelectedBranch && selectedBranch
                      ? ` tại ${selectedBranch.name}`
                      : ''
                  }. Hãy thử tìm theo tên hoạt chất khác hoặc xem toàn bộ chi nhánh.`
                : 'Chưa có thuốc phù hợp với bộ lọc hiện tại. Bạn có thể đặt lại bộ lọc hoặc chuyển sang xem tất cả chi nhánh.'
            }
            action={
              <>
                {hasActiveFilters && (
                  <Button size="sm" variant="primary" onClick={handleResetFilters}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Đặt lại bộ lọc
                  </Button>
                )}
                {filterBySelectedBranch && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setFilterBySelectedBranch(false);
                      setInStockOnly(false);
                    }}
                  >
                    Xem tất cả chi nhánh
                  </Button>
                )}
              </>
            }
          />
        ) : (
          /* Trạng thái 4: Danh sách kết quả thuốc */
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayedMedicines.map((med) => {
              const hasQuantity =
                med.quantityAvailable !== null && med.quantityAvailable !== undefined;
              const stockConfig = hasQuantity
                ? getStockBadgeConfig(Number(med.quantityAvailable))
                : null;

              return (
                <article
                  key={med.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow-md"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/medicines/${med.id}`}
                          className="line-clamp-2 break-words text-base font-semibold leading-snug text-slate-900 transition hover:text-teal-700"
                        >
                          {med.name}
                        </Link>
                        {med.sku && (
                          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                            {med.sku}
                          </p>
                        )}
                      </div>
                      {med.requiresPrescription ? (
                        <Badge variant="danger" className="shrink-0 whitespace-nowrap">
                          Thuốc kê đơn
                        </Badge>
                      ) : (
                        <Badge variant="info" className="shrink-0 whitespace-nowrap">
                          OTC
                        </Badge>
                      )}
                    </div>

                    <p className="line-clamp-2 break-words text-xs leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-700">Hoạt chất:</span>{' '}
                      {med.activeIngredient || 'Đang cập nhật'}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      {med.category && (
                        <span className="max-w-full truncate rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                          {med.category}
                        </span>
                      )}
                      {med.dosageForm && med.dosageForm !== med.category && (
                        <span className="max-w-full truncate rounded-md bg-slate-50 px-2 py-0.5 text-slate-500">
                          {med.dosageForm}
                        </span>
                      )}
                      {med.unit && <span className="text-slate-500">• {med.unit}</span>}
                    </div>

                    {med.price !== undefined && med.price !== null && (
                      <p className="pt-0.5 text-base font-bold text-teal-700">
                        {formatCurrency(med.price)}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                    {stockConfig ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={stockConfig.variant} className="whitespace-nowrap">
                          {stockConfig.label}
                        </Badge>
                        {filterBySelectedBranch && (
                          <span className="font-medium text-slate-500">
                            ({Number(med.quantityAvailable)} đơn vị)
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-500">
                        {med.totalBranches
                          ? `Còn hàng tại ${med.inStockBranches}/${med.totalBranches} chi nhánh`
                          : 'Xem tồn kho từng chi nhánh'}
                      </span>
                    )}

                    <Link
                      to={`/medicines/${med.id}`}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-teal-700 transition hover:text-teal-800"
                    >
                      Chi tiết
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
