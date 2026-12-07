-- Chỉ dùng cho cơ sở dữ liệu phát triển để demo tra cứu Sprint 3.
USE portmed_db;

INSERT IGNORE INTO branches (code, name, address, phone) VALUES
  ('DEMO-Q1', 'Chi nhánh Demo Quận 1', 'Địa chỉ giả lập Quận 1', '0900000001'),
  ('DEMO-Q3', 'Chi nhánh Demo Quận 3', 'Địa chỉ giả lập Quận 3', '0900000003');

INSERT IGNORE INTO medicines (sku, name, active_ingredient, category, requires_prescription, description) VALUES
  ('DEMO-CAT-A', 'Thuốc demo A', 'Hoạt chất demo A', 'Nhóm demo A', 0, 'Dữ liệu giả lập dùng để kiểm thử tra cứu PortMed.'),
  ('DEMO-CAT-B', 'Thuốc demo B', 'Hoạt chất demo B', 'Nhóm demo B', 1, 'Dữ liệu giả lập dùng để kiểm thử tra cứu PortMed.');

INSERT IGNORE INTO branch_inventory (branch_id, medicine_id, quantity_available)
SELECT b.id, m.id, CASE
  WHEN b.code = 'DEMO-Q1' AND m.sku = 'DEMO-CAT-A' THEN 12
  WHEN b.code = 'DEMO-Q3' AND m.sku = 'DEMO-CAT-B' THEN 7
  ELSE 0
END
FROM branches b CROSS JOIN medicines m
WHERE b.code IN ('DEMO-Q1', 'DEMO-Q3') AND m.sku IN ('DEMO-CAT-A', 'DEMO-CAT-B');
