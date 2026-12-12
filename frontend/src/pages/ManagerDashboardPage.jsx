import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  PackageCheck,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  BarChart3,
  Package,
} from 'lucide-react';
import { reportApi } from '../services/api';
import { Badge, Card } from '../components/common';

const DEMO_PERIOD_REPORTS = {
  day: [
    {
      branchId: 3,
      code: 'PM-Q1',
      branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 24,
      completed: 21,
      rejected: 1,
      completionRate: 87.5,
      lowStockItems: [
        { sku: 'MED-OMEP-20', name: 'Losec MUPS 20mg', available: 0, threshold: 10 },
      ],
    },
    {
      branchId: 4,
      code: 'PM-TD',
      branchName: 'PortMed Thủ Đức - Võ Văn Ngân',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 18,
      completed: 16,
      rejected: 1,
      completionRate: 88.9,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 8, threshold: 10 },
      ],
    },
    {
      branchId: 5,
      code: 'PM-BT',
      branchName: 'PortMed Bình Thạnh - Điện Biên Phủ',
      skuCount: 6,
      lowStock: 4,
      reservationCount: 21,
      completed: 18,
      rejected: 2,
      completionRate: 85.7,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 0, threshold: 10 },
        { sku: 'MED-AMLO-5', name: 'Amlodipin 5mg', available: 5, threshold: 10 },
        { sku: 'MED-AUGM-625', name: 'Augmentin 625mg', available: 6, threshold: 10 },
        { sku: 'MED-EFFE-500', name: 'Efferalgan 500mg', available: 9, threshold: 10 },
      ],
    },
  ],
  week: [
    {
      branchId: 3,
      code: 'PM-Q1',
      branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 142,
      completed: 129,
      rejected: 6,
      completionRate: 90.8,
      lowStockItems: [
        { sku: 'MED-OMEP-20', name: 'Losec MUPS 20mg', available: 0, threshold: 10 },
      ],
    },
    {
      branchId: 4,
      code: 'PM-TD',
      branchName: 'PortMed Thủ Đức - Võ Văn Ngân',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 118,
      completed: 104,
      rejected: 7,
      completionRate: 88.1,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 8, threshold: 10 },
      ],
    },
    {
      branchId: 5,
      code: 'PM-BT',
      branchName: 'PortMed Bình Thạnh - Điện Biên Phủ',
      skuCount: 6,
      lowStock: 4,
      reservationCount: 126,
      completed: 109,
      rejected: 9,
      completionRate: 86.5,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 0, threshold: 10 },
        { sku: 'MED-AMLO-5', name: 'Amlodipin 5mg', available: 5, threshold: 10 },
        { sku: 'MED-AUGM-625', name: 'Augmentin 625mg', available: 6, threshold: 10 },
        { sku: 'MED-EFFE-500', name: 'Efferalgan 500mg', available: 9, threshold: 10 },
      ],
    },
  ],
  month: [
    {
      branchId: 3,
      code: 'PM-Q1',
      branchName: 'PortMed Quận 1 - Nguyễn Thị Minh Khai',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 584,
      completed: 536,
      rejected: 22,
      completionRate: 91.8,
      lowStockItems: [
        { sku: 'MED-OMEP-20', name: 'Losec MUPS 20mg', available: 0, threshold: 10 },
      ],
    },
    {
      branchId: 4,
      code: 'PM-TD',
      branchName: 'PortMed Thủ Đức - Võ Văn Ngân',
      skuCount: 6,
      lowStock: 1,
      reservationCount: 472,
      completed: 421,
      rejected: 24,
      completionRate: 89.2,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 8, threshold: 10 },
      ],
    },
    {
      branchId: 5,
      code: 'PM-BT',
      branchName: 'PortMed Bình Thạnh - Điện Biên Phủ',
      skuCount: 6,
      lowStock: 4,
      reservationCount: 509,
      completed: 446,
      rejected: 31,
      completionRate: 87.6,
      lowStockItems: [
        { sku: 'MED-PARA-500', name: 'Panadol Extra 500mg', available: 0, threshold: 10 },
        { sku: 'MED-AMLO-5', name: 'Amlodipin 5mg', available: 5, threshold: 10 },
        { sku: 'MED-AUGM-625', name: 'Augmentin 625mg', available: 6, threshold: 10 },
        { sku: 'MED-EFFE-500', name: 'Efferalgan 500mg', available: 9, threshold: 10 },
      ],
    },
  ],
};

