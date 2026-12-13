import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const BASELINE_RESULTS = [
  ['staff_alpha9', '2026-12-08 08:14:22', 3, 9, 9, 100, 'PASS', 100, 100, 100],
  ['student_118',  '2026-12-08 08:42:05', 2, 8, 9, 89,  'PASS', 100, 100, 67],
  ['student_019',  '2026-12-08 09:05:49', 0, 5, 9, 56,  'NEEDS_REVIEW', 67, 33, 67],
  ['staff_net04',  '2026-12-08 09:31:17', 3, 8, 9, 89,  'PASS', 67, 100, 100],
  ['student_207',  '2026-12-08 09:58:33', 1, 7, 9, 78,  'PASS', 67, 100, 67]
];

export async function waitForDb(retries = 25, delayMs = 2000) {
  for (let i = 1; i <= retries; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      console.log(`[db] Waiting for MySQL (${i}/${retries}): ${err.code || err.message}`);
      if (i === retries) throw err;
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
}

export async function ensureSchemaAndSeed() {
  await waitForDb();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      username      VARCHAR(50)  NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role          ENUM('user','admin') NOT NULL DEFAULT 'user',
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_login    TIMESTAMP NULL,
      INDEX idx_username (username)
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS course_progress (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      user_id      INT NOT NULL,
      course_id    VARCHAR(50) NOT NULL,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_user_course (user_id, course_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  await pool.query(`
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
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      sid     VARCHAR(128) NOT NULL PRIMARY KEY,
      expires BIGINT UNSIGNED NOT NULL,
      data    MEDIUMTEXT NOT NULL,
      INDEX idx_expires (expires)
    ) ENGINE=InnoDB
  `);

  if (process.env.AUTO_INIT_DB === 'false') return;

  // Ensure baseline demo accounts exist with valid bcrypt hashes
  const [existingUsers] = await pool.query(
    "SELECT username FROM users WHERE username IN ('admin_demo', 'student_042')"
  );
  const existingNames = new Set(existingUsers.map(u => u.username));

  if (!existingNames.has('admin_demo')) {
    const adminHash = await bcrypt.hash('admin123', 10);
    await pool.query(
      "INSERT IGNORE INTO users (username, password_hash, role) VALUES ('admin_demo', ?, 'admin')",
      [adminHash]
    );
  }
  if (!existingNames.has('student_042')) {
    const userHash = await bcrypt.hash('user123', 10);
    await pool.query(
      "INSERT IGNORE INTO users (username, password_hash, role) VALUES ('student_042', ?, 'user')",
      [userHash]
    );
  }

  // Seed baseline quiz logs only if results table is currently empty
  const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM results');
  if (count === 0) {
    await pool.query(
      `INSERT INTO results
        (username, timestamp, courses_done, score, total, percentage, status, phishing_pct, password_pct, browsing_pct)
       VALUES ?`,
      [BASELINE_RESULTS]
    );
  }
}
