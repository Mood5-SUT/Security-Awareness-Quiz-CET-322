import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import { ensureSchemaAndSeed } from './initDb.js';

await ensureSchemaAndSeed();

const adminHash = await bcrypt.hash('admin123', 10);
const userHash = await bcrypt.hash('user123', 10);

await pool.query(
  `INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'admin'), (?, ?, 'user')
   ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)`,
  ['admin_demo', adminHash, 'student_042', userHash]
);

console.log('Seeded synthetic demo users:');
console.log('  admin_demo  / admin123 (admin)');
console.log('  student_042 / user123  (user)');
await pool.end();
