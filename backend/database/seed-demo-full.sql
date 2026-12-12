-- =============================================================================
-- PortMed Demo Seed Data (MySQL 8.0+)
-- Đồng bộ với frontend/src/data/mockData.js và docs/drug-leaflets/*.md
-- Dùng để chạy Demo Fullstack & quay Video Demo mượt, không lỗi
-- =============================================================================

USE portmed_db;

-- 1. Chi nhánh nhà thuốc chuẩn GPP (3 chi nhánh tại TP.HCM)
INSERT INTO branches (code, name, address, phone, open_hours, is_active) VALUES
  ('PM-Q1', 'PortMed Quận 1 - Nguyễn Thị Minh Khai', '128 Nguyễn Thị Minh Khai, P. Võ Thị Sáu, Q.3, TP.HCM', '02838221001', '07:00 - 22:00', 1),
  ('PM-TD', 'PortMed Thủ Đức - Võ Văn Ngân', '245 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM', '02838962002', '07:00 - 22:00', 1),
  ('PM-BT', 'PortMed Bình Thạnh - Điện Biên Phủ', '412 Điện Biên Phủ, P. 25, Q. Bình Thạnh, TP.HCM', '02835123003', '07:00 - 21:30', 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  address = VALUES(address),
  phone = VALUES(phone),
  open_hours = VALUES(open_hours),
  is_active = VALUES(is_active);

-- 2. Danh mục thuốc mẫu (khớp bộ tờ HDSD RAG & giao diện Frontend)
INSERT INTO medicines (
  sku, name, active_ingredient, category, dosage_form, strength,
  manufacturer, unit, price, requires_prescription, leaflet_url, description
) VALUES
  ('MED-PARA-500', 'Panadol Extra 500mg', 'Paracetamol 500mg, Caffeine 65mg', 'Giảm đau - Hạ sốt', 'Viên nén bao phim', '500mg / 65mg',
   'GSK', 'Hộp 180 viên', 215000.00, 0, 'docs/drug-leaflets/panadol-extra.md',
   'Giảm đau nhẹ đến vừa và hạ sốt. Lưu ý không dùng quá 4g Paracetamol/ngày.'),
  ('MED-EFFE-500', 'Efferalgan 500mg', 'Paracetamol 500mg', 'Giảm đau - Hạ sốt', 'Viên nén sủi bọt', '500mg',
   'UPSA SAS', 'Hộp 16 viên', 52000.00, 0, 'docs/drug-leaflets/efferalgan-500mg.md',
   'Viên sủi giảm đau, hạ sốt nhanh. Hòa tan hoàn toàn trong 1 ly nước trước khi uống.'),
  ('MED-AUGM-625', 'Augmentin 625mg', 'Amoxicillin 500mg, Acid Clavulanic 125mg', 'Kháng sinh kê đơn', 'Viên nén bao phim', '625mg',
   'GSK', 'Hộp 14 viên', 185000.00, 1, 'docs/drug-leaflets/augmentin-625mg.md',
   'Kháng sinh phổ rộng điều trị nhiễm khuẩn theo chỉ định của bác sĩ (Thuốc kê đơn Rx).'),
  ('MED-AMLO-5', 'Amlodipin 5mg', 'Amlodipine besylate 5mg', 'Tim mạch - Huyết áp', 'Viên nén', '5mg',
   'STADA', 'Hộp 30 viên', 65000.00, 1, 'docs/drug-leaflets/amlodipin-5mg.md',
   'Thuốc điều trị tăng huyết áp và đau thắt ngực dùng dài ngày theo đơn bác sĩ (Rx).'),
  ('MED-ORES-245', 'Oresol 245', 'Glucose khan, Natri clorid, Kali clorid, Natri citrat', 'Bù nước & Điện giải', 'Gói bột pha uống', '245 mOsm/L',
   'DHG Pharma', 'Hộp 20 gói', 38000.00, 0, 'docs/drug-leaflets/oresol.md',
   'Bù nước và chất điện giải trong tiêu chảy cấp hoặc sốt cao. Pha đúng thể tích nước ghi trên gói.'),
  ('MED-OMEP-20', 'Losec MUPS 20mg', 'Omeprazole 20mg', 'Tiêu hóa - Dạ dày', 'Viên nén kháng dịch vị', '20mg',
   'AstraZeneca', 'Hộp 14 viên', 162000.00, 1, NULL,
   'Thuốc ức chế bơm proton điều trị trào ngược dạ dày thực quản và loét dạ dày (Rx).')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  active_ingredient = VALUES(active_ingredient),
  category = VALUES(category),
  price = VALUES(price),
  requires_prescription = VALUES(requires_prescription),
  leaflet_url = VALUES(leaflet_url),
  description = VALUES(description);

-- 3. Tồn kho theo từng chi nhánh (có đủ trạng thái: Còn hàng / Sắp hết <= 10 / Hết hàng = 0)
INSERT INTO branch_inventory (branch_id, medicine_id, quantity_available, quantity_reserved, reorder_threshold)
SELECT b.id, m.id,
  CASE
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-PARA-500' THEN 42
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-PARA-500' THEN 8
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-PARA-500' THEN 0
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-EFFE-500' THEN 35
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-EFFE-500' THEN 24
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-EFFE-500' THEN 9
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AUGM-625' THEN 19
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-AUGM-625' THEN 25
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-AUGM-625' THEN 6
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AMLO-5'   THEN 28
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-AMLO-5'   THEN 14
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-AMLO-5'   THEN 5
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-ORES-245' THEN 60
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-ORES-245' THEN 40
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-ORES-245' THEN 18
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-OMEP-20'  THEN 0
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-OMEP-20'  THEN 15
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-OMEP-20'  THEN 30
    ELSE 10
  END AS quantity_available,
  0 AS quantity_reserved,
  10 AS reorder_threshold
FROM branches b
CROSS JOIN medicines m
WHERE b.code IN ('PM-Q1', 'PM-TD', 'PM-BT')
  AND m.sku IN ('MED-PARA-500', 'MED-EFFE-500', 'MED-AUGM-625', 'MED-AMLO-5', 'MED-ORES-245', 'MED-OMEP-20')
ON DUPLICATE KEY UPDATE
  quantity_available = VALUES(quantity_available),
  reorder_threshold = VALUES(reorder_threshold);
