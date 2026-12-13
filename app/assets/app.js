/* ==========================================================
   CyberShield Portal — Main Application Logic (API-backed)
   ========================================================== */

const PASS_THRESHOLD = 75;

const COURSES = [
  {
    id: 'phishing',
    num: '01',
    title: 'Phishing & Social Engineering',
    duration: '5 min',
    lessons: [
      { h: '1. Urgency is a red flag', b: 'Phishing uses panic — "your account will be locked in 2 hours." Legit IT never demands immediate credential entry via unsolicited email.' },
      { h: '2. Check the sender domain', b: 'Lookalike domains (university-login.net vs university.edu) are the biggest giveaway. Hover links before clicking.' },
      { h: '3. Verify out-of-band', b: 'If asked for gift cards, wire transfers, or MFA codes — call a known number to verify, then report.' }
    ],
    q: {
      p: 'Email from "IT <support@campus-verify.net>" asking you to log in. Red flag?',
      o: ['Mentions quota', 'Lookalike external domain (.net)', 'Sent during work hours'],
      a: 1,
      e: 'Lookalike domains are classic phishing indicators.'
    }
  },
  {
    id: 'passwords',
    num: '02',
    title: 'Password Hygiene & MFA',
    duration: '4 min',
    lessons: [
      { h: '1. Reuse = credential stuffing', b: 'One breach exposes you everywhere. Unique passwords per account stop automated attacks.' },
      { h: '2. Length beats complexity', b: 'A 16-char passphrase (cedar-lantern-orbit-velvet) is stronger and easier to remember than P@ssw0rd1!' },
      { h: '3. Never approve random MFA', b: 'An unexpected MFA push means someone has your password. Deny it and reset immediately.' }
    ],
    q: {
      p: 'Your phone buzzes with an MFA prompt you did not trigger. What do you do?',
      o: ['Approve it to stop buzzing', 'Deny + change password', 'Turn off MFA'],
      a: 1,
      e: 'Unprompted MFA = attacker already has your password.'
    }
  },
  {
    id: 'browsing',
    num: '03',
    title: 'Safe Browsing & Endpoint',
    duration: '5 min',
    lessons: [
      { h: '1. Public Wi-Fi + VPN', b: 'Coffee shop networks are interceptable. Use the org VPN for sensitive work.' },
      { h: '2. Beware fake updates', b: 'Never download "Update.exe" from popups — they bundle info-stealers. Update via browser menu only.' },
      { h: '3. Patch fast', b: 'Prompt OS & browser updates close zero-day vulnerabilities.' }
    ],
    q: {
      p: 'A popup says "Your Chrome is out of date — click to download Update.exe." Safest action?',
      o: ['Run Update.exe', 'Close tab, update via browser menu', 'Disable antivirus'],
      a: 1,
      e: 'Real browsers never push .exe files via popups.'
    }
  }
];

const QUIZ = [
  { c: 'Phishing', q: 'Urgent email threatens account lockout with a login link. What first?', o: ['Click fast', 'Inspect sender + navigate via bookmark', 'Reply to ask if real', 'Forward to coworkers'], a: 1, e: 'Never trust urgent links. Navigate to official portal independently.' },
  { c: 'Phishing', q: 'Most reliable spoofing indicator?', o: ['Official logo', 'Misspelled sender domain (micros0ft-)', 'Uses your first name', 'Plain text'], a: 1, e: 'Lookalike domains reveal the real origin.' },
  { c: 'Phishing', q: 'Smishing: director texts you to buy $300 gift cards. Best move?', o: ['Buy them', 'Verify via known internal number + report', 'Ask for their ID', 'Use personal card'], a: 1, e: 'Always verify out-of-band.' },
  { c: 'Password Hygiene', q: 'Strongest password strategy?', o: ['One strong password everywhere', 'Unique 16+ char passphrase per account in a manager', 'Sticky note on monitor', 'Pass1, Pass2, Pass3'], a: 1, e: 'Unique + long + password manager = unbeatable.' },
  { c: 'Password Hygiene', q: 'Why is MFA critical even with a strong password?', o: ['Encrypts disk', 'Blocks access if password leaks', 'Speeds Wi-Fi', 'Replaces updates'], a: 1, e: 'MFA neutralizes stolen passwords.' },
  { c: 'Password Hygiene', q: 'What is credential stuffing?', o: ['Too many passwords in browser', 'Testing leaked user/pass pairs across sites', 'Salted hashing', 'Shared team login'], a: 1, e: 'It exploits password reuse.' },
  { c: 'Safe Browsing', q: 'Protect sensitive traffic on public Wi-Fi?', o: ['Use Incognito', 'Use trusted VPN + HTTPS', 'Disable firewall', 'Skip updates'], a: 1, e: 'VPN encrypts the tunnel. Incognito does not.' },
  { c: 'Safe Browsing', q: 'HTTPS padlock guarantees?', o: ['Site is legit', 'Encrypted connection to that server', 'Files are malware-free', 'No phishing possible'], a: 1, e: 'HTTPS encrypts transit only. Verify the domain.' },
  { c: 'Safe Browsing', q: 'Found a random USB drive. Safest action?', o: ['Plug into your PC', 'Plug into a kiosk', 'Don\u2019t plug in; give to IT Security', 'Format it'], a: 2, e: 'USB baiting can execute payloads on insertion.' }
];

