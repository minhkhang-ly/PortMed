import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import apiClient, { apiError } from '../services/api';

const pageSize = 12;
const inputClass = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-primary-600';
const secondaryButton = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50';

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const branchId = params.get('branchId') ?? '';
  const offset = Number(params.get('offset')) || 0;
  const [branches, setBranches] = useState(null);
  const [branchError, setBranchError] = useState('');
  const [result, setResult] = useState(null);
  const requestKey = JSON.stringify([q, branchId, offset]);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get('/branches', { signal: controller.signal })
      .then(({ data }) => setBranches(data.data))
      .catch((error) => {
        if (!controller.signal.aborted) setBranchError(apiError(error, 'Không tải được danh sách chi nhánh.'));
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get('/medicines', {
      params: { q, branchId: branchId || undefined, limit: pageSize + 1, offset },
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, rows: data.data });
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ key: requestKey, error: apiError(error, 'Không tải được danh mục thuốc.') });
    });
    return () => controller.abort();
  }, [q, branchId, offset, requestKey]);

  function search(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    const keyword = values.get('q').trim();
    if (keyword) next.set('q', keyword);
    if (values.get('branchId')) next.set('branchId', values.get('branchId'));
    setParams(next);
  }

  function turnPage(nextOffset) {
    const next = new URLSearchParams(params);
    if (nextOffset) next.set('offset', nextOffset);
    else next.delete('offset');
    setParams(next);
  }

  const current = result?.key === requestKey ? result : null;
  const medicines = current?.rows ?? [];
  const branchName = branches?.find((branch) => branch.id === branchId)?.name;

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-primary-700 to-teal-800 p-6 text-white shadow-md sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Tra cứu thuốc và tồn kho</h1>
        <form onSubmit={search} className="mt-5 grid items-end gap-3 sm:grid-cols-[2fr_1fr_auto]" key={JSON.stringify([q, branchId])}>
          <label className="grid gap-1 text-sm font-medium">
            Tên thuốc, hoạt chất hoặc nhóm thuốc
            <input name="q" defaultValue={q} placeholder="Nhập từ khóa" maxLength={200} className={inputClass} />
          </label>
          <div className="grid gap-1 text-sm font-medium">
            <label htmlFor="catalog-branch">Chi nhánh</label>
            <select id="catalog-branch" name="branchId" defaultValue={branchId} className={inputClass}>
              <option value="">Tất cả chi nhánh</option>
              {branchId && !branchName && <option value={branchId}>Chi nhánh #{branchId}</option>}
              {(branches ?? []).map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
          </div>
          <button className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 font-semibold hover:bg-slate-800">
            <Search aria-hidden="true" className="h-4 w-4" /> Tìm thuốc
          </button>
        </form>
        {branchError && <p role="alert" className="mt-3 text-sm">{branchError}</p>}
      </section>

      <section aria-labelledby="catalog-title" className="space-y-4">
        <h2 id="catalog-title" className="text-xl font-semibold text-slate-900">
          {branchName ? `Danh mục tại ${branchName}` : 'Danh mục thuốc'}
        </h2>
        {!current && <p role="status" className="text-slate-600">Đang tải danh mục…</p>}
        {current?.error && <p role="alert" className="text-red-700">{current.error}</p>}
        {current?.rows?.length === 0 && <p role="status" className="text-slate-600">Không tìm thấy thuốc phù hợp.</p>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.slice(0, pageSize).map((medicine) => (
            <article key={medicine.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <h3 className="font-semibold text-slate-900">{medicine.name}</h3>
                <p className="mt-1 text-sm text-slate-600">Hoạt chất: {medicine.activeIngredient}</p>
                {medicine.category && <p className="text-sm text-slate-600">{medicine.category}</p>}
              </div>
              {medicine.requiresPrescription && <p className="text-sm font-medium text-rose-700">Thuốc kê đơn</p>}
              {branchId && <p className={medicine.quantityAvailable > 0 ? 'text-sm text-emerald-700' : 'text-sm text-slate-700'}>
                {medicine.quantityAvailable > 0 ? `Còn ${medicine.quantityAvailable} ${medicine.unit}` : 'Hết hàng'}
              </p>}
              <Link to={`/medicines/${medicine.id}`} state={{ search: params.toString() }}
                aria-label={`Xem chi tiết ${medicine.name}`} className="mt-auto text-sm font-semibold text-primary-700 underline">
                Xem chi tiết và tồn kho
              </Link>
            </article>
          ))}
        </div>

        {(offset > 0 || medicines.length > pageSize) && (
          <nav aria-label="Trang kết quả" className="flex gap-3">
            {offset > 0 && <button onClick={() => turnPage(Math.max(0, offset - pageSize))} className={secondaryButton}>
              Trang trước
            </button>}
            {medicines.length > pageSize && <button onClick={() => turnPage(offset + pageSize)} className={secondaryButton}>
              Trang sau
            </button>}
          </nav>
        )}
      </section>
    </div>
  );
}
