/* ==========================================================
   Auth helper — used by login.html, signup.html, app.html
   ========================================================== */
window.CSAuth = {
  async signup(username, password) {
    const r = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ username, password })
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Signup failed');
    return data.user;
  },

  async login(username, password) {
    const r = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ username, password })
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Login failed');
    return data.user;
  },

  async me() {
    const r = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (!r.ok) return null;
    const data = await r.json();
    return data.user;
  },

  async logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    window.location.href = '/index.html';
  },

  async requireAuth(redirectTo = '/login.html') {
    const u = await this.me();
    if (!u) {
      window.location.href = redirectTo;
      throw new Error('Not authenticated');
    }
    return u;
  }
};
