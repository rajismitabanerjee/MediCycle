-- ============================================================
-- MediCycle — Medicine Donation & Expiry Tracking System
-- Database Schema
-- MySQL 8.0+
-- ============================================================

DROP DATABASE IF EXISTS medicycle_db;
CREATE DATABASE medicycle_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medicycle_db;

-- ============================================================
-- 1. DONOR
-- ============================================================
CREATE TABLE Donor (
    donor_id       INT AUTO_INCREMENT PRIMARY KEY,
    donor_name     VARCHAR(100) NOT NULL,
    donor_type     ENUM('Individual','Hospital','Pharmacy','NGO','Company')
                   NOT NULL DEFAULT 'Individual',
    contact_no     VARCHAR(15) NOT NULL,
    email          VARCHAR(100) UNIQUE,
    address        VARCHAR(255),
    city           VARCHAR(50),
    registered_on  DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT chk_donor_contact CHECK (CHAR_LENGTH(contact_no) BETWEEN 10 AND 15)
);

-- ============================================================
-- 2. MEDICINE (catalog / master)
-- ============================================================
CREATE TABLE Medicine (
    medicine_id    INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name  VARCHAR(100) NOT NULL,
    category       VARCHAR(50)  NOT NULL,
    manufacturer   VARCHAR(100),
    dosage_form    ENUM('Tablet','Capsule','Syrup','Injection','Ointment','Drops','Inhaler')
                   NOT NULL,
    strength       VARCHAR(30),
    unit           VARCHAR(20) NOT NULL DEFAULT 'Strip',
    CONSTRAINT uq_medicine UNIQUE (medicine_name, manufacturer, strength)
);

-- ============================================================
-- 3. DONATION (header — one donation event)
-- ============================================================
CREATE TABLE Donation (
    donation_id     INT AUTO_INCREMENT PRIMARY KEY,
    donor_id        INT NOT NULL,
    donation_date   DATE NOT NULL,
    received_by     VARCHAR(100),
    notes           VARCHAR(255),
    donation_status ENUM('Received','Partially Distributed','Fully Distributed','Discarded')
                    NOT NULL DEFAULT 'Received',
    CONSTRAINT fk_donation_donor FOREIGN KEY (donor_id)
        REFERENCES Donor(donor_id) ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ============================================================
-- 4. DONATION_ITEM (one stock batch — heart of the system)
-- ============================================================
CREATE TABLE Donation_Item (
    item_id          INT AUTO_INCREMENT PRIMARY KEY,
    donation_id      INT NOT NULL,
    medicine_id      INT NOT NULL,
    batch_no         VARCHAR(50) NOT NULL,
    quantity         INT NOT NULL,
    remaining_qty    INT NOT NULL DEFAULT 0,
    manufacture_date DATE,
    expiry_date      DATE NOT NULL,
    stock_status     ENUM('Available','Low Stock','Depleted')
                     NOT NULL DEFAULT 'Available',

    CONSTRAINT fk_item_donation FOREIGN KEY (donation_id)
        REFERENCES Donation(donation_id) ON DELETE CASCADE,
    CONSTRAINT fk_item_medicine FOREIGN KEY (medicine_id)
        REFERENCES Medicine(medicine_id) ON DELETE RESTRICT,

    CONSTRAINT chk_qty       CHECK (quantity > 0),
    CONSTRAINT chk_remaining CHECK (remaining_qty >= 0 AND remaining_qty <= quantity),
    CONSTRAINT chk_expiry    CHECK (manufacture_date IS NULL OR expiry_date > manufacture_date),
    CONSTRAINT uq_batch      UNIQUE (medicine_id, batch_no, expiry_date)
);

-- ============================================================
-- 5. RECIPIENT
-- ============================================================
CREATE TABLE Recipient (
    recipient_id   INT AUTO_INCREMENT PRIMARY KEY,
    recipient_name VARCHAR(100) NOT NULL,
    recipient_type ENUM('Patient','Clinic','NGO','Old Age Home','Shelter') NOT NULL,
    contact_no     VARCHAR(15) NOT NULL,
    address        VARCHAR(255),
    registered_on  DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT chk_recipient_contact CHECK (CHAR_LENGTH(contact_no) BETWEEN 10 AND 15)
);

-- ============================================================
-- 6. DISTRIBUTION (one stock issue to one recipient)
-- ============================================================
CREATE TABLE Distribution (
    distribution_id      INT AUTO_INCREMENT PRIMARY KEY,
    recipient_id         INT NOT NULL,
    item_id              INT NOT NULL,
    quantity_distributed INT NOT NULL,
    distribution_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    distributed_by       VARCHAR(100),
    remarks              VARCHAR(255),

    CONSTRAINT fk_dist_recipient FOREIGN KEY (recipient_id)
        REFERENCES Recipient(recipient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_dist_item FOREIGN KEY (item_id)
        REFERENCES Donation_Item(item_id) ON DELETE RESTRICT,

    CONSTRAINT chk_dist_qty CHECK (quantity_distributed > 0)
);

-- ============================================================
-- 7. INVENTORY_LOG (audit trail — filled by triggers)
-- ============================================================
CREATE TABLE Inventory_Log (
    log_id      INT AUTO_INCREMENT PRIMARY KEY,
    item_id     INT,
    action_type ENUM('Donation Added','Distribution','Expiry Alert','Expired','Status Change','Deletion')
                NOT NULL,
    message     VARCHAR(255) NOT NULL,
    logged_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_log_item FOREIGN KEY (item_id)
        REFERENCES Donation_Item(item_id) ON DELETE SET NULL
);

-- ============================================================
-- VIEW — dynamic expiry_status (computed on every SELECT)
-- ============================================================
-- expiry_status is NOT stored — it is derived from CURDATE() at query time.
-- This guarantees it is always accurate as time passes, without any
-- scheduled job or trigger.
CREATE VIEW v_donation_item AS
SELECT
    di.item_id,
    di.donation_id,
    di.medicine_id,
    di.batch_no,
    di.quantity,
    di.remaining_qty,
    di.manufacture_date,
    di.expiry_date,
    di.stock_status,
    CASE
        WHEN di.expiry_date <= CURDATE()                                  THEN 'Expired'
        WHEN di.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)       THEN 'Expiring Soon'
        ELSE 'Valid'
    END AS expiry_status
FROM Donation_Item di;

-- ============================================================
-- Done. 7 tables + 1 view.
-- Triggers are in triggers.sql (loaded AFTER sample_data.sql).
-- ============================================================