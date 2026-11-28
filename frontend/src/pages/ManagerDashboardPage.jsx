import { Building2, PackageCheck, AlertTriangle, TrendingUp } from 'lucide-react';

const MOCK_BRANCH_REPORT = [
  { branch: 'Chi nhánh Quận 1', skuCount: 420, lowStock: 5, reservationsToday: 24 },
  { branch: 'Chi nhánh Quận 3', skuCount: 385, lowStock: 9, reservationsToday: 18 },
  { branch: 'Chi nhánh Thủ Đức', skuCount: 410, lowStock: 3, reservationsToday: 21 },
];

export default function ManagerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard Quản lý – Tồn kho chi nhánh & Báo cáo
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Theo dõi tồn kho thuốc theo từng chi nhánh, cảnh báo sắp hết hàng và thống kê hiệu suất
          xử lý đơn đặt giữ thuốc.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Tổng chi nhánh</span>
            <Building2 className="h-4 w-4 text-primary-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">03</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Tổng mã thuốc quản lý</span>
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">1,215</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Cảnh báo sắp hết hàng</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600">17</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Đơn đặt giữ hôm nay</span>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">63</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="font-semibold text-slate-900">Tổng quan tồn kho theo chi nhánh (Skeleton)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Chi nhánh</th>
                <th className="px-5 py-3">Số SKU đang kinh doanh</th>
                <th className="px-5 py-3">Thuốc dưới ngưỡng tồn</th>
                <th className="px-5 py-3">Đơn đặt giữ hôm nay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_BRANCH_REPORT.map((row) => (
                <tr key={row.branch}>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{row.branch}</td>
                  <td className="px-5 py-3.5">{row.skuCount}</td>
                  <td className="px-5 py-3.5 font-medium text-amber-600">{row.lowStock}</td>
                  <td className="px-5 py-3.5 text-slate-700">{row.reservationsToday}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
