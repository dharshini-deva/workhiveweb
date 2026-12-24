-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Dec 24, 2026 at 07:30 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.0.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `workhive`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_profile`
--

CREATE TABLE `admin_profile` (
  `admin_id` int(11) NOT NULL,
  `full_name` varchar(100) DEFAULT '',
  `dob` varchar(20) DEFAULT '',
  `phone` varchar(20) DEFAULT '',
  `email` varchar(100) DEFAULT '',
  `profile_image` varchar(255) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `daily_tasks`
--

CREATE TABLE `daily_tasks` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `task_name` varchar(255) NOT NULL,
  `status` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `task_date` date DEFAULT curdate(),
  `manager_status` enum('pending','approved','rejected') DEFAULT 'pending',
  `manager_comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `daily_tasks`
--

INSERT INTO `daily_tasks` (`id`, `project_id`, `employee_id`, `task_name`, `status`, `description`, `task_date`, `manager_status`, `manager_comment`, `created_at`) VALUES
(1, 4, 38, 'Homepage UI Design', 'In Progress', 'Mobile App Redesign', '2026-01-08', 'approved', 'Good work', '2026-01-08 06:48:36'),
(2, 31, 32, 'Add', 'In Progress', 'Dfs', '2026-02-11', 'approved', '', '2026-02-11 04:44:46'),
(3, 31, 32, 'Asked', 'Completed', 'Added', '2026-02-11', 'approved', NULL, '2026-02-11 04:56:06'),
(4, 4, 32, 'G', 'Completed', '', '2026-02-11', 'rejected', NULL, '2026-02-11 05:09:08'),
(5, 1, 14, 'Guy', 'In Progress', 'Cvbgvb', '2026-12-22', 'pending', NULL, '2026-12-22 05:49:24');

-- --------------------------------------------------------

--
-- Table structure for table `leave_requests`
--

CREATE TABLE `leave_requests` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `leave_type` varchar(50) DEFAULT '',
  `start_date` varchar(20) DEFAULT '',
  `end_date` varchar(20) DEFAULT '',
  `duration` varchar(20) DEFAULT '',
  `reason` text DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `leave_requests`
--

