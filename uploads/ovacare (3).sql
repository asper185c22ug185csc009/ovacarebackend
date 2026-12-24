-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 19, 2025 at 06:21 AM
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
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `patient_details`
--

INSERT INTO `patient_details` (`id`, `user_id`, `name`, `age`, `height_cm`, `weight_kg`, `bmi`, `hip_cm`, `waist_cm`, `marital_status`, `children_count`, `other_diseases`, `created_at`) VALUES
(1, 1, 'lavanya', 20, 155.00, 40.00, 16.65, 15.00, 12.00, 'unmaried', '0', 'no', '2025-12-19 09:41:39'),
(3, 2, 'lavanya', 20, 155.00, 40.00, 16.65, 15.00, 12.00, 'unmaried', '0', 'no', '2025-12-19 09:41:55'),
(6, 3, 'lavanya', 20, 155.00, 40.00, 16.65, 15.00, 12.00, 'unmaried', '0', 'no', '2025-12-19 09:53:15'),
(7, 4, 'deva', 20, 165.00, 40.00, 14.69, 15.00, 12.00, 'maried', '1', 'no', '2025-12-19 09:57:54');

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
(1, 'Patient', 'lavanya', 'lav12@gmail.com', '9876543456', NULL, '$2y$10$kq5Mztfgg7vDway5MrKgdu42UowbbRTycS054m/I2UuNMW21B1Ule'),
(2, 'Doctor', 'lavanya', 'lav123@gmail.com', '9876543456', NULL, '$2y$10$dxAd2ke2fx2ZgmiICSeu2espGhw1rLsQVFPVsdHnEk7b3muNfEV/O'),
(3, 'Patient', 'Divya', 'div123@gmail.com', '9876543456', NULL, '$2y$10$EUd7xplVG3r4fID1h1hJXuMuCOAAT8Cx43W8rKWr5rVF1L0P4bRZa'),
(4, 'Patient', 'Deva', 'deva@gmail.com', '9876545676', NULL, '$2y$10$/TiK2j2YxuSTblIks9CdR.edDVkBG17EvUFiQHulLQCd5hks6BEou'),
(5, 'Patient', 'Divya', 'div@gmail.com', '9876545676', NULL, '$2y$10$idNfoPEsoKdzltKKPCrj9.fnkIPNF7X5Zyko2KN7Jjj5VaXG7eOcO');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `patient_details`
--
ALTER TABLE `patient_details`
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
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
