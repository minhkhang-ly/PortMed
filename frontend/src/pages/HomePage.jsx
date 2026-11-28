import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, CheckCircle2, FileUp, Sparkles } from 'lucide-react';

const SAMPLE_MEDICINES = [
  {
    id: 1,
    name: 'Paracetamol 500mg',
    activeIngredient: 'Paracetamol',
    category: 'Giảm đau, hạ sốt',
    requiresPrescription: false,
    branchStock: 'Còn hàng tại 3/3 chi nhánh',
  },
  {
    id: 2,
    name: 'Augmentin 1g',
    activeIngredient: 'Amoxicillin + Clavulanic acid',
    category: 'Kháng sinh (Thuốc kê đơn)',
    requiresPrescription: true,
    branchStock: 'Còn hàng tại 2/3 chi nhánh',
  },
  {
    id: 3,
    name: 'Metformin 850mg',
    activeIngredient: 'Metformin HCl',
    category: 'Điều trị đái tháo đường',
    requiresPrescription: true,
    branchStock: 'Còn hàng tại 3/3 chi nhánh',
  },
];

export default function HomePage() {
  const [keyword, setKeyword] = useState('');

  const filtered = SAMPLE_MEDICINES.filter(
    (item) =>
      item.name.toLowerCase().includes(keyword.toLowerCase()) ||
      item.activeIngredient.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-primary-600 to-teal-700 p-8 text-white shadow-md">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            Tích hợp Chatbot AI tra cứu tờ hướng dẫn sử dụng
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tra cứu thuốc & kiểm tra tồn kho theo chi nhánh
          </h1>
          <p className="text-sm text-primary-50 sm:text-base">
            Tìm nhanh thuốc theo tên thương mại hoặc hoạt chất, kiểm tra tồn kho thời gian thực tại
            các chi nhánh nhà thuốc PortMed và đặt giữ thuốc theo đơn dễ dàng.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập tên thuốc hoặc hoạt chất (VD: Paracetamol, Amoxicillin...)"
                className="w-full rounded-xl bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 shadow-sm outline-none focus:ring-2 focus:ring-primary-100"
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

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            Danh mục thuốc mẫu (Placeholder)
          </h2>
          <span className="text-xs text-slate-500">Dữ liệu sẽ được kết nối từ GET /api/medicines</span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {filtered.map((med) => (
            <div
              key={med.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-primary-500/40"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{med.name}</h3>
                  {med.requiresPrescription && (
                    <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
                      Thuốc kê đơn
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">Hoạt chất: {med.activeIngredient}</p>
                <p className="text-xs text-slate-600">{med.category}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {med.branchStock}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  Xem chi nhánh
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
