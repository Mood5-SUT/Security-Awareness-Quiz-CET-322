-- ==========================================================
-- CyberShield Database Schema
-- ==========================================================
CREATE DATABASE IF NOT EXISTS cybershield
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cybershield;

-- ---------- USERS (auth + role) ----------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login    TIMESTAMP NULL,
  INDEX idx_username (username)
) ENGINE=InnoDB;

-- ---------- COURSE PROGRESS ----------
CREATE TABLE IF NOT EXISTS course_progress (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  course_id    VARCHAR(50) NOT NULL,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_course (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------- QUIZ RESULTS (Component 2 store) ----------
CREATE TABLE IF NOT EXISTS results (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NULL,
  username      VARCHAR(50) NOT NULL,
  timestamp     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  courses_done  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  score         TINYINT UNSIGNED NOT NULL,
  total         TINYINT UNSIGNED NOT NULL DEFAULT 9,
  percentage    TINYINT UNSIGNED NOT NULL,
  status        ENUM('PASS','NEEDS_REVIEW') NOT NULL,
  phishing_pct  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  password_pct  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  browsing_pct  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  INDEX idx_username (username),
  INDEX idx_timestamp (timestamp),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------- SESSIONS (shared across Kubernetes replicas) ----------
CREATE TABLE IF NOT EXISTS sessions (
  sid     VARCHAR(128) NOT NULL PRIMARY KEY,
  expires BIGINT UNSIGNED NOT NULL,
  data    MEDIUMTEXT NOT NULL,
  INDEX idx_expires (expires)
) ENGINE=InnoDB;

-- ---------- SEED: baseline synthetic quiz results ----------
-- Note: Demo user accounts (admin_demo / student_042) are created with real
-- bcrypt hashes automatically on server startup or via `npm run seed`.
INSERT INTO results (username, timestamp, courses_done, score, total, percentage, status, phishing_pct, password_pct, browsing_pct)
SELECT * FROM (
  SELECT 'staff_alpha9', '2026-12-08 08:14:22', 3, 9, 9, 100, 'PASS', 100, 100, 100 UNION ALL
  SELECT 'student_118',  '2026-12-08 08:42:05', 2, 8, 9, 89,  'PASS', 100, 100, 67  UNION ALL
  SELECT 'student_019',  '2026-12-08 09:05:49', 0, 5, 9, 56,  'NEEDS_REVIEW', 67, 33, 67 UNION ALL
  SELECT 'staff_net04',  '2026-12-08 09:31:17', 3, 8, 9, 89,  'PASS', 67, 100, 100 UNION ALL
  SELECT 'student_207',  '2026-12-08 09:58:33', 1, 7, 9, 78,  'PASS', 67, 100, 67
) AS seed_data
WHERE NOT EXISTS (SELECT 1 FROM results LIMIT 1);
