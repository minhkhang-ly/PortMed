import { UploadCloud, MapPin, Phone, User } from 'lucide-react';

export default function ReservationPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tải ảnh đơn thuốc & Đặt giữ thuốc</h1>
        <p className="mt-1 text-sm text-slate-600">
          Gửi hình ảnh đơn thuốc của bác sĩ và chọn chi nhánh nhận hàng. Dược sĩ PortMed sẽ kiểm
          tra tồn kho, xác nhận đơn và gửi thông báo khi thuốc đã sẵn sàng.
        </p>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <User className="h-4 w-4 text-slate-400" />
              Họ và tên khách hàng
            </label>
            <input
              type="text"
              placeholder="Nguyễn Văn A"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <Phone className="h-4 w-4 text-slate-400" />
              Số điện thoại nhận thông báo
            </label>
            <input
              type="tel"
              placeholder="0901 234 567"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
            <MapPin className="h-4 w-4 text-slate-400" />
            Chi nhánh nhà thuốc nhận hàng
          </label>
          <select className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500">
            <option>PortMed Chi nhánh Quận 1 – TP.HCM</option>
            <option>PortMed Chi nhánh Quận 3 – TP.HCM</option>
            <option>PortMed Chi nhánh Thủ Đức – TP.HCM</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Hình ảnh đơn thuốc (JPG, PNG)
          </label>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <UploadCloud className="h-10 w-10 text-primary-600" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Kéo thả hoặc chọn ảnh đơn thuốc để tải lên
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Placeholder – sẽ kết nối endpoint POST /api/prescriptions (multipart/form-data)
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
        >
          Gửi yêu cầu đặt giữ thuốc
        </button>
      </form>
    </div>
  );
}
