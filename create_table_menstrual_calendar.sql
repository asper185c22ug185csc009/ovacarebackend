-- SQL to create table for menstrual calendar entries
CREATE TABLE `menstrual_calendar` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `entry_date` date NOT NULL,
  `period_start` date DEFAULT NULL,
  `period_end` date DEFAULT NULL,
  `ovulation_start` date DEFAULT NULL,
  `ovulation_end` date DEFAULT NULL,
  `cycle_length` int(3) DEFAULT 28,
  `period_length` int(3) DEFAULT 5,
  `next_period_date` date DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_idx` (`user_id`),
  KEY `date_idx` (`entry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Usage notes:
-- - `user_id` must refer to a user with role 'Patient'.
-- - `entry_date` is when the record was created/updated.
-- - Stores period dates, ovulation dates, cycle length, and notes.
