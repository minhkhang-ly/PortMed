import { Link, useParams } from 'react-router-dom';
import { Button, Card } from '../components/common';

export default function MedicineDetailPage() {
  const { id } = useParams();

  return (
    <div className="mx-auto max-w-3xl">
      <Card
        title={`Chi tiết thuốc #${id}`}
        subtitle="Khung trang dự phòng cho Tuần 3–6 (Thông tin HDSD & Nhắc mua lại thuốc)"
        actions={
          <Link to="/">
            <Button variant="secondary" size="sm">
              Quay lại tra cứu
            </Button>
          </Link>
        }
      >
        <p className="text-sm text-slate-600">
          Trang này sẽ hiển thị thông tin chi tiết hoạt chất, tờ hướng dẫn sử dụng và tồn kho từng chi nhánh khi kết nối API Backend ở Tuần 3.
        </p>
      </Card>
    </div>
  );
}
