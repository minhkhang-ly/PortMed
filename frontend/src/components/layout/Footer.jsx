import { Pill, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
              <Pill className="h-4 w-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">PortMed – QL03-W</p>
              <p className="text-xs text-slate-500">
                Hệ thống tra cứu thuốc & đặt giữ thuốc theo đơn tích hợp Chatbot AI
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 md:max-w-md">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Thông tin tra cứu trên PortMed chỉ mang tính tham khảo từ tờ hướng dẫn sử dụng. Luôn
              tham khảo ý kiến bác sĩ hoặc dược sĩ trước khi sử dụng thuốc.
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} PortMed Team – Môn Quản Lý Dự Án CNTT.
        </div>
      </div>
    </footer>
  );
}
