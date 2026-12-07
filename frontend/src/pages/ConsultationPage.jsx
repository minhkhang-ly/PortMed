import { Link } from 'react-router-dom';
import { Button, Card } from '../components/common';

export default function ConsultationPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Card
        title="Tư vấn trực tuyến cùng Dược sĩ"
        subtitle="Khung trang dự phòng cho Tuần 6 (Chat trực tiếp khách hàng – dược sĩ)"
        actions={
          <Link to="/">
            <Button variant="secondary" size="sm">
              Về trang chủ
            </Button>
          </Link>
        }
      >
        <p className="text-sm text-slate-600">
          Kênh chat tư vấn trực tuyến với dược sĩ phụ trách chi nhánh sẽ được tích hợp tại đây ở Giai đoạn 3 (Tuần 6).
        </p>
      </Card>
    </div>
  );
}
