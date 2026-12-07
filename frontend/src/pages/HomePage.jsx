import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  FileUp,
  Sparkles,
  Pill,
  Building2,
  ArrowRight,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useBranch } from '../context/BranchContext';
import { medicineApi } from '../services/api';
import { MOCK_MEDICINES } from '../data/mockData';
import { Badge, EmptyState, LoadingSpinner } from '../components/common';
import { formatCurrency, getStockBadgeConfig } from '../utils/formatters';

function normalizeMedicineFromMock(med, branchId) {
  const stockEntry = branchId
    ? med.branchStocks?.find((s) => Number(s.branchId) === Number(branchId))
    : null;
  const totalAvailable = med.branchStocks?.reduce((sum, s) => sum + s.quantity, 0) ?? 0;
  const inStockBranches = med.branchStocks?.filter((s) => s.quantity > 0).length ?? 0;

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
    quantityAvailable: branchId ? (stockEntry?.quantity ?? 0) : totalAvailable,
    inStockBranches,
    totalBranches: med.branchStocks?.length ?? 0,
  };
}

export default function HomePage() {
  const { branches, selectedBranchId, selectedBranch, selectBranch } = useBranch();
  const [keyword, setKeyword] = useState('');
  const [filterBySelectedBranch, setFilterBySelectedBranch] = useState(true);
  const [rxFilter, setRxFilter] = useState('all'); // 'all' | 'rx' | 'otc'
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState('api'); // 'api' | 'mock'

  const activeBranchId = filterBySelectedBranch ? selectedBranchId : null;

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = { limit: 30 };
        if (keyword.trim()) params.q = keyword.trim();
        if (activeBranchId) params.branchId = activeBranchId;

        const res = await medicineApi.search(params);
        const list = res.data?.data;
        if (!cancelled && Array.isArray(list)) {
          setMedicines(list);
          setDataSource('api');
          setLoading(false);
          return;
        }
      } catch {
        // Fallback sang dữ liệu mẫu khi chưa bật Backend
      }

      if (!cancelled) {
        const q = keyword.trim().toLowerCase();
        const fallback = MOCK_MEDICINES.filter(
          (m) =>
            !q ||
            m.name.toLowerCase().includes(q) ||
            m.activeIngredient.toLowerCase().includes(q) ||
            (m.sku && m.sku.toLowerCase().includes(q))
        ).map((m) => normalizeMedicineFromMock(m, activeBranchId));
        setMedicines(fallback);
        setDataSource('mock');
        setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword, activeBranchId]);

  const displayedMedicines = useMemo(() => {
    if (rxFilter === 'rx') return medicines.filter((m) => m.requiresPrescription);
    if (rxFilter === 'otc') return medicines.filter((m) => !m.requiresPrescription);
    return medicines;
  }, [medicines, rxFilter]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-700 p-6 text-white shadow-md sm:p-8">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            Hệ thống nhà thuốc GPP tích hợp Chatbot AI tra cứu tờ HDSD
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Tra cứu thuốc & kiểm tra tồn kho theo chi nhánh
          </h1>
          <p className="text-sm text-teal-50 sm:text-base">
            Tìm nhanh theo tên thương mại hoặc hoạt chất, kiểm tra số lượng tồn kho tại từng chi
            nhánh PortMed và gửi ảnh đơn thuốc để đặt giữ trước khi đến quầy.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập tên thuốc hoặc hoạt chất (VD: Paracetamol, Amoxicillin, Metformin...)"
                className="w-full rounded-xl bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-teal-200"
              />
            </div>
            <Link
              to="/reservation"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <FileUp className="h-4 w-4" />
              Tải ảnh đơn thuốc
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Building2 className="h-4 w-4 text-teal-600" />
              <span>Chi nhánh:</span>
            </div>
            <select
              value={filterBySelectedBranch ? String(selectedBranchId || '') : 'all'}
              onChange={(e) => {
                if (e.target.value === 'all') {
                  setFilterBySelectedBranch(false);
                } else {
                  setFilterBySelectedBranch(true);
                  selectBranch(Number(e.target.value));
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            >
              <option value="all">Tất cả chi nhánh</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'otc', label: 'Không kê đơn (OTC)' },
              { id: 'rx', label: 'Thuốc kê đơn (Rx)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRxFilter(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  rxFilter === tab.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <span
              className={`ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                dataSource === 'api'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
              title={
                dataSource === 'api'
                  ? 'Đang kết nối trực tiếp Backend API'
                  : 'Backend chưa chạy — đang hiển thị dữ liệu mẫu'
              }
            >
              {dataSource === 'api' ? (
                <>
                  <Wifi className="h-3 w-3" /> API trực tiếp
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" /> Dữ liệu mẫu
                </>
              )}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Danh mục thuốc ({displayedMedicines.length})
            </h2>
            {filterBySelectedBranch && selectedBranch && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-teal-600" />
                Hiển thị tồn kho tại: <strong className="text-slate-700">{selectedBranch.name}</strong>
              </p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner label="Đang tải danh mục thuốc..." />
          </div>
        ) : displayedMedicines.length === 0 ? (
          <EmptyState
            icon={Pill}
            title="Không tìm thấy thuốc phù hợp"
            description="Thử tìm theo tên hoạt chất khác hoặc chuyển sang xem tất cả chi nhánh."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayedMedicines.map((med) => {
              const hasQuantity =
                med.quantityAvailable !== null && med.quantityAvailable !== undefined;
              const stockConfig = hasQuantity
                ? getStockBadgeConfig(Number(med.quantityAvailable))
                : null;

              return (
                <div
                  key={med.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow-md"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/medicines/${med.id}`}
                          className="font-semibold text-slate-900 hover:text-teal-700"
                        >
                          {med.name}
                        </Link>
                        {med.sku && (
                          <p className="text-[11px] font-mono text-slate-400">{med.sku}</p>
                        )}
                      </div>
                      {med.requiresPrescription ? (
                        <Badge variant="danger">Thuốc kê đơn</Badge>
                      ) : (
                        <Badge variant="info">OTC</Badge>
                      )}
                    </div>

                    <p className="text-xs text-slate-600">
                      <span className="font-medium text-slate-700">Hoạt chất:</span>{' '}
                      {med.activeIngredient}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {med.category && (
                        <span className="rounded bg-slate-100 px-2 py-0.5">{med.category}</span>
                      )}
                      {med.unit && <span>• {med.unit}</span>}
                    </div>

                    {med.price !== undefined && med.price !== null && (
                      <p className="text-base font-bold text-teal-700">
                        {formatCurrency(med.price)}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    {stockConfig ? (
                      <div className="flex items-center gap-1.5">
                        <Badge variant={stockConfig.variant}>{stockConfig.label}</Badge>
                        {filterBySelectedBranch && (
                          <span className="text-slate-500">({med.quantityAvailable})</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-500">Xem tồn kho chi nhánh</span>
                    )}

                    <Link
                      to={`/medicines/${med.id}`}
                      className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-800"
                    >
                      Chi tiết
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
