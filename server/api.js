'use strict';
/* Inkbound cloud saves + leaderboards.
   Accounts are just a username and password (no email). Heroes are stored in a Supabase Postgres
   database that only this server can reach (row level security on, no public policies).
   Safety rules: a save is never replaced by an older copy, and heroes are never deleted unless the
   player deletes that hero in the game. Suspicious heroes are still saved, just kept off leaderboards. */
const crypto = require('crypto');

const SUPA_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPA_KEY = process.env.SUPABASE_KEY || '';
const SECRET = process.env.TOKEN_SECRET || '';
const MEM = process.env.INK_MEMSTORE === '1'; // local testing only
const ENABLED = (SUPA_URL && SUPA_KEY && SECRET.length >= 32) || MEM;
const SECRET_KEY = SECRET || (MEM ? crypto.randomBytes(32).toString('hex') : '');
const MAXL = 50, MAX_HEROES = 20, MAX_BODY = 200 * 1024;

/* ---------- storage (Supabase REST, or memory for tests) ---------- */
const mem = { accounts: new Map(), heroes: new Map() };
async function supa(method, path, body, extra = {}) {
  const headers = Object.assign({ apikey: SUPA_KEY, 'Content-Type': 'application/json' }, extra);
  if (!SUPA_KEY.startsWith('sb_')) headers.Authorization = 'Bearer ' + SUPA_KEY;
  const r = await fetch(SUPA_URL + '/rest/v1/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (!r.ok) { const e = new Error('db ' + r.status + ' ' + txt.slice(0, 200)); e.status = r.status; throw e; }
  return txt ? JSON.parse(txt) : null;
}
const enc = encodeURIComponent;
const store = {
  async getAccount(u) {
    if (MEM) return mem.accounts.get(u) || null;
    const r = await supa('GET', `accounts?username=eq.${enc(u)}&select=username,display,pass`); return r[0] || null;
  },
  async createAccount(a) {
    if (MEM) { if (mem.accounts.has(a.username)) return false; mem.accounts.set(a.username, a); return true; }
    try { await supa('POST', 'accounts', a, { Prefer: 'return=minimal' }); return true; }
    catch (e) { if (e.status === 409) return false; throw e; }
  },
  async listHeroes(u) {
    if (MEM) return [...mem.heroes.values()].filter(h => h.username === u);
    return supa('GET', `heroes?username=eq.${enc(u)}&select=hero_id,data,t`);
  },
  async getHero(u, id) {
    if (MEM) return mem.heroes.get(u + '/' + id) || null;
    const r = await supa('GET', `heroes?username=eq.${enc(u)}&hero_id=eq.${enc(id)}&select=t`); return r[0] || null;
  },
  async putHero(row) {
    if (MEM) { mem.heroes.set(row.username + '/' + row.hero_id, row); return; }
    await supa('POST', 'heroes?on_conflict=username,hero_id', row, { Prefer: 'resolution=merge-duplicates,return=minimal' });
  },
  async deleteHero(u, id) {
    if (MEM) { mem.heroes.delete(u + '/' + id); return; }
    await supa('DELETE', `heroes?username=eq.${enc(u)}&hero_id=eq.${enc(id)}`, null, { Prefer: 'return=minimal' });
  },
  async top(col, filter, n = 10) {
    if (MEM) { let rows = [...mem.heroes.values()].filter(h => !h.flagged && (!filter || h.wk === filter)); rows.sort((a, b) => b[col] - a[col]); return rows.slice(0, n).filter(r => r[col] > 0); }
    return supa('GET', `heroes?flagged=eq.false${filter ? '&wk=eq.' + enc(filter) : ''}&${col}=gt.0&select=name,lvl,${col}&order=${col}.desc&limit=${n}`);
  }
};

/* ---------- passwords and tokens ---------- */
function hashPass(p) { const salt = crypto.randomBytes(16); const h = crypto.scryptSync(p, salt, 32, { N: 16384, r: 8, p: 1 }); return 's1$' + salt.toString('base64') + '$' + h.toString('base64'); }
function checkPass(p, stored) {
  const [v, s, h] = String(stored).split('$'); if (v !== 's1' || !s || !h) return false;
  const got = crypto.scryptSync(p, Buffer.from(s, 'base64'), 32, { N: 16384, r: 8, p: 1 }), want = Buffer.from(h, 'base64');
  return want.length === got.length && crypto.timingSafeEqual(got, want);
}
const sign = s => crypto.createHmac('sha256', SECRET_KEY).update(s).digest('base64url');
function makeToken(u) { const exp = Date.now() + 60 * 864e5, body = Buffer.from(JSON.stringify({ u, exp })).toString('base64url'); return body + '.' + sign(body); }
function readToken(t) {
  if (typeof t !== 'string' || t.length > 400) return null; const [body, sig] = t.split('.'); if (!body || !sig) return null;
  const want = sign(body); if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try { const o = JSON.parse(Buffer.from(body, 'base64url').toString()); return o.exp > Date.now() && typeof o.u === 'string' ? o.u : null; } catch (e) { return null; }
}

/* ---------- limits ---------- */
const buckets = new Map();
function limited(key, max, ms) { const now = Date.now(); let b = buckets.get(key); if (!b || now > b.reset) { b = { n: 0, reset: now + ms }; buckets.set(key, b); } b.n++; return b.n > max; }
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now > b.reset) buckets.delete(k); }, 60000).unref();