INSERT INTO `leave_requests` (`id`, `user_id`, `leave_type`, `start_date`, `end_date`, `duration`, `reason`, `status`, `created_at`) VALUES
(8, 39, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Gewdvswerb c', 'APPROVED', '2026-01-02 07:54:16'),
(9, 38, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Family function', 'APPROVED', '2026-01-02 08:06:41'),
(10, 41, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Rt cgfbc gcc flex.  Fcc', 'REJECTED', '2026-01-02 08:49:02'),
(11, 46, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Fever', 'REJECTED', '2026-01-06 05:07:36'),
(12, 38, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Cfbd', 'REJECTED', '2026-01-08 05:30:28'),
(13, 38, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Fdtg', 'APPROVED', '2026-01-08 05:32:03'),
(14, 32, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Gjhjh', 'REJECTED', '2026-02-11 07:40:45'),
(15, 63, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Trtr', 'APPROVED', '2026-02-11 08:16:11'),
(16, 14, 'Casual Leave', '2025-01-10', '2025-01-12', '3 days', 'Bbb', 'REJECTED', '2026-12-22 05:49:04');

-- --------------------------------------------------------

--
-- Table structure for table `manager_requests`
--

CREATE TABLE `manager_requests` (
  `id` int(11) NOT NULL,
  `manager_id` int(11) NOT NULL,
  `project_id` int(11) DEFAULT 0,
  `title` varchar(255) NOT NULL,
  `request_type` varchar(64) NOT NULL,
  `details` text DEFAULT NULL,
  `value` varchar(255) DEFAULT NULL,
  `status` varchar(32) DEFAULT 'pending',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `manager_requests`
--

INSERT INTO `manager_requests` (`id`, `manager_id`, `project_id`, `title`, `request_type`, `details`, `value`, `status`, `created_at`, `updated_at`) VALUES
(1, 12, 5, 'Budget increase', 'Budget', 'Need extra licenses', '15000', 'approved', '2025-12-23 08:49:34', '2025-12-23 08:55:53'),
(2, 13, 5, 'Budget increase', 'Budget', 'Need 2 extra licenses', '15000', 'approved', '2025-12-23 09:05:14', '2025-12-23 09:08:37'),
(3, 17, 5, 'Budget increase', 'Budget', 'Need 2 extra licenses', '15000', 'rejected', '2025-12-23 09:10:18', '2025-12-23 09:12:26'),
(4, 13, 25, 'Additional UI Budget', 'budget', 'Need extra budget for advanced UI animations', '50000', 'approved', '2026-01-07 10:06:05', '2026-01-07 10:27:00'),
(5, 13, 0, 'DD', 'budget', 'DD', '1', 'approved', '2026-01-07 10:20:41', '2026-12-22 11:13:53'),
(6, 13, 0, 'Budget', 'budget', 'Increase', '1', 'approved', '2026-01-07 10:46:12', '2026-01-07 12:24:15');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `sender_id` int(11) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data`)),
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `sender_id`, `title`, `message`, `data`, `is_read`, `created_at`) VALUES
(1, 7, NULL, 'Leave Approved', 'Your leave request from 2025-12-20 to 2025-12-22 has been approved by HR.', '{\"leave_id\":1,\"status\":\"approved\"}', 0, '2025-12-22 04:04:52'),
(2, 8, NULL, 'Leave Approved', 'Your leave request from 2025-12-20 to 2025-12-22 has been approved by HR.', '{\"leave_id\":2,\"status\":\"approved\"}', 0, '2025-12-22 04:06:33'),
(3, 7, NULL, 'Leave Approved', 'Your leave request from 2025-12-20 to 2025-12-22 has been approved by HR.', '{\"leave_id\":3,\"status\":\"approved\"}', 0, '2025-12-22 04:18:33'),
(4, 12, NULL, 'New Manager Request', 'A new request (\'Budget increase\') requires your approval.', '{\"request_id\":1,\"type\":\"Budget\"}', 0, '2025-12-23 03:19:34'),
(5, 12, NULL, 'Request Approved', 'Your request (\'Budget increase\') was approved. Comment: Looks good', '{\"request_id\":1,\"action\":\"approved\",\"by\":3}', 0, '2025-12-23 03:25:53'),
(6, 12, NULL, 'New Manager Request', 'A new request (\'Budget increase\') requires your approval.', '{\"request_id\":2,\"type\":\"Budget\"}', 0, '2025-12-23 03:35:14'),
(7, 13, NULL, 'Request Approved', 'Your request (\'Budget increase\') was approved. Comment: Approved. Proceed with procurement.', '{\"request_id\":2,\"action\":\"approved\",\"by\":12}', 0, '2025-12-23 03:38:37'),
(8, 12, NULL, 'New Manager Request', 'A new request (\'Budget increase\') requires your approval.', '{\"request_id\":3,\"type\":\"Budget\"}', 0, '2025-12-23 03:40:18'),
(9, 17, NULL, 'Request Rejected', 'Your request (\'Budget increase\') was rejected. Comment: Not approved at this time.', '{\"request_id\":3,\"action\":\"rejected\",\"by\":12}', 0, '2025-12-23 03:42:26'),
(14, 38, NULL, 'Leave APPROVED', 'Your leave request has been APPROVED', NULL, 0, '2026-01-02 08:07:23'),
(15, 38, NULL, 'Leave APPROVED', 'Your leave request has been APPROVED', NULL, 0, '2026-01-02 08:07:30'),
(16, 41, NULL, 'Leave REJECTED', 'Your leave request has been REJECTED', NULL, 0, '2026-01-02 08:49:32'),
(17, 46, NULL, 'Leave REJECTED', 'Your leave request has been REJECTED', NULL, 0, '2026-01-06 05:08:08'),
(18, 12, NULL, 'New Manager Request', 'A new request (\'Additional UI Budget\') requires your approval.', '{\"request_id\":4,\"type\":\"budget\"}', 0, '2026-01-07 04:36:05'),
(19, 12, NULL, 'New Manager Request', 'A new request (\'DD\') requires your approval.', '{\"request_id\":5,\"type\":\"budget\"}', 0, '2026-01-07 04:50:41'),
(20, 13, NULL, 'Request Approved', 'Your request (\'Additional UI Budget\') was approved. Comment: Looks good. Approved.', '{\"request_id\":4,\"action\":\"approved\",\"by\":12}', 0, '2026-01-07 04:57:00'),
(21, 12, NULL, 'New Manager Request', 'A new request (\'Budget\') requires your approval.', '{\"request_id\":6,\"type\":\"budget\"}', 0, '2026-01-07 05:16:12'),
(22, 13, NULL, 'Request Approved', 'Your request (\'Budget\') was approved.', '{\"request_id\":6,\"action\":\"approved\",\"by\":12}', 0, '2026-01-07 06:54:15'),
(23, 14, 13, 'Request Approved', 'Your request was approved', NULL, 0, '2026-01-08 05:26:53'),
(24, 38, NULL, 'Leave REJECTED', 'Your leave request has been REJECTED', NULL, 0, '2026-01-08 05:31:02'),
(25, 38, NULL, 'Leave APPROVED', 'Your leave request has been APPROVED', NULL, 0, '2026-01-08 05:32:26'),
(26, 39, NULL, 'Leave APPROVED', 'Your leave request has been APPROVED', NULL, 0, '2026-01-09 08:54:39'),
(27, 1, 0, 'Test Notif', 'This is a test notification at 08:31:38', NULL, 0, '2026-02-11 07:31:38'),
(28, 38, 1, 'Task Approved', 'Your task \'Homepage UI Design\' has been approved by your manager. Comment: Good work', NULL, 0, '2026-02-11 07:32:36'),
(29, 32, 13, 'Task Approved', 'Your task \'Add\' has been approved by your manager.', NULL, 0, '2026-02-11 07:34:20'),
(30, 63, 61, 'Leave APPROVED', 'Your leave request has been APPROVED', NULL, 0, '2026-02-11 08:21:37'),
(31, 32, 61, 'Leave REJECTED', 'Your leave request has been REJECTED', NULL, 0, '2026-02-11 08:21:44'),
(32, 13, 64, 'Request Approved', 'Your request (\'DD\') was approved.', '{\"request_id\":5,\"action\":\"approved\",\"by\":64}', 0, '2026-12-22 05:43:53'),
(33, 14, 61, 'Leave REJECTED', 'Your leave request has been REJECTED', NULL, 0, '2026-12-22 05:51:05');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` int(11) NOT NULL,
  `manager_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` longtext NOT NULL,
  `deadline` varchar(20) DEFAULT '',
  `review_on` varchar(20) DEFAULT '',
  `budget` varchar(50) DEFAULT '',
  `status` varchar(20) DEFAULT 'Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `manager_id`, `title`, `description`, `deadline`, `review_on`, `budget`, `status`, `created_at`, `updated_at`) VALUES
(1, 13, 'Mobile App Development', 'Create iOS and Android apps', '2025-03-15', '2025-03-10', '50000', 'In Progress', '2025-12-19 03:40:33', '2026-12-22 05:49:24'),
(4, 13, 'Mobile App Redesign', 'Redesign the WorkHive mobile app UI and improve UX', '2026-02-15', '2026-02-01', '250000', 'Completed', '2026-01-03 03:44:34', '2026-02-11 05:09:08'),
(6, 13, 'iOS app development', 'Pcos app', '2026-02-28', '2026-02-15', '12000', 'Active', '2026-01-03 04:02:03', '2026-01-03 04:02:03'),
(7, 13, 'Test Project', 'Backend test', '2026-03-30', '2026-03-01', '50000', 'Completed', '2026-01-03 04:40:29', '2026-01-07 10:14:42'),
(30, 13, 'Prepare ios app', 'Develop prepare app for pregnancy women', '2026-03-30', '2026-03-01', '12000', 'Active', '2026-02-11 04:11:31', '2026-02-11 04:11:31'),
(31, 13, 'H', 'SA', '2026-03-30', '2026-03-01', '10000', 'Completed', '2026-02-11 04:17:31', '2026-02-11 04:56:06'),
(32, 65, 'Workforce app', 'Build an app for company', '2026-03-30', '2026-03-01', '12000', 'Active', '2026-02-11 08:11:44', '2026-02-11 08:11:44'),
(33, 13, 'Web', 'Web', '2026-03-30', '2026-03-01', '200', 'Active', '2026-12-22 05:46:25', '2026-12-22 05:46:25');

-- --------------------------------------------------------

--
-- Table structure for table `project_assignments`
--

CREATE TABLE `project_assignments` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `assigned_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `project_files`
--

CREATE TABLE `project_files` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `project_files`
--

INSERT INTO `project_files` (`id`, `project_id`, `file_name`, `file_path`, `uploaded_at`) VALUES
(1, 1, 'open_university.pdf', 'uploads/projects/project_1_1766116390.pdf', '2025-12-19 03:53:10');

-- --------------------------------------------------------

--
-- Table structure for table `reminders`
--

CREATE TABLE `reminders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `day_id` tinyint(4) DEFAULT NULL,
  `repeat_everyday` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reminders`
--

INSERT INTO `reminders` (`id`, `user_id`, `title`, `description`, `start_date`, `end_date`, `start_time`, `end_time`, `day_id`, `repeat_everyday`, `created_at`) VALUES
(2, 38, 'Meeting', 'Daily standup', '2026-01-08', '2026-01-08', '10:00:00', '10:30:00', 2, 0, '2026-01-08 08:11:22'),
(3, 38, 'review', 'Daily standup', '2026-01-08', '2026-01-08', '10:00:00', '10:30:00', 2, 0, '2026-01-08 08:14:56'),
(4, 38, 'r', 'Daily standup', '2026-01-08', '2026-01-08', '10:00:00', '10:30:00', 2, 0, '2026-01-08 08:17:17'),
(5, 38, 'Daily Standup', 'Daily team sync', '2026-01-08', '2026-01-08', '10:00:00', '10:30:00', 2, 0, '2026-01-08 08:19:57'),
(7, 38, 'JH', 'Jh', '2026-02-17', '2026-02-17', '09:24:41', '09:24:41', 0, 0, '2026-02-11 03:55:18'),
(8, 38, 'Gh', 'Gh', '2026-02-11', '2026-02-11', '09:37:54', '20:37:00', 0, 0, '2026-02-11 04:08:27'),
(9, 32, 'A', 'A', '2026-02-11', '2026-02-11', '09:51:10', '21:00:00', 1, 0, '2026-02-11 04:21:51'),
(10, 32, 'As', 'Added', '2026-02-11', '2026-02-11', '10:27:07', '22:27:00', 0, 0, '2026-02-11 04:57:33'),
(11, 32, 'Ggg', 'Ggg', '2026-02-11', '2026-02-19', '10:31:41', '22:31:00', 4, 0, '2026-02-11 05:01:54'),
(12, 32, 'Gg', 'Ggg', '2026-02-11', '2026-02-11', '10:35:13', '22:35:00', 4, 0, '2026-02-11 05:05:23'),
(13, 63, 'Re=view', 'Furti', '2026-02-11', '2026-02-12', '13:47:32', '15:48:00', 0, 0, '2026-02-11 08:18:03'),
(14, 14, 'Tdy', 'Trough', '2026-12-22', '2026-12-22', '11:19:36', '12:20:00', 2, 0, '2026-12-22 05:49:56');

-- --------------------------------------------------------

--
-- Table structure for table `teams`
--

CREATE TABLE `teams` (
  `id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `teams`
--

INSERT INTO `teams` (`id`, `project_id`, `name`, `created_by`, `created_at`) VALUES
(1, 1, 'Alpha Team', 13, '2025-12-19 04:28:58'),
(3, 1, 'Development Team', 13, '2025-12-19 04:44:22'),
(4, 4, 'Frontend Team', 13, '2026-01-03 03:46:55'),
(12, 31, 'K', 13, '2026-02-11 04:17:44'),
(13, 32, 'Team123', 65, '2026-02-11 08:12:17'),
(14, 33, 'A', 13, '2026-12-22 05:46:39');

-- --------------------------------------------------------

--
-- Table structure for table `team_members`
--

CREATE TABLE `team_members` (
  `id` int(11) NOT NULL,
  `team_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `team_role` varchar(20) NOT NULL DEFAULT 'member',
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `team_members`
--

INSERT INTO `team_members` (`id`, `team_id`, `user_id`, `team_role`, `added_at`) VALUES
(5, 3, 13, 'manager', '2025-12-19 04:44:22'),
(6, 3, 14, 'member', '2025-12-19 04:44:22'),
(7, 4, 13, 'manager', '2026-01-03 03:46:55'),
(8, 4, 26, 'manager', '2026-01-03 03:46:55'),
(9, 4, 38, 'member', '2026-01-03 03:46:55'),
(10, 4, 39, 'member', '2026-01-03 03:46:55'),
(11, 4, 32, 'member', '2026-01-03 03:46:55'),
(39, 12, 13, 'manager', '2026-02-11 04:17:44'),
(40, 12, 32, 'member', '2026-02-11 04:17:44'),
(41, 13, 56, 'manager', '2026-02-11 08:12:17'),
(42, 13, 65, 'manager', '2026-02-11 08:12:17'),
(43, 13, 55, 'manager', '2026-02-11 08:12:17'),
(44, 13, 63, 'member', '2026-02-11 08:12:17'),
(45, 14, 13, 'manager', '2026-12-22 05:46:39'),
(46, 14, 55, 'manager', '2026-12-22 05:46:39'),
(47, 14, 39, 'member', '2026-12-22 05:46:39');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role` varchar(20) DEFAULT '',
  `full_name` varchar(100) DEFAULT '',
  `email` varchar(100) DEFAULT '',
  `password` varchar(255) DEFAULT '',
  `phone` varchar(15) DEFAULT '',
  `is_active` int(11) DEFAULT 1,
  `created_by` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `profile_image` varchar(255) DEFAULT '',
  `resume_file` varchar(255) DEFAULT '',
  `dob` varchar(20) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `role`, `full_name`, `email`, `password`, `phone`, `is_active`, `created_by`, `created_at`, `profile_image`, `resume_file`, `dob`) VALUES
(1, 'Admin', 'System', 'admin@workhive.com', '12345', '0000000001', 1, 0, '2025-12-17 03:41:53', 'uploads/profiles/hr_profile_1766031209.png', 'uploads/resumes/hr_resume_1766031209.pdf', '15-06-1998'),
(13, 'Manager', 'Lavanya', 'lav@gmail.com', '12345', '1223456711', 1, 1, '2025-12-18 04:17:18', 'uploads/profiles/manager_profile_1767779592.jpg', 'uploads/resumes/manager_resume_1766031438.pdf', '15-06-1997'),
(14, 'Employee', 'Deva', 'deva@gmail.com', '12345', '1223456111', 1, 1, '2025-12-18 04:17:57', 'uploads/profiles/employe_profile_1766031477.png', 'uploads/resumes/employe_resume_1766031477.pdf', '15-06-1198'),
(26, 'Manager', 'Rose', 'r@gmail.com', '12345', '1234567890', 1, 1, '2025-12-29 05:42:14', 'uploads/profiles/manager_profile_1766986934.jpg', 'uploads/resumes/manager_resume_1766986934.pdf', '01/01/2005'),
(32, 'Employee', 'Lav', 'L@gmail.com', '12345', '1234567890', 1, 1, '2025-12-29 07:13:24', '', 'uploads/resumes/employee_resume_1766992404.pdf', '21/12/1999'),
(38, 'Employee', 'Try', 'T@gmail.com', '12345', '97292968', 1, 1, '2025-12-29 07:34:57', 'uploads/profiles/employee_profile_1766993697.jpg', 'uploads/resumes/employee_resume_1766993697.pdf', '23/2/1999'),
(39, 'Employee', 'Ea', 'E@gmail.com', '12345', '91682516', 1, 1, '2025-12-29 07:54:50', 'uploads/profiles/employee_profile_1766994890.jpg', 'uploads/resumes/employee_resume_1766994890.pdf', '22/08/2000'),
(55, 'Manager', 'Manger', '1@gmail.com', '123456', '1111111111', 1, 1, '2026-02-11 07:53:35', 'uploads/profiles/manager_profile_1770796415.jpg', 'uploads/resumes/manager_resume_1770796415.pdf', '2026-02-10'),
(56, 'Manager', 'Manger', 'D@test.com', '1234567', '1234567890', 1, 1, '2026-02-11 07:55:28', 'uploads/profiles/manager_profile_1770796528.jpg', 'uploads/resumes/manager_resume_1770796528.pdf', '2026-02-11'),
(57, 'Manager', 'Manger', 'D@gmail.com', '123456', '1234567890', 1, 1, '2026-02-11 07:57:26', 'uploads/profiles/manager_profile_1770796646.jpg', 'uploads/resumes/manager_resume_1770796646.pdf', '2026-02-11'),
(61, 'HR', 'He', '1@gmail.co', '123456', '1234567890', 1, 1, '2026-02-11 07:58:59', 'uploads/profiles/hr_profile_1770796739.jpg', 'uploads/resumes/hr_resume_1770796739.pdf', '2026-02-11'),
(63, 'Employee', 'Employee1', '12@gmail.co', '123456', '0987654321', 1, 1, '2026-02-11 08:00:34', 'uploads/profiles/employee_profile_1770796834.jpg', 'uploads/resumes/employee_resume_1770796834.pdf', '2026-02-11'),
(64, 'Director', 'Directore', '123@gmail.com', '123456', '0987654321', 1, 1, '2026-02-11 08:01:41', 'uploads/profiles/director_profile_1770796901.jpg', 'uploads/resumes/director_resume_1770796901.pdf', '2026-02-11'),
(65, 'Manager', 'Manger', '0987@gmail.com', '123456', '1234567890', 1, 1, '2026-02-11 08:07:09', 'uploads/profiles/manager_profile_1770797229.jpg', 'uploads/resumes/manager_resume_1770797229.pdf', '2026-02-11');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_profile`
--
ALTER TABLE `admin_profile`
  ADD PRIMARY KEY (`admin_id`);

--
-- Indexes for table `daily_tasks`
--
ALTER TABLE `daily_tasks`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `leave_requests`
--
ALTER TABLE `leave_requests`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `manager_requests`
--
ALTER TABLE `manager_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `manager_id` (`manager_id`),
  ADD KEY `status` (`status`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `manager_id` (`manager_id`);

--
-- Indexes for table `project_assignments`
--
ALTER TABLE `project_assignments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `project_id` (`project_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `project_files`
--
ALTER TABLE `project_files`
  ADD PRIMARY KEY (`id`),
  ADD KEY `project_id` (`project_id`);

--
-- Indexes for table `reminders`
--
ALTER TABLE `reminders`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `teams`
--
ALTER TABLE `teams`
  ADD PRIMARY KEY (`id`),
  ADD KEY `project_id` (`project_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `team_members`
--
ALTER TABLE `team_members`
  ADD PRIMARY KEY (`id`),
  ADD KEY `team_id` (`team_id`),
  ADD KEY `user_id` (`user_id`);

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
-- AUTO_INCREMENT for table `daily_tasks`
--
ALTER TABLE `daily_tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `leave_requests`
--
ALTER TABLE `leave_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `manager_requests`
--
ALTER TABLE `manager_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `project_assignments`
--
ALTER TABLE `project_assignments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `project_files`
--
ALTER TABLE `project_files`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `reminders`
--
ALTER TABLE `reminders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `teams`
--
ALTER TABLE `teams`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `team_members`
--
ALTER TABLE `team_members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=66;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `admin_profile`
--
ALTER TABLE `admin_profile`
  ADD CONSTRAINT `admin_profile_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`manager_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `project_assignments`
--
ALTER TABLE `project_assignments`
  ADD CONSTRAINT `project_assignments_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `project_assignments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `project_files`
--
ALTER TABLE `project_files`
  ADD CONSTRAINT `project_files_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `teams`
--
ALTER TABLE `teams`
  ADD CONSTRAINT `teams_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teams_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `team_members`
--
ALTER TABLE `team_members`
  ADD CONSTRAINT `team_members_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `team_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
