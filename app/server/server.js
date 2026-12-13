import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

import { pool } from './db.js';
import { ensureSchemaAndSeed } from './initDb.js';
import { MySQLSessionStore } from './sessionStore.js';
import authRoutes from './routes/auth.js';
import resultsRoutes from './routes/results.js';
import coursesRoutes from './routes/courses.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const app = express();

let dbReady = false;

app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(session({
  name: 'cs.sid',
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  store: new MySQLSessionStore(pool),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8 // 8h
  }
}));

app.use('/api/auth', authRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/courses', coursesRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbReady,
    host: os.hostname()
  });
});

app.get('/api/ready', async (req, res) => {
  if (!dbReady) {
    return res.status(503).json({ ok: false, reason: 'Database initializing' });
  }
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, host: os.hostname() });
  } catch (err) {
    res.status(503).json({ ok: false, reason: err.code || err.message });
  }
});

// Serve ONLY public frontend assets and HTML pages (never expose server/, sql/, .env, etc.)
app.use('/assets', express.static(path.join(webRoot, 'assets')));

const publicPages = new Set(['index.html', 'login.html', 'signup.html', 'app.html']);
app.get('/', (req, res) => res.sendFile(path.join(webRoot, 'index.html')));
app.get('/:page', (req, res, next) => {
  if (publicPages.has(req.params.page)) {
    return res.sendFile(path.join(webRoot, req.params.page));
  }
  next();
});

// Fallback for unknown routes
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(webRoot, 'index.html'));
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`CyberShield server listening on :${PORT} (host: ${os.hostname()})`);
  ensureSchemaAndSeed()
    .then(() => {
      dbReady = true;
      console.log('[db] MySQL schema & seed verified.');
    })
    .catch(err => {
      console.error('[db] Initialization failed:', err);
      process.exit(1);
    });
});
