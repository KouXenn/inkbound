'use strict';
/* Inkbound game server
   - Relays each player's live state ("presence") to everyone in the same world, the way the
     Claude version's room did, so the game code stays the same.
   - Worlds hold up to 40 players; extra players get a new world automatically.
   - Defences: only the game's own website may connect, message size and rate limits,
     a cap on connections per address, strict JSON checks, and dead connections are dropped. */
const http = require('http');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 8080;
// Comma-separated list of websites allowed to connect, e.g. "https://name.github.io"
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'https://kouxenn.github.io,http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
const WORLD_CAP = 40;
const PRESENCE_MAX = 4096;      // bytes of one player's state
const MSG_MAX = 8192;           // bytes of one incoming message
const RATE = 40, BURST = 80;    // messages per second per player
const PER_IP = 6;               // open connections per address
const TICK_MS = 66;             // ~15 updates a second

const worlds = [];              // [{id, players: Map<peer, player>}]
const ipCount = new Map();

function newWorld() { const w = { id: worlds.length + 1, players: new Map() }; worlds.push(w); return w; }
function pickWorld() { return worlds.find(w => w.players.size < WORLD_CAP) || newWorld(); }

const SAFE_KEY = /^[A-Za-z_][A-Za-z0-9_]{0,31}$/;
function cleanPatch(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const out = Object.create(null); let n = 0;
  for (const k of Object.keys(p)) {
    if (!SAFE_KEY.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') return null;
    if (++n > 48) return null;
    out[k] = p[k];
  }
  return out;
}
function depthOk(v, d = 0) {
  if (d > 8) return false;
  if (v && typeof v === 'object') { for (const k in v) if (!depthOk(v[k], d + 1)) return false; }
  return true;
}

const api = require('./api');
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) { api.handle(req, res, clientIp(req), ALLOWED); return; }
  if (req.url === '/health') {
    const o = String(req.headers.origin || '');
    res.writeHead(200, Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, ALLOWED.includes(o) ? { 'Access-Control-Allow-Origin': o, 'Vary': 'Origin' } : {}));
    res.end(JSON.stringify({ ok: true, cloud: api.ENABLED, worlds: worlds.map(w => w.players.size) }));
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Inkbound game server');
});

const wss = new WebSocketServer({
  server, path: '/ws', maxPayload: MSG_MAX, perMessageDeflate: false,
  verifyClient: (info, done) => {
    const origin = String(info.origin || info.req.headers.origin || '').replace(/\/$/, '');
    if (!ALLOWED.includes(origin)) return done(false, 403, 'Forbidden');
    const ip = clientIp(info.req);
    if ((ipCount.get(ip) || 0) >= PER_IP) return done(false, 429, 'Too many connections');
    done(true);
  }
});

function clientIp(req) {
  const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return f || req.socket.remoteAddress || '?';
}
function send(ws, obj) { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); }

wss.on('connection', (ws, req) => {
  const ip = clientIp(req); ipCount.set(ip, (ipCount.get(ip) || 0) + 1);
  const world = pickWorld();
  const me = { peer: crypto.randomBytes(9).toString('base64url'), ws, presence: {}, size: 2, updatedAt: Date.now(), dirty: false, tokens: BURST, last: Date.now(), alive: true };
  world.players.set(me.peer, me);
  send(ws, { t: 'hello', you: me.peer, world: world.id, peers: [...world.players.values()].map(p => [p.peer, p.presence, p.updatedAt]) });
  for (const p of world.players.values()) if (p !== me) send(p.ws, { t: 'join', peer: me.peer, presence: me.presence, at: me.updatedAt });

  ws.on('pong', () => { me.alive = true; });
  ws.on('message', (buf, isBinary) => {
    const now = Date.now();
    me.tokens = Math.min(BURST, me.tokens + (now - me.last) * RATE / 1000); me.last = now;
    if (me.tokens < 1) return;           // over the rate limit: drop
    me.tokens -= 1;
    if (isBinary) return;
    let msg; try { msg = JSON.parse(buf.toString('utf8')); } catch { return; }
    if (!msg || msg.t !== 'p') return;
    const patch = cleanPatch(msg.d); if (!patch || !depthOk(patch)) return;
    const next = Object.assign(Object.create(null), me.presence);
    for (const k of Object.keys(patch)) { if (patch[k] === null) delete next[k]; else next[k] = patch[k]; }
    const text = JSON.stringify(next);
    if (Buffer.byteLength(text) > PRESENCE_MAX) { send(ws, { t: 'err', code: 'too_big' }); return; }
    me.presence = JSON.parse(text); me.updatedAt = now; me.dirty = true;
  });
  ws.on('close', () => {
    world.players.delete(me.peer);
    ipCount.set(ip, Math.max(0, (ipCount.get(ip) || 1) - 1)); if (!ipCount.get(ip)) ipCount.delete(ip);
    for (const p of world.players.values()) send(p.ws, { t: 'left', peer: me.peer });
  });
  ws.on('error', () => {});
});

// Send everyone the players whose state changed since the last tick.
setInterval(() => {
  for (const w of worlds) {
    const up = [];
    for (const p of w.players.values()) if (p.dirty) { p.dirty = false; up.push([p.peer, p.presence, p.updatedAt]); }
    if (!up.length) continue;
    const msg = JSON.stringify({ t: 'up', up });
    for (const p of w.players.values()) if (p.ws.readyState === 1 && p.ws.bufferedAmount < 1 << 20) p.ws.send(msg);
  }
}, TICK_MS);

// Drop connections that stopped answering.
setInterval(() => {
  for (const ws of wss.clients) { if (ws._ink === false) { ws.terminate(); continue; } ws._ink = false; ws.ping(); }
}, 20000);
wss.on('connection', ws => { ws._ink = true; ws.on('pong', () => { ws._ink = true; }); });

server.listen(PORT, () => console.log(`Inkbound server on :${PORT}, allowed: ${ALLOWED.join(' ')}`));
