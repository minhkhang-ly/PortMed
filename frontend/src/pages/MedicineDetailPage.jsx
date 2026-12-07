import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  Building2,
  FileText,
  FileUp,
  Pill,
  ShieldAlert,
} from 'lucide-react';
import { medicineApi } from '../services/api';
import { MOCK_BRANCHES, MOCK_MEDICINES } from '../data/mockData';
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../components/common';
import { formatCurrency, getStockBadgeConfig } from '../utils/formatters';

function getMockMedicineDetail(id) {
  const med = MOCK_MEDICINES.find((m) => String(m.id) === String(id));
  if (!med) return null;
  return {
    ...med,
    requiresPrescription: Boolean(med.requiresPrescription ?? med.isPrescription),
    inventory: (med.branchStocks || []).map((s) => {
      const branch = MOCK_BRANCHES.find((b) => b.id === s.branchId);
      return {
        branchId: s.branchId,
        branchName: branch?.name || `Chi nhánh #${s.branchId}`,
        address: branch?.address || '',
        quantityAvailable: s.quantity,
      };
    }),
  };
}

export default function MedicineDetailPage() {
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    medicineApi
      .getById(id)
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (data) {
          setMedicine(data);
        } else {
          setNotFound(true);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 404) {
          setNotFound(true);
          return;
        }
        const mock = getMockMedicineDetail(id);
        if (mock) setMedicine(mock);
        else setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner label="Đang tải thông tin chi tiết thuốc..." />
      </div>
    );
  }

  if (notFound || !medicine) {
    return (
      <div className="mx-auto max-w-2xl py-10">
        <EmptyState
          icon={Pill}
          title="Không tìm thấy thông tin thuốc"
          description={`Mã thuốc #${id} không tồn tại hoặc đã ngừng kinh doanh.`}
          action={
            <Link to="/">
              <Button variant="secondary" size="sm">
                Quay lại trang tra cứu
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const inventory = Array.isArray(medicine.inventory) ? medicine.inventory : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh mục tra cứu
        </Link>
        <Link to="/reservation">
          <Button size="sm">
            <FileUp className="mr-1.5 h-4 w-4" />
            Đặt giữ thuốc theo đơn
          </Button>
        </Link>
      </div>

      <Card>
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{medicine.name}</h1>
                {medicine.requiresPrescription ? (
                  <Badge variant="danger">Thuốc kê đơn (Rx)</Badge>
                ) : (
                  <Badge variant="info">Không kê đơn (OTC)</Badge>
                )}
              </div>
              {medicine.sku && (
                <p className="mt-1 text-xs font-mono text-slate-400">Mã SKU: {medicine.sku}</p>
              )}
            </div>

            {medicine.price !== undefined && medicine.price !== null && (
              <div className="text-right">
                <p className="text-xs text-slate-500">Giá tham khảo</p>
                <p className="text-2xl font-bold text-teal-700">
                  {formatCurrency(medicine.price)}
                </p>
              </div>
            )}
          </div>

          {medicine.requiresPrescription && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p>
                <strong>Lưu ý quy định GPP:</strong> Đây là thuốc bán theo đơn. Quý khách vui lòng
                tải ảnh đơn thuốc hợp lệ để Dược sĩ xác nhận trước khi đến nhận tại chi nhánh.
              </p>
            </div>
          )}

          <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Hoạt chất chính</dt>
              <dd className="mt-0.5 font-medium text-slate-900">{medicine.activeIngredient}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Nhóm thuốc</dt>
              <dd className="mt-0.5 text-slate-800">{medicine.category || 'Đang cập nhật'}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Dạng bào chế & Hàm lượng</dt>
              <dd className="mt-0.5 text-slate-800">
                {[medicine.dosageForm, medicine.strength].filter(Boolean).join(' • ') ||
                  'Đang cập nhật'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Nhà sản xuất / Quy cách</dt>
              <dd className="mt-0.5 text-slate-800">
                {[medicine.manufacturer, medicine.unit].filter(Boolean).join(' • ') ||
                  'Đang cập nhật'}
              </dd>
            </div>
          </dl>

          {medicine.description && (
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">Thông tin mô tả</h2>
              <p className="text-sm leading-relaxed text-slate-600">{medicine.description}</p>
            </div>
          )}

          {medicine.leafletUrl && (
            <div>
              <a
                href={medicine.leafletUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
              >
                <FileText className="h-4 w-4" />
                Xem tờ hướng dẫn sử dụng (HDSD)
              </a>
            </div>
          )}
        </div>
      </Card>

      <Card
        title="Tình trạng tồn kho theo từng chi nhánh"
        subtitle="Số lượng khả dụng cập nhật từ hệ thống nhà thuốc PortMed"
      >
        {inventory.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Hiện chưa có dữ liệu tồn kho tại các chi nhánh.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {inventory.map((item) => {
              const qty = Number(item.quantityAvailable ?? 0);
              const badge = getStockBadgeConfig(qty);
              return (
                <div
                  key={item.branchId}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.branchName}</p>
                      {item.address && <p className="text-xs text-slate-500">{item.address}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-800">{qty} đơn vị</span>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
