-- =============================================================================
-- PortMed Database Schema (MySQL 8+)
-- Đề tài: QL03-W – Hệ thống tra cứu thuốc & đặt giữ thuốc theo đơn tích hợp AI
-- =============================================================================

CREATE DATABASE IF NOT EXISTS portmed_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE portmed_db;

-- 1. Bảng chi nhánh nhà thuốc (branches)
CREATE TABLE IF NOT EXISTS branches (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  open_hours VARCHAR(100) DEFAULT '07:00 - 22:00',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Bảng người dùng (users): khách hàng, dược sĩ, quản lý
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'PHARMACIST', 'MANAGER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  branch_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Bảng danh mục thuốc & hoạt chất (medicines)
CREATE TABLE IF NOT EXISTS medicines (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  active_ingredient VARCHAR(255) NOT NULL,
  dosage_form VARCHAR(100) NULL,
  strength VARCHAR(100) NULL,
  manufacturer VARCHAR(150) NULL,
  unit VARCHAR(50) NOT NULL DEFAULT 'Hộp',
  price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  requires_prescription TINYINT(1) NOT NULL DEFAULT 0,
  leaflet_url VARCHAR(500) NULL COMMENT 'Đường dẫn hoặc mã tài liệu tờ HDSD cho RAG',
  description TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_medicines_name (name),
  INDEX idx_medicines_ingredient (active_ingredient)
) ENGINE=InnoDB;

-- 4. Bảng tồn kho theo từng chi nhánh (branch_inventory)
CREATE TABLE IF NOT EXISTS branch_inventory (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  branch_id BIGINT UNSIGNED NOT NULL,
  medicine_id BIGINT UNSIGNED NOT NULL,
  quantity_available INT NOT NULL DEFAULT 0,
  quantity_reserved INT NOT NULL DEFAULT 0,
  reorder_threshold INT NOT NULL DEFAULT 10,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_branch_medicine (branch_id, medicine_id),
  CONSTRAINT fk_inventory_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
  CONSTRAINT fk_inventory_medicine FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Bảng đơn thuốc & đặt giữ thuốc (prescriptions)
CREATE TABLE IF NOT EXISTS prescriptions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reservation_code VARCHAR(40) NOT NULL UNIQUE,
  customer_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  branch_id BIGINT UNSIGNED NOT NULL,
  pharmacist_id BIGINT UNSIGNED NULL,
  image_url VARCHAR(500) NOT NULL,
  customer_note TEXT NULL,
  pharmacist_note TEXT NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED')
    NOT NULL DEFAULT 'PENDING',
  reserved_until DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_prescriptions_status (status),
  INDEX idx_prescriptions_branch (branch_id),
  CONSTRAINT fk_prescriptions_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_prescriptions_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT,
  CONSTRAINT fk_prescriptions_pharmacist FOREIGN KEY (pharmacist_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Bảng thông báo cho khách hàng & nhân sự (notifications)
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  prescription_id BIGINT UNSIGNED NULL,
  channel ENUM('IN_APP', 'SMS', 'EMAIL') NOT NULL DEFAULT 'IN_APP',
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_prescription FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE SET NULL
) ENGINE=InnoDB;