/* ============ STATE ============ */
let records = [];
let completed = [];
let selected = 'phishing';
let scenarioAnswers = {};
let quizAnswers = {};
let quizSubmitted = false;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTs(ts) {
  if (!ts) return '—';
  return String(ts).replace('T', ' ').slice(0, 19);
}

/* ============ BOOT ============ */
(async function boot() {
  let me;
  try {
    me = await CSAuth.requireAuth('/login.html');
  } catch {
    return;
  }

  window.CURRENT_USER = me;
  window.IS_ADMIN = me.role === 'admin';
  setUser(me.username);

  const rolePill = document.getElementById('rolePill');
  const adminTab = document.getElementById('adminTab');
  if (window.IS_ADMIN) {
    adminTab.classList.remove('hidden');
    rolePill.textContent = 'ADMIN';
    rolePill.className = 'text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-100 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300';
  } else {
    adminTab.classList.add('hidden');
    rolePill.textContent = 'USER';
    rolePill.className = 'text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
  }

  try {
    await loadFromServer();
  } catch (err) {
    toast(err.message || 'Failed to load portal data', 'error');
  }

  document.getElementById('loading').classList.add('hidden');
  document.getElementById('appRoot').classList.remove('hidden');

  paintThemeIcon();
  updateDashboard();
  renderCourses();
  renderQuiz();
  go('dashboard');
})();

async function loadFromServer() {
  const [statsRes, coursesRes, healthRes] = await Promise.all([
    fetch('/api/results/stats', { credentials: 'same-origin' }),
    fetch('/api/courses/mine', { credentials: 'same-origin' }),
    fetch('/api/health', { credentials: 'same-origin' })
  ]);

  if (statsRes.ok) {
    window._stats = await statsRes.json();
  }
  if (coursesRes.ok) {
    const cData = await coursesRes.json();
    completed = cData.completed || [];
  }
  if (healthRes.ok) {
    const hData = await healthRes.json();
    const podEl = document.getElementById('podInfo');
    if (podEl && hData.host) {
      podEl.textContent = `· Node: ${hData.host}`;
    }
  }

  if (window.IS_ADMIN) {
    const rRes = await fetch('/api/results', { credentials: 'same-origin' });
    if (rRes.ok) {
      const rData = await rRes.json();
      records = rData.results || [];
    }
  } else {
    records = [];
  }
}

