-- ============================================================
-- MediCycle — Sample Data (BASE)
-- Loaded BEFORE triggers.sql (so expired batch D-707 can be inserted).
-- ============================================================

USE medicycle_db;

-- ------------------------------------------------------------
-- 1. DONORS (3)
-- ------------------------------------------------------------
INSERT INTO Donor (donor_name, donor_type, contact_no, email, address, city) VALUES
('Ravi Kumar',         'Individual', '9876543210', 'ravi.kumar@email.com',   '12 MG Road',        'Pune'),
('Ruby Hall Hospital', 'Hospital',   '02223456789','contact@rubyhall.org',   '40 Sassoon Road',   'Pune'),
('Wellness Pharmacy',  'Pharmacy',   '9823456789', 'info@wellnesspharma.in', '15 Linking Road',   'Mumbai');

-- ------------------------------------------------------------
-- 2. MEDICINES (5)
-- ------------------------------------------------------------
INSERT INTO Medicine (medicine_name, category, manufacturer, dosage_form, strength, unit) VALUES
('Paracetamol', 'Analgesic',     'Cipla',        'Tablet',  '500 mg', 'Strip'),
('Dolo 650',    'Analgesic',     'Micro Labs',   'Tablet',  '650 mg', 'Strip'),
('Cetirizine',  'Antihistamine', 'Dr. Reddy''s', 'Tablet',  '10 mg',  'Strip'),
('Amoxicillin', 'Antibiotic',    'Sun Pharma',   'Capsule', '500 mg', 'Strip'),
('Vitamin C',   'Vitamin',       'Mankind',      'Tablet',  '500 mg', 'Strip');

-- ------------------------------------------------------------
-- 3. DONATIONS (4)
-- ------------------------------------------------------------
INSERT INTO Donation (donor_id, donation_date, received_by, notes) VALUES
(1, DATE_ADD(CURDATE(), INTERVAL -30 DAY), 'Volunteer team',         'First donation from individual'),
(2, DATE_ADD(CURDATE(), INTERVAL -20 DAY), 'Hospital pharmacy dept', 'Surplus stock from hospital'),
(3, DATE_ADD(CURDATE(), INTERVAL -15 DAY), 'Store manager',          'Near-expiry pharmacy stock'),
(1, DATE_ADD(CURDATE(), INTERVAL -10 DAY), 'Volunteer team',         'Follow-up donation from Ravi');

-- ------------------------------------------------------------
-- 4. DONATION_ITEMS (7 batches — loaded BEFORE triggers)
--
-- We manually set remaining_qty + stock_status here because
-- Trigger 1 doesn't exist yet.
-- ------------------------------------------------------------
INSERT INTO Donation_Item
  (donation_id, medicine_id, batch_no, quantity, remaining_qty,
   manufacture_date, expiry_date, stock_status) VALUES
(1, 1, 'P-101', 100, 100, DATE_ADD(CURDATE(), INTERVAL -200 DAY), DATE_ADD(CURDATE(), INTERVAL 180 DAY), 'Available'),
(1, 2, 'D-202',  50,  50, DATE_ADD(CURDATE(), INTERVAL -300 DAY), DATE_ADD(CURDATE(), INTERVAL  15 DAY), 'Available'),
(2, 3, 'C-303',  80,  80, DATE_ADD(CURDATE(), INTERVAL -150 DAY), DATE_ADD(CURDATE(), INTERVAL 180 DAY), 'Available'),
(2, 4, 'A-404',  60,  60, DATE_ADD(CURDATE(), INTERVAL -120 DAY), DATE_ADD(CURDATE(), INTERVAL 120 DAY), 'Available'),
(3, 1, 'P-505',  30,  30, DATE_ADD(CURDATE(), INTERVAL -250 DAY), DATE_ADD(CURDATE(), INTERVAL  20 DAY), 'Available'),
(3, 5, 'V-606', 200, 200, DATE_ADD(CURDATE(), INTERVAL -100 DAY), DATE_ADD(CURDATE(), INTERVAL 200 DAY), 'Available'),
(4, 2, 'D-707',  40,  40, DATE_ADD(CURDATE(), INTERVAL -400 DAY), DATE_ADD(CURDATE(), INTERVAL -30 DAY), 'Available');

-- Note: D-707 is already expired (expiry = 30 days ago). It's inserted here
-- BEFORE triggers exist, so Trigger 1 doesn't block it. The view will show
-- its expiry_status as 'Expired' dynamically.

-- ------------------------------------------------------------
-- 5. RECIPIENTS (3)
-- ------------------------------------------------------------
INSERT INTO Recipient (recipient_name, recipient_type, contact_no, address) VALUES
('Sneha Patil', 'Patient', '9988776655', 'Kothrud, Pune'),
('Hope Clinic', 'Clinic',  '02025556666','Aundh, Pune'),
('Seva NGO',    'NGO',     '02225551234','Andheri, Mumbai');

-- ============================================================
-- Expected after loading:
--   Donor: 3, Medicine: 5, Donation: 4, Donation_Item: 7, Recipient: 3
--   Distribution: 0, Inventory_Log: 0
-- ============================================================