/* ---------- hero checks (anti-cheat): keep the save, but flag impossible heroes ---------- */
const WK_RE = /^\d{4}-\d{1,2}$/;
function heroSummary(P) {
  const num = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : 0;
  const st = P.st && typeof P.st === 'object' ? P.st : {}, stat = P.stat && typeof P.stat === 'object' ? P.stat : {};
  const lvl = Math.round(num(P.lvl, 1, 999)), time = num(P.time, 0, 1e9), kills = num(P.kills, 0, 1e9), coins = num(P.coins, 0, 1e12);
  const statSum = ['STR', 'VIT', 'AGI', 'LUK'].reduce((s, k) => s + num(stat[k], 0, 1e6), 0);
  const ups = (Array.isArray(P.weapons) ? P.weapons : []).map(w => w && typeof w === 'object' ? num(w.up, 0, 1e6) : 0);
  const why = [];
  if (lvl > MAXL) why.push('level');
  if (statSum > 3 * (lvl - 1) + 80) why.push('stats');
  if (coins > 2e8) why.push('coins');
  if (ups.some(u => u > 15)) why.push('upgrades');
  if (lvl > 8 && time < lvl * lvl * 3) why.push('too fast');
  if (lvl > 8 && kills < lvl * 4) why.push('too few kills');
  const bosses = ['mono', 'tess', 'elder', 'dragon', 'mecha'].reduce((s, k) => s + Math.round(num(st[k], 0, 1e6)), 0);
  const wk = P.wk && typeof P.wk === 'object' && WK_RE.test(P.wk.id) ? P.wk : null;
  return { lvl: Math.min(lvl, 999), name: String(P.name || 'Hero').slice(0, 16), bosses, wk: wk ? wk.id : null,
    wk_arena: wk ? Math.round(num(wk.arena, 0, 1e5)) : 0, wk_dun: wk ? Math.round(num(wk.dun, 0, 1e5)) : 0, flagged: why.length > 0, why };
}
function weekId() { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); }