/* ============ TOAST ============ */
function toast(msg, type = 'info') {
  const c = {
    success: 'border-emerald-500/60 text-emerald-700 dark:text-emerald-200 bg-emerald-50 dark:bg-slate-900',
    error: 'border-rose-500/60 text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-slate-900',
    info: 'border-cyan-500/60 text-cyan-700 dark:text-cyan-200 bg-cyan-50 dark:bg-slate-900'
  };
  const el = document.createElement('div');
  el.className = `toast pointer-events-auto border rounded-xl px-4 py-2.5 text-sm shadow-lg ${c[type] || c.info}`;
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ============ NAV ============ */
function go(tab) {
  const tabs = ['dashboard', 'courses', 'quiz', 'admin'];
  if (tab === 'admin' && !window.IS_ADMIN) {
    toast('Admin access required', 'error');
    tab = 'dashboard';
  }
  tabs.forEach(t => {
    const panel = document.getElementById('tab-' + t);
    const btn = document.querySelector(`[data-tab="${t}"]`);
    if (panel) panel.classList.toggle('hidden', t !== tab);
    if (btn) btn.classList.toggle('active', t === tab);
  });
  if (tab === 'courses') renderCourses();
  if (tab === 'quiz') renderQuiz();
  if (tab === 'admin') renderTable();
  if (tab === 'dashboard') updateDashboard();
}

/* ============ USER & THEME & LOGOUT ============ */
function setUser(username) {
  const clean = String(username || 'user');
  const activeEl = document.getElementById('activeUser');
  const dashEl = document.getElementById('dashName');
  const quizEl = document.getElementById('quizUser');
  if (activeEl) activeEl.textContent = clean;
  if (dashEl) dashEl.textContent = clean;
  if (quizEl) quizEl.textContent = clean;
}

function toggleTheme() {
  const html = document.documentElement;
  html.classList.toggle('dark');
  localStorage.setItem('cs_theme', html.classList.contains('dark') ? 'dark' : 'light');
  paintThemeIcon();
}

function paintThemeIcon() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  const dark = document.documentElement.classList.contains('dark');
  btn.innerHTML = dark
    ? '<svg class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>'
    : '<svg class="w-4 h-4 text-slate-700" fill="currentColor" viewBox="0 0 24 24"><path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>';
}

async function logout() {
  await CSAuth.logout();
}

/* ============ DASHBOARD ============ */
function updateDashboard() {
  const s = window._stats || { total: 0, avg: 0, passRate: 0 };
  document.getElementById('kpiTotal').textContent = s.total ?? 0;
  document.getElementById('kpiAvg').textContent = (s.avg ?? 0) + '%';
  document.getElementById('kpiPass').textContent = (s.passRate ?? 0) + '%';
  document.getElementById('kpiCourses').textContent = `${completed.length}/3`;
}

/* ============ COURSES ============ */
function renderCourses() {
  document.getElementById('courseProgress').textContent = `${completed.length}/3`;
  document.getElementById('courseList').innerHTML = COURSES.map(c => {
    const done = completed.includes(c.id);
    const sel = selected === c.id;
    return `<div onclick="selectCourse('${c.id}')" class="cursor-pointer bg-white dark:bg-slate-900 border rounded-xl p-4 transition ${sel ? 'border-emerald-500 ring-1 ring-emerald-500/30' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
      <div class="flex justify-between mb-2 text-xs">
        <span class="font-mono px-2 py-0.5 rounded ${done ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-cyan-600 dark:text-cyan-300'}">MODULE ${c.num}</span>
        <span class="text-slate-500 dark:text-slate-400">${done ? '✓ ' : ''}${c.duration}</span>
      </div>
      <h3 class="text-sm font-bold mb-1">${escapeHtml(c.title)}</h3>
    </div>`;
  }).join('');
  renderReader();
}

function selectCourse(id) {
  selected = id;
  renderCourses();
}

function renderReader() {
  const c = COURSES.find(x => x.id === selected) || COURSES[0];
  const done = completed.includes(c.id);
  const ans = scenarioAnswers[c.id];
  document.getElementById('courseReader').innerHTML = `
    <div class="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-2">
      <h3 class="text-lg font-bold">${escapeHtml(c.title)}</h3>
      <button onclick="toggleComplete('${c.id}')" class="px-3 py-1.5 rounded-lg text-sm font-semibold ${done ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40' : 'bg-emerald-500 hover:bg-emerald-400 text-white'}">${done ? '✓ Completed (Undo)' : 'Mark Complete'}</button>
    </div>
    <div class="grid md:grid-cols-3 gap-3 mb-4">
      ${c.lessons.map(l => `<div class="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3"><h4 class="text-xs font-bold text-emerald-600 dark:text-emerald-300 mb-1">${escapeHtml(l.h)}</h4><p class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(l.b)}</p></div>`).join('')}
    </div>
    <div class="bg-slate-50 dark:bg-slate-950 border border-cyan-300 dark:border-cyan-500/30 rounded-lg p-4">
      <p class="text-sm font-semibold mb-3">${escapeHtml(c.q.p)}</p>
      <div class="space-y-2">
        ${c.q.o.map((o, i) => {
          let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400';
          if (ans !== undefined) {
            if (i === c.q.a) cls = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500/50';
            else if (i === ans) cls = 'bg-rose-50 dark:bg-rose-500/15 border-rose-400 dark:border-rose-500/50';
          }
          return `<button type="button" onclick="answerScenario('${c.id}', ${i})" class="w-full text-left p-2.5 rounded-lg border text-xs ${cls}">${escapeHtml(o)}</button>`;
        }).join('')}
      </div>
      ${ans !== undefined ? `<p class="mt-3 text-xs text-slate-600 dark:text-slate-300"><strong class="${ans === c.q.a ? 'text-emerald-500' : 'text-amber-500'}">${ans === c.q.a ? 'Correct!' : 'Review:'}</strong> ${escapeHtml(c.q.e)}</p>` : ''}
    </div>`;
}

