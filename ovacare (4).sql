-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 22, 2025 at 03:50 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ovacare`
--

-- --------------------------------------------------------

--
-- Table structure for table `patient_details`
--

CREATE TABLE `patient_details` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `name` varchar(100) DEFAULT '""',
  `age` int(11) DEFAULT 0,
  `height_cm` decimal(5,2) DEFAULT 0.00,
  `weight_kg` decimal(5,2) DEFAULT 0.00,
  `bmi` decimal(5,2) DEFAULT 0.00,
  `hip_cm` decimal(5,2) DEFAULT 0.00,
  `waist_cm` decimal(5,2) DEFAULT 0.00,
  `marital_status` varchar(20) DEFAULT '""',
  `children_count` varchar(20) DEFAULT '""',
  `other_diseases` text DEFAULT '""',
  `created_at` datetime DEFAULT current_timestamp(),
  `blood_type` varchar(10) DEFAULT '""'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `file_size` int(11) DEFAULT NULL,
  `file_type` varchar(50) DEFAULT NULL,
  `status` varchar(20) DEFAULT 'active',
  `upload_date` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`id`, `user_id`, `file_name`, `file_path`, `file_size`, `file_type`, `status`, `upload_date`) VALUES
(1, 9, 'divya[2].pdf', 'uploads/reports/report_9_1766135114.pdf', 865772, 'application/pdf', 'active', '2025-12-19 14:35:14'),
(2, 9, 'divya[2].pdf', 'uploads/reports/report_9_1766135133.pdf', 865772, 'application/pdf', 'active', '2025-12-19 14:35:33');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role` varchar(20) DEFAULT '""',
  `full_name` varchar(100) DEFAULT '""',
  `email` varchar(150) DEFAULT '""',
  `phone` varchar(20) DEFAULT '""',
  `profile` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT '""'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role`, `full_name`, `email`, `phone`, `profile`, `password`) VALUES
(7, 'Doctor', 'Madhu', 'Madhu@gmail.com', '9876545676', NULL, '$2y$10$cFXHEEfEjB/9woSvK8GW3.6yFl6OTofJtH7Xo9JDywTmPu/A.RnJG'),
(8, 'Doctor', 'Madhu', 'Madhu12@gmail.com', '9876545676', NULL, '$2y$10$uw3XLqL05kKBL/9Goho/weihdtkPHHNk0t9Vg/usqAS.9keQlXFNW'),
(9, 'Patient', 'charu', 'charu12@gmail.com', '9876545676', NULL, '$2y$10$9RJmqAqwFG1vnot3yn6y5eNZCj3vV4Py/c4.7Ld42CqhtKf48atyW'),
(10, 'Patient', 'charu', 'charu123@gmail.com', '9876545676', NULL, '$2y$10$cHViTz/8eutIXK3GXoAcMOHQN8KpInOsjhdKGBCT2jVku.qQCVUdq');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `patient_details`
--
ALTER TABLE `patient_details`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `patient_details`
--
ALTER TABLE `patient_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
