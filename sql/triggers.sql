-- ============================================================
-- MediCycle — Triggers (5)
-- Load AFTER sample_data.sql.
-- MySQL 8.0+
-- ============================================================

USE medicycle_db;

-- Drop if re-running
DROP TRIGGER IF EXISTS trg_item_before_insert;
DROP TRIGGER IF EXISTS trg_item_after_insert;
DROP TRIGGER IF EXISTS trg_dist_before_insert;
DROP TRIGGER IF EXISTS trg_dist_after_insert;
DROP TRIGGER IF EXISTS trg_item_before_update;

DELIMITER $$

-- ============================================================
-- TRIGGER 1 — BEFORE INSERT on Donation_Item
--   * Reject expired batches (today or earlier)
--   * Set remaining_qty = quantity
--   * Compute initial stock_status via threshold: 0→Depleted, <20→Low Stock, else Available
-- ============================================================
CREATE TRIGGER trg_item_before_insert
BEFORE INSERT ON Donation_Item
FOR EACH ROW
BEGIN
  -- 1. Expiry check — today or earlier is rejected
  IF NEW.expiry_date <= CURDATE() THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot donate medicine that is already expired or expires today.';
  END IF;

  -- 2. Sanity checks (CHECK constraints enforce these too)
  IF NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Quantity must be greater than zero.';
  END IF;

  IF NEW.manufacture_date IS NOT NULL AND NEW.manufacture_date >= NEW.expiry_date THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Manufacture date must be before expiry date.';
  END IF;

  -- 3. Initial stock state
  SET NEW.remaining_qty = NEW.quantity;

  SET NEW.stock_status = CASE
    WHEN NEW.quantity = 0  THEN 'Depleted'
    WHEN NEW.quantity < 20 THEN 'Low Stock'
    ELSE 'Available'
  END;
END$$


-- ============================================================
-- TRIGGER 2 — AFTER INSERT on Donation_Item
--   * Log the new batch
--   * If expiring within 30 days, log an expiry alert
-- ============================================================
CREATE TRIGGER trg_item_after_insert
AFTER INSERT ON Donation_Item
FOR EACH ROW
BEGIN
  INSERT INTO Inventory_Log (item_id, action_type, message)
  VALUES (NEW.item_id, 'Donation Added',
          CONCAT('Batch ', NEW.batch_no, ' added: ', NEW.quantity,
                 ' units. Expiry: ', NEW.expiry_date,
                 '. Stock status: ', NEW.stock_status));

  IF NEW.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN
    INSERT INTO Inventory_Log (item_id, action_type, message)
    VALUES (NEW.item_id, 'Expiry Alert',
            CONCAT('Batch ', NEW.batch_no, ' expires on ',
                   NEW.expiry_date, ' - within 30 days.'));
  END IF;
END$$


-- ============================================================
-- TRIGGER 3 — BEFORE INSERT on Distribution
--   * Validate ONLY (no side effects)
--   * Uses SELECT ... FOR UPDATE to serialize concurrent distributions
--     on the same batch — prevents two simultaneous requests from
--     both passing validation and both deducting stock
-- ============================================================
CREATE TRIGGER trg_dist_before_insert
BEFORE INSERT ON Distribution
FOR EACH ROW
BEGIN
  DECLARE v_avail  INT  DEFAULT NULL;
  DECLARE v_expiry DATE DEFAULT NULL;

  -- Row lock — held until outer transaction commits
  SELECT remaining_qty, expiry_date
    INTO v_avail, v_expiry
    FROM Donation_Item
   WHERE item_id = NEW.item_id
     FOR UPDATE;

  IF v_avail IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Selected stock batch does not exist.';
  END IF;

  IF v_expiry <= CURDATE() THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot distribute an expired medicine batch.';
  END IF;

  IF NEW.quantity_distributed <= 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Distributed quantity must be greater than zero.';
  END IF;

  IF NEW.quantity_distributed > v_avail THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Insufficient stock. Requested quantity exceeds remaining quantity.';
  END IF;
END$$


-- ============================================================
-- TRIGGER 4 — AFTER INSERT on Distribution
--   * Deduct remaining_qty
--   * Update stock_status based on new remaining
--   * Log the distribution
-- ============================================================
CREATE TRIGGER trg_dist_after_insert
AFTER INSERT ON Distribution
FOR EACH ROW
BEGIN
  DECLARE v_new_qty INT;

  -- Row lock is still held from Trigger 3 (same transaction)
  SELECT remaining_qty INTO v_new_qty
    FROM Donation_Item
   WHERE item_id = NEW.item_id;

  SET v_new_qty = v_new_qty - NEW.quantity_distributed;

  UPDATE Donation_Item
     SET remaining_qty = v_new_qty,
         stock_status = CASE
           WHEN v_new_qty = 0  THEN 'Depleted'
           WHEN v_new_qty < 20 THEN 'Low Stock'
           ELSE 'Available'
         END
   WHERE item_id = NEW.item_id;

  INSERT INTO Inventory_Log (item_id, action_type, message)
  VALUES (NEW.item_id, 'Distribution',
          CONCAT('Distributed ', NEW.quantity_distributed,
                 ' units to recipient ID ', NEW.recipient_id,
                 '. Remaining: ', v_new_qty));
END$$


-- ============================================================
-- TRIGGER 5 — BEFORE UPDATE on Donation_Item
--   * Only acts when expiry_date is actually being changed
--   * Rejects setting expiry_date to today or past when remaining_qty > 0
--   * Allows unrelated updates (batch_no, quantity, manufacture_date, etc.)
--   * Allows past expiry on Depleted batches (preserves history)
-- ============================================================
CREATE TRIGGER trg_item_before_update
BEFORE UPDATE ON Donation_Item
FOR EACH ROW
BEGIN
  IF NEW.expiry_date <> OLD.expiry_date THEN
    IF NEW.expiry_date <= CURDATE() AND NEW.remaining_qty > 0 THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot set an expiry date in the past for a batch with remaining stock.';
    END IF;
  END IF;
END$$

DELIMITER ;


-- ============================================================
-- Verify triggers exist:
--   SHOW TRIGGERS FROM medicycle_db;
-- ============================================================