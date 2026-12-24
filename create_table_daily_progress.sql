-- SQL to create table for daily progress entries
CREATE TABLE `daily_progress` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `entry_date` date NOT NULL,
  `steps` int(11) DEFAULT 0,
  `calories` int(11) DEFAULT 0,
  `sleep_hours` decimal(4,2) DEFAULT 0.00,
  `exercise_minutes` int(11) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_idx` (`user_id`),
  KEY `date_idx` (`entry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Usage notes:
-- - `user_id` must refer to a user with role 'Patient'.
-- - `entry_date` is the date for the record (YYYY-MM-DD).