/* ---------- HTTP ---------- */
function readBody(req) {
  return new Promise((ok, bad) => {
    let size = 0; const parts = [];
    req.on('data', c => { size += c.length; if (size > 4 * MAX_BODY) req.destroy(); else if (size <= MAX_BODY) parts.push(c); });
    req.on('end', () => { if (size > MAX_BODY) return bad(Object.assign(new Error('too big'), { code: 413 })); try { ok(parts.length ? JSON.parse(Buffer.concat(parts).toString()) : {}); } catch (e) { bad(Object.assign(new Error('bad json'), { code: 400 })); } });
    req.on('error', bad);
  });
}
let lbCache = null, lbAt = 0;
async function handle(req, res, ip, allowed) {
  const origin = req.headers.origin || '';
  const cors = allowed.includes(origin) ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Max-Age': '600' } : {};
  const out = (code, obj) => { res.writeHead(code, Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, cors)); res.end(JSON.stringify(obj)); };
  if (req.method === 'OPTIONS') { res.writeHead(allowed.includes(origin) ? 204 : 403, cors); return res.end(); }
  if (origin && !allowed.includes(origin)) return out(403, { error: 'forbidden' });
  if (!ENABLED) return out(503, { error: 'cloud saves are not switched on yet' });
  if (limited('ip:' + ip, 240, 60000)) return out(429, { error: 'slow down a little' });
  const url = new URL(req.url, 'http://x'), path = url.pathname;
  try {
    if (path === '/api/register' || path === '/api/login') {
      if (req.method !== 'POST') return out(405, { error: 'method' });
      const b = await readBody(req), disp = String(b.u || ''), p = String(b.p || ''), u = disp.toLowerCase();
      if (!/^[A-Za-z0-9_]{3,16}$/.test(disp)) return out(400, { error: 'Username: 3–16 letters, numbers or _' });
      if (p.length < 6 || p.length > 64) return out(400, { error: 'Password: 6–64 characters' });
      if (path === '/api/register') {
        if (limited('reg:' + ip, 6, 3600e3)) return out(429, { error: 'Too many new accounts from here. Try again later.' });
        const ok = await store.createAccount({ username: u, display: disp, pass: hashPass(p) });
        if (!ok) return out(409, { error: 'That username is taken. Try another one.' });
        return out(200, { u: disp, tok: makeToken(u) });
      }
      if (limited('login:' + ip, 30, 900e3) || limited('loginu:' + u, 12, 900e3)) return out(429, { error: 'Too many tries. Wait 15 minutes.' });
      const a = await store.getAccount(u);
      if (!a || !checkPass(p, a.pass)) return out(401, { error: 'Wrong username or password.' });
      return out(200, { u: a.display || disp, tok: makeToken(u) });
    }
    if (path === '/api/leaderboard') {
      if (req.method !== 'GET') return out(405, { error: 'method' });
      if (!lbCache || Date.now() - lbAt > 60000) {
        const wk = weekId();
        const [level, bosses, arena, dun] = await Promise.all([store.top('lvl'), store.top('bosses'), store.top('wk_arena', wk), store.top('wk_dun', wk)]);
        lbCache = { level: level.map(r => ({ name: r.name, lvl: r.lvl })), bosses: bosses.map(r => ({ name: r.name, bosses: r.bosses })),
          arena: arena.map(r => ({ name: r.name, n: r.wk_arena })), dun: dun.map(r => ({ name: r.name, n: r.wk_dun })), week: wk };
        lbAt = Date.now();
      }
      return out(200, lbCache);
    }
    if (path === '/api/heroes' || path.startsWith('/api/heroes/')) {
      const u = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
      if (!u) return out(401, { error: 'Please log in again.' });
      if (path === '/api/heroes') {
        if (req.method !== 'GET') return out(405, { error: 'method' });
        const rows = await store.listHeroes(u), heroes = {};
        for (const r of rows) heroes[r.hero_id] = { v: r.data.v, P: r.data.P, t: Number(r.t) || 0 };
        return out(200, { heroes });
      }
      const id = decodeURIComponent(path.slice(12));
      if (!/^h[a-z0-9]{4,30}$/.test(id)) return out(400, { error: 'bad hero id' });
      if (req.method === 'DELETE') { await store.deleteHero(u, id); return out(200, { ok: true }); }
      if (req.method !== 'PUT') return out(405, { error: 'method' });
      if (limited('put:' + u, 40, 60000)) return out(429, { error: 'saving too often' });
      const b = await readBody(req);
      if (!b || typeof b.P !== 'object' || !b.P || Array.isArray(b.P)) return out(400, { error: 'bad hero' });
      const t = Math.round(Number(b.t) || Date.now());
      const cur = await store.getHero(u, id);
      if (cur && Number(cur.t) > t) return out(200, { ok: true, kept: 'newer' }); // never overwrite a newer save with an older one
      if (!cur && (await store.listHeroes(u)).length >= MAX_HEROES) return out(400, { error: `at most ${MAX_HEROES} heroes per account` });
      const s = heroSummary(b.P);
      await store.putHero({ username: u, hero_id: id, data: { v: Number(b.v) || 3, P: b.P }, t, lvl: s.lvl, name: s.name, bosses: s.bosses,
        wk: s.wk, wk_arena: s.wk_arena, wk_dun: s.wk_dun, flagged: s.flagged, updated_at: new Date().toISOString() });
      return out(200, { ok: true, flagged: s.flagged || undefined });
    }
    return out(404, { error: 'not found' });
  } catch (e) {
    if (e.code === 413) return out(413, { error: 'too big' });
    if (e.code === 400) return out(400, { error: 'bad request' });
    console.error('api error', e.message);
    return out(500, { error: 'server problem, try again soon' });
  }
}
module.exports = { handle, ENABLED, heroSummary };