const PERIOD_LABELS = {
  day: 'Hôm nay',
  week: 'Tuần này',
  month: 'Tháng này',
};

export default function ManagerDashboardPage() {
  const [period, setPeriod] = useState('day');
  const [rows, setRows] = useState(DEMO_PERIOD_REPORTS.day);
  const [selectedBranchId, setSelectedBranchId] = useState(DEMO_PERIOD_REPORTS.day[2].branchId);
  const [dataSource, setDataSource] = useState('demo');

  useEffect(() => {
    const token = localStorage.getItem('portmed_token');
    if (!token || token.startsWith('mock-token-')) {
      setRows(DEMO_PERIOD_REPORTS[period]);
      setDataSource('demo');
      return;
    }

    let cancelled = false;
    reportApi
      .getBranchReports({ period })
      .then((res) => {
        if (cancelled) return;
        const list = res.data?.data;
        if (Array.isArray(list) && list.length > 0) {
          setRows(list);
          setSelectedBranchId(list[0].branchId);
          setDataSource('api');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRows(DEMO_PERIOD_REPORTS[period]);
          setDataSource('demo');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [period]);

  const totals = useMemo(() => {
    const totalBranches = rows.length;
    const totalSku = rows.reduce((sum, r) => sum + Number(r.skuCount || 0), 0);
    const totalLowStock = rows.reduce((sum, r) => sum + Number(r.lowStock || 0), 0);
    const totalReservations = rows.reduce((sum, r) => sum + Number(r.reservationCount || 0), 0);
    const totalCompleted = rows.reduce((sum, r) => sum + Number(r.completed || 0), 0);
    const avgCompletion = totalReservations
      ? ((totalCompleted / totalReservations) * 100).toFixed(1)
      : '0.0';
    return {
      totalBranches,
      totalSku,
      totalLowStock,
      totalReservations,
      totalCompleted,
      avgCompletion,
    };
  }, [rows]);

  const maxReservations = useMemo(
    () => Math.max(1, ...rows.map((r) => Number(r.reservationCount || 0))),
    [rows]
  );

  const selectedBranch = useMemo(
    () => rows.find((r) => String(r.branchId) === String(selectedBranchId)) || rows[0] || null,
    [rows, selectedBranchId]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Dashboard Quản lý – Tồn kho &amp; Báo cáo chuỗi
            </h1>
            <Badge variant={dataSource === 'api' ? 'success' : 'teal'}>
              {dataSource === 'api' ? 'Dữ liệu API trực tiếp' : 'Báo cáo chuỗi PortMed'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi tồn kho thuốc theo từng chi nhánh, cảnh báo sắp hết hàng và hiệu suất hoàn
            thành đơn đặt giữ.
          </p>
        </div>

        {/* Bộ lọc kỳ báo cáo */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 shadow-sm sm:self-auto">
          {['day', 'week', 'month'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                period === key
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {PERIOD_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Thẻ KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Chi nhánh hoạt động</span>
            <Building2 className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {String(totals.totalBranches).padStart(2, '0')}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Chuỗi nhà thuốc GPP TP.HCM</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Lượt quản lý SKU tồn kho</span>
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totals.totalSku}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Đồng bộ tồn kho theo chi nhánh</p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Cảnh báo dưới ngưỡng tồn</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">{totals.totalLowStock}</p>
          <p className="mt-0.5 text-[11px] text-amber-700">Mặt hàng ≤ 10 đơn vị cần nhập thêm</p>
        </div>

        <div className="rounded-xl border border-teal-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Đơn đặt giữ ({PERIOD_LABELS[period]})</span>
            <TrendingUp className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-2xl font-bold text-slate-900">{totals.totalReservations}</p>
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {totals.avgCompletion}% hoàn thành
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Hoàn tất giao tại quầy: {totals.totalCompleted} đơn
          </p>
        </div>
      </div>

      {/* Biểu đồ so sánh đơn đặt giữ & Cảnh báo sắp hết theo chi nhánh */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card
          title="Biểu đồ đơn đặt giữ & tỷ lệ hoàn thành"
          subtitle={`Kỳ báo cáo: ${PERIOD_LABELS[period]}`}
          className="lg:col-span-7"
        >
          <div className="space-y-4">
            {rows.map((row) => {
              const barWidth = Math.round((Number(row.reservationCount || 0) / maxReservations) * 100);
              return (
                <div key={row.branchId} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800">{row.branchName}</span>
                    <span className="text-slate-600">
                      <strong className="text-slate-900">{row.reservationCount}</strong> đơn • Hoàn
                      thành <strong className="text-emerald-700">{row.completionRate}%</strong>
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.max(8, barWidth)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Đã giao: {row.completed}</span>
                    <span>Từ chối: {row.rejected}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          title="Cảnh báo sắp hết hàng theo chi nhánh"
          subtitle="Chọn 1 chi nhánh ở bảng dưới để xem chi tiết mặt hàng cần bổ sung"
          className="lg:col-span-5"
        >
          {selectedBranch ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="font-semibold text-slate-800">{selectedBranch.branchName}</span>
                <Badge variant={selectedBranch.lowStock > 0 ? 'warning' : 'success'}>
                  {selectedBranch.lowStock} cảnh báo
                </Badge>
              </div>

              {selectedBranch.lowStockItems?.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {selectedBranch.lowStockItems.map((item) => (
                    <div
                      key={item.sku}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{item.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">{item.sku}</p>
                      </div>
                      <Badge variant={item.available === 0 ? 'danger' : 'warning'}>
                        {item.available === 0 ? 'Hết hàng (0)' : `Còn ${item.available}/${item.threshold}`}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                  <Package className="h-4 w-4 shrink-0" />
                  Tất cả mặt hàng tại chi nhánh này đang trên ngưỡng an toàn.
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </div>

      {/* Bảng tổng quan tồn kho & hiệu suất chi nhánh */}
      <Card
        title="Bảng tổng hợp chi nhánh"
        subtitle="Bấm vào một dòng chi nhánh để xem danh sách thuốc sắp hết ở khung cảnh báo phía trên"
        actions={<BarChart3 className="h-4 w-4 text-teal-600" />}
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Chi nhánh</th>
                <th className="px-5 py-3">SKU đang quản lý</th>
                <th className="px-5 py-3">Dưới ngưỡng tồn</th>
                <th className="px-5 py-3">Đơn đặt giữ ({PERIOD_LABELS[period]})</th>
                <th className="px-5 py-3">Đã hoàn thành</th>
                <th className="px-5 py-3 text-right">Tỷ lệ hoàn thành</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => {
                const isSelected = String(row.branchId) === String(selectedBranch?.branchId);
                return (
                  <tr
                    key={row.branchId}
                    onClick={() => setSelectedBranchId(row.branchId)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{row.branchName}</span>
                        {isSelected && <Badge variant="teal">Đang xem</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">{row.skuCount}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={row.lowStock > 2 ? 'danger' : row.lowStock > 0 ? 'warning' : 'success'}>
                        {row.lowStock} mặt hàng
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {row.reservationCount}
                    </td>
                    <td className="px-5 py-3.5 text-emerald-700">{row.completed}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-teal-700">
                      {row.completionRate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
