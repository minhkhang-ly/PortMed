-- =============================================================================
-- PortMed Demo Seed Data (MySQL 8.0+ / MariaDB XAMPP)
-- Đồng bộ với frontend/src/data/mockData.js và docs/drug-leaflets/*.md
-- Chứa: 3 chi nhánh, 14 thuốc phổ biến, 42 dòng tồn kho, 4 tài khoản mẫu,
--       7 đơn đặt giữ ở đầy đủ trạng thái + thông báo mẫu.
-- Mật khẩu chung của các tài khoản demo: PortMed@123
-- =============================================================================

USE portmed_db;

-- 0. Dọn dữ liệu stub test tạm từ demo-catalog.sql (nếu tồn tại)
DELETE FROM medicines WHERE sku IN ('DEMO-CAT-A', 'DEMO-CAT-B');
DELETE FROM branches WHERE code IN ('DEMO-Q1', 'DEMO-Q3');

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

-- 2. Danh mục 14 thuốc phổ biến (khớp 5 gợi ý nhanh: Paracetamol, Amoxicillin, Omeprazole, Metformin, Cetirizine)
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
  ('MED-AMOX-500', 'Amoxicillin 500mg DHG', 'Amoxicillin trihydrate 500mg', 'Kháng sinh kê đơn', 'Viên nang cứng', '500mg',
   'DHG Pharma', 'Hộp 100 viên', 85000.00, 1, NULL,
   'Kháng sinh nhóm Beta-lactam điều trị nhiễm khuẩn hô hấp, tai mũi họng theo đơn bác sĩ (Rx).'),
  ('MED-AMLO-5', 'Amlodipin 5mg', 'Amlodipine besylate 5mg', 'Tim mạch - Huyết áp', 'Viên nén', '5mg',
   'STADA', 'Hộp 30 viên', 65000.00, 1, 'docs/drug-leaflets/amlodipin-5mg.md',
   'Thuốc điều trị tăng huyết áp và đau thắt ngực dùng dài ngày theo đơn bác sĩ (Rx).'),
  ('MED-ATOR-20', 'Lipitor 20mg', 'Atorvastatin 20mg', 'Tim mạch - Mỡ máu', 'Viên nén bao phim', '20mg',
   'Pfizer', 'Hộp 30 viên', 285000.00, 1, NULL,
   'Thuốc hạ cholesterol và triglycerid máu, dự phòng biến cố tim mạch dùng theo đơn bác sĩ (Rx).'),
  ('MED-METF-850', 'Glucophage 850mg', 'Metformin hydrochloride 850mg', 'Tiểu đường - Nội tiết', 'Viên nén bao phim', '850mg',
   'Merck', 'Hộp 100 viên', 98000.00, 1, NULL,
   'Thuốc kiểm soát đường huyết cho bệnh nhân đái tháo đường type 2 dùng dài ngày theo đơn (Rx).'),
  ('MED-OMEP-20', 'Losec MUPS 20mg', 'Omeprazole 20mg', 'Tiêu hóa - Dạ dày', 'Viên nén kháng dịch vị', '20mg',
   'AstraZeneca', 'Hộp 14 viên', 162000.00, 1, NULL,
   'Thuốc ức chế bơm proton điều trị trào ngược dạ dày thực quản và loét dạ dày (Rx).'),
  ('MED-ESOM-40', 'Nexium MUPS 40mg', 'Esomeprazole 40mg', 'Tiêu hóa - Dạ dày', 'Viên nén kháng dịch vị', '40mg',
   'AstraZeneca', 'Hộp 14 viên', 320000.00, 1, NULL,
   'Điều trị viêm thực quản trào ngược và bảo vệ niêm mạc dạ dày theo chỉ định bác sĩ (Rx).'),
  ('MED-CETI-10', 'Zyrtec 10mg', 'Cetirizine dihydrochloride 10mg', 'Dị ứng - Kháng histamin', 'Viên nén bao phim', '10mg',
   'UCB Pharma', 'Hộp 10 viên', 76000.00, 0, NULL,
   'Giảm nhanh triệu chứng viêm mũi dị ứng, hắt hơi, sổ mũi và nổi mề đay mạn tính.'),
  ('MED-LORA-10', 'Clarityne 10mg', 'Loratadine 10mg', 'Dị ứng - Kháng histamin', 'Viên nén', '10mg',
   'Bayer', 'Hộp 10 viên', 89000.00, 0, NULL,
   'Kháng histamin thế hệ 2 ít gây buồn ngủ, giảm dị ứng thời tiết và mề đay.'),
  ('MED-ORES-245', 'Oresol 245', 'Glucose khan, Natri clorid, Kali clorid, Natri citrat', 'Bù nước & Điện giải', 'Gói bột pha uống', '245 mOsm/L',
   'DHG Pharma', 'Hộp 20 gói', 38000.00, 0, 'docs/drug-leaflets/oresol.md',
   'Bù nước và chất điện giải trong tiêu chảy cấp hoặc sốt cao. Pha đúng thể tích nước ghi trên gói.'),
  ('MED-ACET-200', 'Acemuc 200mg', 'Acetylcysteine 200mg', 'Hô hấp - Long đờm', 'Gói cốm pha uống', '200mg',
   'Sanofi', 'Hộp 30 gói', 58000.00, 0, NULL,
   'Thuốc tiêu chất nhầy, làm loãng đờm trong các bệnh lý hô hấp cấp và mạn tính.'),
  ('MED-BERO-VIT', 'Berocca Performance', 'Vitamin B1, B2, B6, B12, Vitamin C, Canxi, Magie, Kẽm', 'Vitamin & Khoáng chất', 'Viên nén sủi bọt', 'Tuýp 10 viên',
   'Bayer', 'Tuýp 10 viên', 95000.00, 0, NULL,
   'Bổ sung vitamin và khoáng chất giúp tăng sức đề kháng, giảm mệt mỏi hằng ngày.')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  active_ingredient = VALUES(active_ingredient),
  category = VALUES(category),
  dosage_form = VALUES(dosage_form),
  strength = VALUES(strength),
  manufacturer = VALUES(manufacturer),
  unit = VALUES(unit),
  price = VALUES(price),
  requires_prescription = VALUES(requires_prescription),
  leaflet_url = VALUES(leaflet_url),
  description = VALUES(description);

-- 3. Tồn kho theo từng chi nhánh (42 dòng = 3 chi nhánh x 14 thuốc, đủ Còn hàng / Sắp hết / Hết hàng)
INSERT INTO branch_inventory (branch_id, medicine_id, quantity_available, quantity_reserved, reorder_threshold)
SELECT b.id, m.id,
  CASE
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-PARA-500' THEN 42
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-PARA-500' THEN 8
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-PARA-500' THEN 0

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-EFFE-500' THEN 35
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-EFFE-500' THEN 24
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-EFFE-500' THEN 9

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AUGM-625' THEN 18
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-AUGM-625' THEN 25
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-AUGM-625' THEN 6

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AMOX-500' THEN 30
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-AMOX-500' THEN 12
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-AMOX-500' THEN 4

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AMLO-5'   THEN 27
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-AMLO-5'   THEN 14
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-AMLO-5'   THEN 5

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-ATOR-20'  THEN 16
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-ATOR-20'  THEN 0
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-ATOR-20'  THEN 11

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-METF-850' THEN 22
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-METF-850' THEN 19
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-METF-850' THEN 7

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-OMEP-20'  THEN 0
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-OMEP-20'  THEN 15
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-OMEP-20'  THEN 30

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-ESOM-40'  THEN 14
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-ESOM-40'  THEN 6
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-ESOM-40'  THEN 18

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-CETI-10'  THEN 48
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-CETI-10'  THEN 26
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-CETI-10'  THEN 32

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-LORA-10'  THEN 25
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-LORA-10'  THEN 9
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-LORA-10'  THEN 20

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-ORES-245' THEN 60
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-ORES-245' THEN 40
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-ORES-245' THEN 18

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-ACET-200' THEN 33
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-ACET-200' THEN 17
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-ACET-200' THEN 8

    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-BERO-VIT' THEN 29
    WHEN b.code = 'PM-TD' AND m.sku = 'MED-BERO-VIT' THEN 21
    WHEN b.code = 'PM-BT' AND m.sku = 'MED-BERO-VIT' THEN 0
    ELSE 10
  END AS quantity_available,
  CASE
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AUGM-625' THEN 1
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-PARA-500' THEN 1
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-METF-850' THEN 2
    WHEN b.code = 'PM-Q1' AND m.sku = 'MED-AMLO-5'   THEN 1
    ELSE 0
  END AS quantity_reserved,
  10 AS reorder_threshold
FROM branches b
CROSS JOIN medicines m
WHERE b.code IN ('PM-Q1', 'PM-TD', 'PM-BT')
ON DUPLICATE KEY UPDATE
  quantity_available = VALUES(quantity_available),
  quantity_reserved = VALUES(quantity_reserved),
  reorder_threshold = VALUES(reorder_threshold);

-- 4. Tài khoản mẫu (Mật khẩu chung: PortMed@123)
-- Hash bcryptjs(cost=10) của 'PortMed@123'
INSERT INTO users (full_name, email, phone, password_hash, role, branch_id, is_active)
VALUES
  ('Nguyễn Minh Anh', 'khachhang@portmed.vn', '0901234567',
   '$2b$10$EXUnXkIdNr7gcqBOJ4WNIOsjRwm3aC52W/hdtb9jjO2Xl2UpLkFty', 'CUSTOMER', NULL, 1),
  ('Trần Văn Bình', 'tranvanbinh@portmed.vn', '0902345678',
   '$2b$10$EXUnXkIdNr7gcqBOJ4WNIOsjRwm3aC52W/hdtb9jjO2Xl2UpLkFty', 'CUSTOMER', NULL, 1),
  ('DS. Lê Thu Hà', 'duocsi.q1@portmed.vn', '0909000001',
   '$2b$10$EXUnXkIdNr7gcqBOJ4WNIOsjRwm3aC52W/hdtb9jjO2Xl2UpLkFty', 'PHARMACIST',
   (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1), 1),
  ('Nguyễn Quốc Bảo', 'quanly@portmed.vn', '0909000002',
   '$2b$10$EXUnXkIdNr7gcqBOJ4WNIOsjRwm3aC52W/hdtb9jjO2Xl2UpLkFty', 'MANAGER', NULL, 1)
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  password_hash = VALUES(password_hash),
  role = VALUES(role),
  branch_id = VALUES(branch_id),
  is_active = VALUES(is_active);

-- 5. Đơn đặt giữ thuốc mẫu ở đầy đủ trạng thái cho Dashboard Dược sĩ & Quản lý
INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-001',
  (SELECT id FROM users WHERE phone = '0901234567' LIMIT 1),
  'Nguyễn Minh Anh', '0901234567',
  (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1),
  NULL,
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-001',
  'Mình muốn lấy thuốc vào chiều nay lúc 17h30.',
  NULL,
  'PENDING', NULL, NULL
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-002',
  (SELECT id FROM users WHERE phone = '0902345678' LIMIT 1),
  'Trần Văn Bình', '0902345678',
  (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1),
  NULL,
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-002',
  'Đơn tái khám huyết áp & dạ dày tháng này.',
  NULL,
  'PENDING', NULL, NULL
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-003',
  (SELECT id FROM users WHERE phone = '0901234567' LIMIT 1),
  'Nguyễn Minh Anh', '0901234567',
  (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1),
  (SELECT id FROM users WHERE phone = '0909000001' LIMIT 1),
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-003',
  'Giữ giúp mình đơn kháng sinh viêm họng.',
  'Đã kiểm tra đơn hợp lệ và giữ tồn kho tại quầy số 2.',
  'APPROVED',
  NOW(),
  DATE_ADD(NOW(), INTERVAL 7 DAY)
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  reserved_until = VALUES(reserved_until);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-004',
  (SELECT id FROM users WHERE phone = '0902345678' LIMIT 1),
  'Trần Văn Bình', '0902345678',
  (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1),
  (SELECT id FROM users WHERE phone = '0909000001' LIMIT 1),
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-004',
  'Thuốc tiểu đường & huyết áp định kỳ.',
  'Đã soạn xong thuốc, mời khách mang đơn gốc đến quầy nhận.',
  'READY_FOR_PICKUP',
  NOW(),
  DATE_ADD(NOW(), INTERVAL 7 DAY)
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  reserved_until = VALUES(reserved_until);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-005',
  (SELECT id FROM users WHERE phone = '0901234567' LIMIT 1),
  'Nguyễn Minh Anh', '0901234567',
  (SELECT id FROM branches WHERE code = 'PM-Q1' LIMIT 1),
  (SELECT id FROM users WHERE phone = '0909000001' LIMIT 1),
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-005',
  'Đơn tim mạch dùng 30 ngày.',
  'Đã đối chiếu đơn gốc và bàn giao đủ thuốc tại quầy.',
  'COMPLETED',
  DATE_SUB(NOW(), INTERVAL 2 DAY),
  DATE_SUB(NOW(), INTERVAL 1 DAY)
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-006',
  (SELECT id FROM users WHERE phone = '0902345678' LIMIT 1),
  'Trần Văn Bình', '0902345678',
  (SELECT id FROM branches WHERE code = 'PM-TD' LIMIT 1),
  (SELECT id FROM users WHERE phone = '0909000001' LIMIT 1),
  'https://placehold.co/800x1000/fee2e2/b91c1c?text=Don+Thuoc+Mo',
  'Chụp vội ảnh đơn thuốc.',
  'Ảnh đơn thuốc bị mờ phần hàm lượng và chữ ký bác sĩ, vui lòng chụp rõ nét hơn.',
  'REJECTED',
  NULL, NULL
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO prescriptions (
  reservation_code, customer_id, customer_name, customer_phone,
  branch_id, pharmacist_id, image_url, customer_note, pharmacist_note,
  status, pickup_from, reserved_until
)
SELECT
  'PM-DEMO-007',
  (SELECT id FROM users WHERE phone = '0901234567' LIMIT 1),
  'Nguyễn Minh Anh', '0901234567',
  (SELECT id FROM branches WHERE code = 'PM-BT' LIMIT 1),
  (SELECT id FROM users WHERE phone = '0909000001' LIMIT 1),
  'https://placehold.co/800x1000/e6f4f1/0f766e?text=Don+Thuoc+PM-DEMO-007',
  'Đặt giữ thuốc dạ dày tại chi nhánh Bình Thạnh.',
  'Đã hoàn tất bàn giao thuốc.',
  'COMPLETED',
  DATE_SUB(NOW(), INTERVAL 1 DAY),
  NOW()
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- 6. Chi tiết thuốc trong các đơn đã duyệt / sẵn sàng / hoàn tất
INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-AUGM-625'
WHERE p.reservation_code = 'PM-DEMO-003'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-PARA-500'
WHERE p.reservation_code = 'PM-DEMO-003'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 2
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-METF-850'
WHERE p.reservation_code = 'PM-DEMO-004'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-AMLO-5'
WHERE p.reservation_code = 'PM-DEMO-004'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-AMLO-5'
WHERE p.reservation_code = 'PM-DEMO-005'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-ATOR-20'
WHERE p.reservation_code = 'PM-DEMO-005'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

INSERT INTO prescription_items (prescription_id, medicine_id, quantity)
SELECT p.id, m.id, 1
FROM prescriptions p JOIN medicines m ON m.sku = 'MED-OMEP-20'
WHERE p.reservation_code = 'PM-DEMO-007'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity);

-- 7. Thông báo mẫu trong ứng dụng cho khách hàng (chỉ thêm nếu chưa có)
INSERT INTO notifications (user_id, prescription_id, channel, title, message, is_read)
SELECT u.id, p.id, 'IN_APP',
  'Đơn PM-DEMO-003 đã được dược sĩ duyệt',
  'DS. Lê Thu Hà đã xác nhận đơn thuốc và giữ sẵn Augmentin 625mg, Panadol Extra 500mg tại PortMed Quận 1.',
  0
FROM users u
JOIN prescriptions p ON p.reservation_code = 'PM-DEMO-003'
WHERE u.phone = '0901234567'
  AND NOT EXISTS (
    SELECT 1 FROM notifications n
    WHERE n.user_id = u.id AND n.prescription_id = p.id
  );

INSERT INTO notifications (user_id, prescription_id, channel, title, message, is_read)
SELECT u.id, p.id, 'IN_APP',
  'Đơn PM-DEMO-004 đã sẵn sàng nhận tại quầy',
  'Thuốc Glucophage 850mg và Amlodipin 5mg đã soạn xong tại PortMed Quận 1. Vui lòng mang đơn thuốc gốc khi đến nhận.',
  0
FROM users u
JOIN prescriptions p ON p.reservation_code = 'PM-DEMO-004'
WHERE u.phone = '0902345678'
  AND NOT EXISTS (
    SELECT 1 FROM notifications n
    WHERE n.user_id = u.id AND n.prescription_id = p.id
  );