function answerScenario(id, i) {
  scenarioAnswers[id] = i;
  renderReader();
}

async function toggleComplete(id) {
  try {
    const r = await fetch('/api/courses/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ course_id: id })
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Failed to update course');
    const idx = completed.indexOf(id);
    if (data.completed && idx === -1) completed.push(id);
    if (!data.completed && idx !== -1) completed.splice(idx, 1);
    renderCourses();
    updateDashboard();
    toast(data.completed ? 'Module marked complete' : 'Module marked incomplete', 'success');
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ============ QUIZ ============ */
function renderQuiz() {
  document.getElementById('quizList').innerHTML = QUIZ.map((q, i) => {
    const sel = quizAnswers[i];
    return `<div class="bg-white dark:bg-slate-900 border ${quizSubmitted ? (sel === q.a ? 'border-emerald-400 dark:border-emerald-500/40' : 'border-rose-400 dark:border-rose-500/40') : 'border-slate-200 dark:border-slate-800'} rounded-xl p-4">
      <div class="flex justify-between mb-2 text-xs"><span class="text-cyan-600 dark:text-cyan-400 font-mono">Q${i + 1}</span><span class="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">${escapeHtml(q.c)}</span></div>
      <p class="text-sm font-semibold mb-3">${escapeHtml(q.q)}</p>
      <div class="space-y-2">
        ${q.o.map((o, j) => {
          let cls = sel === j ? 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-400 dark:border-cyan-400/60' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800';
          if (quizSubmitted) {
            if (j === q.a) cls = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500/60';
            else if (sel === j) cls = 'bg-rose-50 dark:bg-rose-500/15 border-rose-400 dark:border-rose-500/60';
            else cls = 'bg-slate-50/50 dark:bg-slate-950/50 border-slate-200/60 dark:border-slate-800/60 opacity-60';
          }
          return `<label class="flex gap-2 p-2.5 rounded-lg border text-xs cursor-pointer ${cls}"><input type="radio" name="q${i}" ${sel === j ? 'checked' : ''} ${quizSubmitted ? 'disabled' : ''} onchange="pick(${i}, ${j})" class="accent-emerald-500" />${escapeHtml(o)}</label>`;
        }).join('')}
      </div>
      ${quizSubmitted ? `<p class="mt-2 text-xs text-slate-600 dark:text-slate-300"><strong class="${sel === q.a ? 'text-emerald-500' : 'text-rose-500'}">${sel === q.a ? 'Correct:' : 'Explanation:'}</strong> ${escapeHtml(q.e)}</p>` : ''}
    </div>`;
  }).join('');
  document.getElementById('answeredCount').textContent = Object.keys(quizAnswers).length;
}

function pick(i, j) {
  if (quizSubmitted) return;
  quizAnswers[i] = j;
  renderQuiz();
}

function resetQuiz() {
  quizAnswers = {};
  quizSubmitted = false;
  document.getElementById('quizSummary').classList.add('hidden');
  const btn = document.getElementById('submitQuizBtn');
  if (btn) btn.disabled = false;
  renderQuiz();
}

function domainPct(category) {
  const qs = QUIZ.map((q, idx) => ({ q, idx })).filter(x => x.q.c === category);
  if (!qs.length) return 0;
  const ok = qs.filter(x => quizAnswers[x.idx] === x.q.a).length;
  return Math.round((ok / qs.length) * 100);
}

async function submitQuiz(e) {
  e.preventDefault();
  if (quizSubmitted) return;
  if (Object.keys(quizAnswers).length < QUIZ.length) {
    toast(`Answer all ${QUIZ.length} questions first`, 'error');
    return;
  }

  let correct = 0;
  QUIZ.forEach((q, i) => {
    if (quizAnswers[i] === q.a) correct++;
  });

  const percentage = Math.round((correct / QUIZ.length) * 100);
  const status = percentage >= PASS_THRESHOLD ? 'PASS' : 'NEEDS_REVIEW';
  const phishing_pct = domainPct('Phishing');
  const password_pct = domainPct('Password Hygiene');
  const browsing_pct = domainPct('Safe Browsing');

  const btn = document.getElementById('submitQuizBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Saving...';
  }

  try {
    const res = await fetch('/api/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        score: correct,
        total: QUIZ.length,
        percentage,
        status,
        phishing_pct,
        password_pct,
        browsing_pct,
        courses_done: completed.length
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save result');

    quizSubmitted = true;
    await loadFromServer();
    updateDashboard();
    renderQuiz();

    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const summaryEl = document.getElementById('quizSummary');
    summaryEl.classList.remove('hidden');
    summaryEl.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-3">
        <div>
          <span class="text-xs font-bold px-2 py-1 rounded ${status === 'PASS' ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'}">${status === 'PASS' ? '✓ PASSED' : '⚠ NEEDS REVIEW'}</span>
          <h3 class="text-xl font-bold mt-2">Score: ${correct}/${QUIZ.length} (${percentage}%)</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400">Logged to MySQL as <code class="text-cyan-600 dark:text-cyan-300">${escapeHtml(window.CURRENT_USER.username)}</code> at ${ts} UTC</p>
          <div class="flex flex-wrap gap-2 mt-2 text-[11px] font-mono">
            <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Phishing: ${phishing_pct}%</span>
            <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Passwords: ${password_pct}%</span>
            <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Safe Browsing: ${browsing_pct}%</span>
          </div>
        </div>
        <button type="button" onclick="${window.IS_ADMIN ? "go('admin')" : "go('dashboard')"}" class="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-bold">${window.IS_ADMIN ? 'View in Admin →' : 'Back to Dashboard →'}</button>
      </div>`;

    toast(`Score ${percentage}% saved to database`, 'success');
    summaryEl.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    toast(err.message || 'Could not log quiz result', 'error');
    if (btn) btn.disabled = false;
  } finally {
    if (btn) btn.textContent = 'Submit & Log';
  }
}

/* ============ ADMIN ============ */
function renderTable() {
  const s = (document.getElementById('search')?.value || '').toLowerCase();
  const f = document.getElementById('statusFilter')?.value || 'all';
  const rows = records.filter(r => String(r.username || '').toLowerCase().includes(s) && (f === 'all' || r.status === f));
  const tbody = document.getElementById('tableBody');
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-slate-500">No records</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map(r => `
    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
      <td class="py-2 px-3 font-mono text-xs text-cyan-600 dark:text-cyan-300">${escapeHtml(r.username)}</td>
      <td class="py-2 px-3 font-mono text-xs text-slate-500 dark:text-slate-400">${escapeHtml(formatTs(r.timestamp))}</td>
      <td class="py-2 px-3 font-mono text-xs">${Number(r.courses_done ?? 0)}/3</td>
      <td class="py-2 px-3 font-mono text-xs">${Number(r.score)}/${Number(r.total)} (${Number(r.percentage)}%)</td>
      <td class="py-2 px-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-mono ${r.status === 'PASS' ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'}">${escapeHtml(r.status)}</span></td>
    </tr>`).join('');
}

async function refreshAdmin() {
  try {
    await loadFromServer();
    updateDashboard();
    renderTable();
    toast(`Refreshed (${records.length} records)`, 'success');
  } catch (err) {
    toast(err.message || 'Refresh failed', 'error');
  }
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cybershield_results.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Exported JSON', 'success');
}

function exportCSV() {
  const headers = ['id', 'username', 'timestamp', 'courses_done', 'score', 'total', 'percentage', 'status', 'phishing_pct', 'password_pct', 'browsing_pct'];
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const lines = [
    headers.join(','),
    ...records.map(r => headers.map(h => escapeCsv(h === 'timestamp' ? formatTs(r[h]) : r[h])).join(','))
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cybershield_results.csv';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Exported CSV', 'success');
}
