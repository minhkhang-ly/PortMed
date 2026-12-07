import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';

export default function TableWrapper({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'Chưa có dữ liệu',
  emptyDescription = 'Không tìm thấy bản ghi phù hợp.',
  renderRow,
}) {
  if (loading) {
    return (
      <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
        <LoadingSpinner label="Đang tải dữ liệu..." />
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {data.map((row, index) => renderRow(row, index))}
        </tbody>
      </table>
    </div>
  );
}
