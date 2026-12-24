-- SQL to create table for PCOS assessments
CREATE TABLE `pcos_assessments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `answers` JSON DEFAULT NULL,
  `yes_count` int(3) DEFAULT 0,
  `sometimes_count` int(3) DEFAULT 0,
  `no_count` int(3) DEFAULT 0,
  `category` varchar(20) DEFAULT NULL,
  `score_percent` decimal(5,2) DEFAULT 0.00,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_idx` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Usage notes:
-- - Store the user's answers as a JSON array of 10 values ("Yes","No","Sometimes").
-- - `score_percent` records percentage of "Yes" answers (0-100).
-- - `category` values: 'mild', 'moderate', 'severe'.
