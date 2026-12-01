import { Link } from 'react-router-dom';
import { Button } from '../components/common';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-bold text-teal-600">404</p>
      <h1 className="mt-3 text-xl font-semibold text-slate-900">
        Không tìm thấy trang
      </h1>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <Link to="/" className="mt-5">
        <Button>Quay về trang chủ</Button>
      </Link>
    </div>
  );
}
