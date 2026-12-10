-- =============================================================================
-- PortMed Database Schema (MySQL 8.0.29+)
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
  category VARCHAR(120) NULL,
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
  status ENUM('PENDING', 'APPROVED', 'REJECTED', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED', 'EXPIRED')
    NOT NULL DEFAULT 'PENDING',
  pickup_from DATETIME NULL,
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

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX idx_sessions_expiry (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  CONSTRAINT fk_password_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservation_intents (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  branch_id BIGINT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX idx_intent_expiry (expires_at),
  CONSTRAINT fk_intent_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_intent_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prescription_items (
  prescription_id BIGINT UNSIGNED NOT NULL,
  medicine_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (prescription_id, medicine_id),
  CONSTRAINT fk_items_prescription FOREIGN KEY (prescription_id)
    REFERENCES prescriptions(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_medicine FOREIGN KEY (medicine_id)
    REFERENCES medicines(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS refill_reminders (
  prescription_id BIGINT UNSIGNED NOT NULL,
  medicine_id BIGINT UNSIGNED NOT NULL,
  interval_days SMALLINT UNSIGNED NOT NULL,
  due_on DATE NOT NULL,
  notified_at DATETIME NULL,
  PRIMARY KEY (prescription_id, medicine_id),
  INDEX idx_refill_due (notified_at, due_on),
  CONSTRAINT fk_refill_item FOREIGN KEY (prescription_id, medicine_id)
    REFERENCES prescription_items(prescription_id, medicine_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prescription_audit (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  prescription_id BIGINT UNSIGNED NOT NULL,
  actor_id BIGINT UNSIGNED NULL,
  from_status VARCHAR(24) NULL,
  to_status VARCHAR(24) NOT NULL,
  reason TEXT NULL,
  inventory_changes JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_prescription_audit (prescription_id, id),
  CONSTRAINT fk_audit_prescription FOREIGN KEY (prescription_id) REFERENCES prescriptions(id),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS email_outbox (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient VARCHAR(150) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  next_attempt_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at DATETIME NULL,
  INDEX idx_email_outbox_due (sent_at, next_attempt_at)
) ENGINE=InnoDB;

CREATE TRIGGER IF NOT EXISTS protect_prescription_audit_update
  BEFORE UPDATE ON prescription_audit FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Prescription audit is append-only';

CREATE TRIGGER IF NOT EXISTS protect_prescription_audit_delete
  BEFORE DELETE ON prescription_audit FOR EACH ROW
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Prescription audit is append-only';

-- Bổ sung cột cho CSDL từng được khởi tạo bằng khung ban đầu.
SET @portmed_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'medicines' AND column_name = 'category'),
  'SELECT 1', 'ALTER TABLE medicines ADD COLUMN category VARCHAR(120) NULL AFTER active_ingredient'
);
PREPARE portmed_statement FROM @portmed_ddl;
EXECUTE portmed_statement;
DEALLOCATE PREPARE portmed_statement;

SET @portmed_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE()
    AND table_name = 'prescriptions' AND index_name = 'idx_prescriptions_created'),
  'SELECT 1', 'ALTER TABLE prescriptions ADD INDEX idx_prescriptions_created (created_at, branch_id)'
);
PREPARE portmed_statement FROM @portmed_ddl;
EXECUTE portmed_statement;
DEALLOCATE PREPARE portmed_statement;

SET @portmed_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE()
    AND table_name = 'prescriptions' AND index_name = 'idx_prescriptions_expiry'),
  'SELECT 1', 'ALTER TABLE prescriptions ADD INDEX idx_prescriptions_expiry (status, reserved_until)'
);
PREPARE portmed_statement FROM @portmed_ddl;
EXECUTE portmed_statement;
DEALLOCATE PREPARE portmed_statement;

SET @portmed_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'prescriptions' AND column_name = 'pickup_from'),
  'SELECT 1', 'ALTER TABLE prescriptions ADD COLUMN pickup_from DATETIME NULL BEFORE reserved_until'
);
PREPARE portmed_statement FROM @portmed_ddl;
EXECUTE portmed_statement;
DEALLOCATE PREPARE portmed_statement;

SET @portmed_ddl = IF(
  EXISTS(SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'prescriptions' AND column_name = 'status'
      AND column_type LIKE '%EXPIRED%'),
  'SELECT 1',
  'ALTER TABLE prescriptions MODIFY status ENUM(''PENDING'',''APPROVED'',''REJECTED'',''READY_FOR_PICKUP'',''COMPLETED'',''CANCELLED'',''EXPIRED'') NOT NULL DEFAULT ''PENDING'''
);
PREPARE portmed_statement FROM @portmed_ddl;
EXECUTE portmed_statement;
DEALLOCATE PREPARE portmed_statement;
