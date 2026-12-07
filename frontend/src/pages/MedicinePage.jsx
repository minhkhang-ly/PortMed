import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import apiClient, { apiError } from '../services/api';

export default function MedicinePage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get(`/medicines/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(({ data }) => setResult({ id, medicine: data.data }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ id, error: apiError(error, 'Không tải được thông tin thuốc.') });
      });
    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : null;
  const medicine = current?.medicine;
  const overview = medicine && [
    ['Hoạt chất', medicine.activeIngredient],
    ['Nhóm thuốc', medicine.category],
    ['Dạng bào chế', medicine.dosageForm],
    ['Hàm lượng', medicine.strength],
    ['Nhà sản xuất', medicine.manufacturer],
  ];

  return (
    <div className="space-y-5">
      <Link to={state?.search ? `/?${state.search}` : '/'} className="text-sm font-semibold text-primary-700 underline">
        Quay lại tra cứu
      </Link>
      {!current && <p role="status">Đang tải thông tin thuốc…</p>}
      {current?.error && <p role="alert" className="text-red-700">{current.error}</p>}
      {medicine && <>
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="text-2xl font-bold">{medicine.name}</h1>
          {medicine.requiresPrescription && <p className="text-sm font-medium text-rose-700">Thuốc kê đơn</p>}
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {overview.filter(([, value]) => value).map(([label, value]) => (
              <div key={label}>
                <dt className="font-semibold text-slate-800">{label}</dt>
                <dd className="text-slate-600">{value}</dd>
              </div>
            ))}
          </dl>
          {medicine.description && <p className="whitespace-pre-line text-sm text-slate-700">{medicine.description}</p>}
          {/^https:\/\//i.test(medicine.leafletUrl ?? '') && <a href={medicine.leafletUrl} target="_blank" rel="noreferrer"
            className="inline-block text-sm font-semibold text-primary-700 underline">
            Xem tờ hướng dẫn sử dụng
          </a>}
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Tồn kho theo chi nhánh</h2>
          {medicine.inventory.length === 0 ? <p className="text-sm text-slate-600">Chưa có thông tin tồn kho.</p> : (
            <ul className="divide-y divide-slate-200">
              {medicine.inventory.map((branch) => (
                <li className="flex flex-wrap justify-between gap-2 py-2 text-sm" key={branch.branchId}>
                  <span>{branch.branchName}</span>
                  <span className={branch.quantityAvailable > 0 ? 'font-medium text-emerald-700' : 'text-slate-700'}>
                    {branch.quantityAvailable > 0 ? `Còn ${branch.quantityAvailable} ${medicine.unit}` : 'Hết hàng'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </>}
    </div>
  );
}
