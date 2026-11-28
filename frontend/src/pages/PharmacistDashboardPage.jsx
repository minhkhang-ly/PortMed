import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react';

const MOCK_PRESCRIPTIONS = [
  {
    code: 'RX-2026-001',
    customer: 'Trần Thị B',
    branch: 'Chi nhánh Quận 1',
    submittedAt: '10 phút trước',
    status: 'Chờ duyệt',
  },
  {
    code: 'RX-2026-002',
    customer: 'Lê Văn C',
    branch: 'Chi nhánh Thủ Đức',
    submittedAt: '25 phút trước',
    status: 'Đã giữ tồn kho',
  },
];

export default function PharmacistDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Dược sĩ – Duyệt đơn thuốc</h1>
        <p className="mt-1 text-sm text-slate-600">
          Xem ảnh đơn thuốc khách hàng gửi lên, kiểm tra tính hợp lệ, xác nhận/từ chối đơn và thực
          hiện giữ tồn kho tại chi nhánh.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Đơn chờ xác nhận</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">08</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Đã giữ tồn kho hôm nay</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">15</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Đơn từ chối / cần bổ sung</p>
          <p className="mt-1 text-2xl font-bold text-rose-600">02</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="font-semibold text-slate-900">Danh sách đơn đặt giữ (Skeleton)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Mã đơn</th>
                <th className="px-5 py-3">Khách hàng</th>
                <th className="px-5 py-3">Chi nhánh</th>
                <th className="px-5 py-3">Thời gian</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_PRESCRIPTIONS.map((rx) => (
                <tr key={rx.code}>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{rx.code}</td>
                  <td className="px-5 py-3.5">{rx.customer}</td>
                  <td className="px-5 py-3.5 text-slate-600">{rx.branch}</td>
                  <td className="px-5 py-3.5 text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {rx.submittedAt}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      {rx.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Xem ảnh
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        Duyệt
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Từ chối
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
