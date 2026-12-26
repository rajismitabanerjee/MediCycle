-- ============================================================
-- MediCycle — Sample Distributions
-- Loaded AFTER triggers.sql.
-- Each INSERT fires Triggers 3 and 4:
--   - Trigger 3 validates batch exists, not expired, qty <= remaining
--   - Trigger 4 deducts stock, updates stock_status, writes log
-- ============================================================

USE medicycle_db;

-- ------------------------------------------------------------
-- Distribution 1 — Full distribution of A-404 (Amoxicillin)
-- Before: 60 remaining. After: 0 → stock_status becomes 'Depleted'
-- ------------------------------------------------------------
INSERT INTO Distribution (recipient_id, item_id, quantity_distributed, distributed_by, remarks)
VALUES (1, 4, 60, 'Volunteer team', 'Full batch to Sneha Patil');

-- ------------------------------------------------------------
-- Distribution 2 — Partial distribution of P-505 (Paracetamol)
-- Before: 30 remaining. After: 10 → stock_status becomes 'Low Stock'
-- ------------------------------------------------------------
INSERT INTO Distribution (recipient_id, item_id, quantity_distributed, distributed_by, remarks)
VALUES (2, 5, 20, 'Volunteer team', 'Partial batch to Hope Clinic');

-- ------------------------------------------------------------
-- Distribution 3 — Full distribution of D-202 (Dolo 650)
-- Before: 50 remaining. After: 0 → stock_status becomes 'Depleted'
-- D-202 expires in 15 days — distribution is allowed (not yet expired)
-- ------------------------------------------------------------
INSERT INTO Distribution (recipient_id, item_id, quantity_distributed, distributed_by, remarks)
VALUES (3, 2, 50, 'Volunteer team', 'Full batch to Seva NGO');

-- ============================================================
-- After this file:
--   P-101: 100 remaining → Available
--   D-202:   0 remaining → Depleted
--   C-303:  80 remaining → Available
--   A-404:   0 remaining → Depleted
--   P-505:  10 remaining → Low Stock
--   V-606: 200 remaining → Available
--   D-707:  40 remaining → Expired (never distributed — its expiry is past)
--
-- Dashboard counts:
--   units_available = 100 + 80 + 10 + 200 = 390
--   expiring_soon   = 1 (P-505)
--   expired         = 1 (D-707)
--   low_stock       = 1 (P-505)
--   distributed_units = 60 + 20 + 50 = 130
--
-- Inventory_Log will have 12 entries:
--   7 "Donation Added" (from Trigger 2 — wait, Trigger 2 fires for
--     NEW inserts only, NOT retroactively for existing rows.
--     So only future inserts log. For this demo, distributions
--     write 3 "Distribution" logs from Trigger 4.
--     The seeded batches don't have log entries because they
--     were inserted BEFORE triggers existed — that's expected.)
-- ============================================================