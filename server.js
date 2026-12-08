// Night Drift — game server (no dependencies).
// Serves the game from /public and runs WebSocket rooms of up to 6 players at /ws.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const PORT = process.env.PORT || 3000;
// Walkie-talkie voice through LiveKit Cloud, when these three are set (Render → Environment).
// Without them the walkie-talkie still works through this server's own WebSocket.
const LK_URL = process.env.LIVEKIT_URL || '', LK_KEY = process.env.LIVEKIT_API_KEY || '', LK_SECRET = process.env.LIVEKIT_API_SECRET || '';
const LK_ON = !!(LK_URL && LK_KEY && LK_SECRET);
// a LiveKit access token (a JWT signed with the API secret): lets one player join one race's voice room
// and publish only a microphone, for 2 hours
function lkToken(identity, name, room){
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now()/1000);
  const body = b64({alg:'HS256', typ:'JWT'}) + '.' + b64({iss:LK_KEY, sub:identity, name, nbf:now - 10, exp:now + 7200,
    video:{room, roomJoin:true, canPublish:true, canSubscribe:true, canPublishData:false, canPublishSources:['microphone']}});
  return body + '.' + crypto.createHmac('sha256', LK_SECRET).update(body).digest('base64url');
}
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const MAX_PLAYERS = 6;
const MAPS = ['spring', 'summer', 'autumn', 'winter', 'city', 'tokyo', 'factory', 'coast', 'volcano', 'parking'];
const WEATHERS = ['auto', 'clear', 'rain', 'fog', 'snow'];
const KIT_OK = /^[0-9.]{0,40}$/;
const TICK_MS = 50;              // 20 snapshots per second
const FINISH_GRACE_MS = 40000;   // others get 40 s after the first finisher
const RACE_LIMIT_MS = 5 * 60000;
const MATCH_WAIT_MS = 8000;      // once 2 drivers are searching, wait this long for more (up to 6)

// ---------- static files ----------
const MIME = { '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.wav':'audio/wav', '.m4a':'audio/mp4', '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon', '.webp':'image/webp' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/api/config'){
    res.writeHead(200, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
    return res.end(JSON.stringify({ appUrl: process.env.BOT_APP_URL || '' }));
  }
  if (url === '/health'){ res.writeHead(200); return res.end('ok'); }
  let file = path.normalize(path.join(PUBLIC, url === '/' ? 'index.html' : url));
  if (!file.startsWith(PUBLIC)){ res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (e, data) => {
      if (e){ res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, {'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache'});
      res.end(data);
    });
  });
});

// ---------- minimal WebSocket (RFC 6455) ----------
class Conn {
  constructor(socket){
    this.s = socket; this.buf = Buffer.alloc(0); this.frags = null; this.alive = true; this.closed = false;
    socket.setNoDelay(true);
    socket.on('data', d => this.onData(d));
    socket.on('close', () => this.onClose());
    socket.on('error', () => this.onClose());
  }
  onData(d){
    this.buf = Buffer.concat([this.buf, d]);
    while (this.buf.length >= 2){
      const b0 = this.buf[0], b1 = this.buf[1], fin = b0 & 0x80, op = b0 & 0x0f, masked = b1 & 0x80;
      let len = b1 & 0x7f, off = 2;
      if (len === 126){ if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127){ if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
      if (len > 65536) return this.close();
      const mk = masked ? 4 : 0;
      if (this.buf.length < off + mk + len) return;
      let payload = Buffer.from(this.buf.subarray(off + mk, off + mk + len));
      if (masked){ const m = this.buf.subarray(off, off + 4); for (let i = 0; i < payload.length; i++) payload[i] ^= m[i & 3]; }
      this.buf = this.buf.subarray(off + mk + len);
      this.alive = true;
      if (op === 0x8) return this.close();
      if (op === 0x9){ this.frame(0xA, payload); continue; }
      if (op === 0xA) continue;
      if (op === 0x1 || op === 0x2 || op === 0x0){
        if (op !== 0x0){ this.frags = []; this.fragBin = op === 0x2; }
        if (!this.frags) continue;
        this.frags.push(payload);
        if (fin){ const msg = Buffer.concat(this.frags); this.frags = null; if (this.fragBin) this.onBinary(msg); else this.onText(msg.toString('utf8')); }
      }
    }
  }
  frame(op, data){
    if (this.closed || this.s.destroyed) return;
    const len = data.length; let h;
    if (len < 126) h = Buffer.from([0x80 | op, len]);
    else if (len < 65536){ h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(len, 2); }
    else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(len), 2); }
    this.s.write(Buffer.concat([h, data]));
  }
  send(obj){ this.frame(0x1, Buffer.from(JSON.stringify(obj))); }
  close(){ if (!this.closed){ try { this.frame(0x8, Buffer.alloc(0)); } catch(e){} } this.s.destroy(); this.onClose(); }
  onText(){}
  onBinary(){}
  onGone(){}
  onClose(){ if (this.closed) return; this.closed = true; this.onGone(); }
}

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if ((req.url || '').split('?')[0] !== '/ws' || !key) return socket.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  newPlayer(new Conn(socket));
});

// ---------- rooms ----------
const rooms = new Map();
const queue = [];   // drivers searching for random opponents
let matchTimer = null, matchAt = 0;
let nextId = 1;
const PHOTO_OK = /^https:\/\/(t\.me|telegram\.org|[a-z0-9-]+\.telegram\.org|[a-z0-9-]+\.telegram-cdn\.org)\/[^\s"'<>]*$/i;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const num = (v, d = 0) => { v = Number(v); return Number.isFinite(v) ? v : d; };

function makeCode(){
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c; do { c = Array.from({length:4}, () => A[crypto.randomInt(A.length)]).join(''); } while (rooms.has(c));
  return c;
}

function roomInfo(r){
  return { t:'room', code:r.code, host:r.host, map:r.map, weather:r.weather || 'auto', status:r.status, isPublic:r.isPublic,
    players:[...r.players.values()].map(p => ({id:p.id, name:p.name, car:p.car, color:p.color, photo:p.photo, kit:p.kit || ''})) };
}
function broadcast(r, obj, except){ const s = Buffer.from(JSON.stringify(obj)); for (const p of r.players.values()) if (p !== except) p.conn.frame(0x1, s); }
// a player may send at most 8 horn/lights messages per second (stops spam from flooding the room)
function allow(p){ const now = Date.now(); if (now - (p.rateAt || 0) > 1000){ p.rateAt = now; p.rateN = 0; } return ++p.rateN <= 8; }

function leaveRoom(p){
  unqueue(p);
  const r = p.room; if (!r) return;
  r.players.delete(p.id); p.room = null;
  if (r.players.size === 0){ clearTimeout(r.timer); rooms.delete(r.code); return; }
  if (r.host === p.id) r.host = r.players.keys().next().value;
  broadcast(r, {t:'left', id:p.id});
  broadcast(r, roomInfo(r));
  if (r.status === 'racing') checkFinish(r);
}
function joinRoom(p, r){
  if (r.players.size >= MAX_PLAYERS) return p.conn.send({t:'error', msg:'Room is full (6 players)'});
  if (r.status !== 'lobby') return p.conn.send({t:'error', msg:'A race is running in that room. Try again in a minute.'});
  leaveRoom(p);
  r.players.set(p.id, p); p.room = r;
  broadcast(r, roomInfo(r));
}

function startRace(r){
  r.status = 'racing'; r.firstFinish = 0; r.startedAt = Date.now(); r.voiceRoom = 'nd-' + r.code + '-' + r.startedAt.toString(36);
  const grid = [...r.players.keys()].sort(() => Math.random() - 0.5);
  for (const p of r.players.values()){ p.state = null; p.finished = false; p.score = 0; p.time = 0; }
  broadcast(r, {t:'start', map:r.map, weather:r.weather || 'auto', grid, in:3500});
  broadcast(r, roomInfo(r));
  clearTimeout(r.timer);
  r.timer = setTimeout(() => endRace(r), RACE_LIMIT_MS + 3500);
}
function checkFinish(r){
  if (r.status !== 'racing') return;
  const all = [...r.players.values()];
  if (all.length && all.every(p => p.finished)) return endRace(r);
  if (all.some(p => p.finished) && !r.firstFinish){
    r.firstFinish = Date.now();
    clearTimeout(r.timer); r.timer = setTimeout(() => endRace(r), FINISH_GRACE_MS);
    broadcast(r, {t:'hurry', ms:FINISH_GRACE_MS});
  }
}
function endRace(r){
  if (r.status !== 'racing') return;
  clearTimeout(r.timer);
  const list = [...r.players.values()]
    .map(p => ({id:p.id, name:p.name, car:p.car, score:Math.round(p.score), finished:p.finished, time:p.time, prog:p.state ? p.state[6] : 0}))
    .sort((a, b) => (b.finished - a.finished) || (a.finished ? a.time - b.time : b.prog - a.prog));  // sprint: finish order, then distance
  r.status = 'lobby';
  broadcast(r, {t:'results', list});
  broadcast(r, roomInfo(r));
}


// ---------- random matchmaking ----------
function queueInfo(){
  for (const q of queue) q.conn.send({t:'searching', n:queue.length, max:MAX_PLAYERS, startsIn:matchTimer ? Math.max(0, matchAt - Date.now()) : 0});
}
function unqueue(p){
  const i = queue.indexOf(p); if (i < 0) return;
  queue.splice(i, 1);
  if (queue.length < 2){ clearTimeout(matchTimer); matchTimer = null; }
  queueInfo();
}
function enqueue(p){
  if (queue.includes(p)) return;
  leaveRoom(p);
  queue.push(p);
  if (queue.length >= MAX_PLAYERS) return makeMatch();
  if (queue.length >= 2 && !matchTimer){ matchAt = Date.now() + MATCH_WAIT_MS; matchTimer = setTimeout(makeMatch, MATCH_WAIT_MS); }
  queueInfo();
}
function makeMatch(){
  clearTimeout(matchTimer); matchTimer = null;
  if (queue.length < 2) return queueInfo();
  const group = queue.splice(0, MAX_PLAYERS);
  const r = {code:makeCode(), host:group[0].id, map:MAPS[crypto.randomInt(MAPS.length)], status:'lobby', isPublic:false, players:new Map(), timer:null};
  rooms.set(r.code, r);
  for (const p of group){ r.players.set(p.id, p); p.room = r; p.conn.send({t:'matched', n:group.length}); }
  broadcast(r, roomInfo(r));
  startRace(r);
  if (queue.length >= 2){ matchAt = Date.now() + MATCH_WAIT_MS; matchTimer = setTimeout(makeMatch, MATCH_WAIT_MS); }
  queueInfo();
}

function newPlayer(conn){
  const p = {id:nextId++, conn, name:'Driver', car:'hachi', color:0xffffff, photo:'', room:null, state:null, finished:false, score:0};
  conn.send({t:'welcome', id:p.id});
  conn.onGone = () => leaveRoom(p);
  // walkie-talkie: voice frames (binary) go to everyone else in the same race, tagged with the speaker's id.
  // Up to 30 frames a second and 4 KB a frame per player; anything more is dropped.
  conn.onBinary = buf => {
    const r = p.room;
    if (!r || r.status !== 'racing' || buf.length < 2 || buf.length > 4096) return;
    const now = Date.now(); if (now - (p.vAt || 0) > 1000){ p.vAt = now; p.vN = 0; } if (++p.vN > 30) return;
    const out = Buffer.alloc(buf.length + 4); out.writeUInt32BE(p.id >>> 0, 0); buf.copy(out, 4);
    for (const q of r.players.values()) if (q !== p) q.conn.frame(0x2, out);
  };
  conn.onText = text => {
    let m; try { m = JSON.parse(text); } catch(e){ return; }
    if (!m || typeof m.t !== 'string') return;
    const r = p.room;
    switch (m.t){
      case 'hello':
        p.name = clean(m.name, 16) || 'Driver';
        p.car = clean(m.car, 16) || 'hachi';
        p.color = Math.max(0, Math.min(0xffffff, Math.floor(num(m.color, 0xffffff))));
        // Telegram profile photo: only https links on Telegram's own hosts are passed on to other players
        p.photo = typeof m.photo === 'string' && m.photo.length < 300 && PHOTO_OK.test(m.photo) ? m.photo : '';
        p.kit = typeof m.kit === 'string' && KIT_OK.test(m.kit) ? m.kit : '';     // fitted car parts (option numbers)
        if (r && r.status === 'lobby') broadcast(r, roomInfo(r));
        break;
      case 'create': {
        const nr = {code:makeCode(), host:p.id, map:MAPS.includes(m.map) ? m.map : 'spring', status:'lobby', isPublic:!!m.isPublic, players:new Map(), timer:null};
        rooms.set(nr.code, nr); joinRoom(p, nr);
        break; }
      case 'join': {
        const t = rooms.get(clean(m.code, 4).toUpperCase());
        if (!t) p.conn.send({t:'error', msg:'No room with that code'}); else joinRoom(p, t);
        break; }
      case 'quick': {
        let t = [...rooms.values()].find(x => x.isPublic && x.status === 'lobby' && x.players.size < MAX_PLAYERS && x !== r);
        if (!t){ t = {code:makeCode(), host:p.id, map:MAPS[crypto.randomInt(MAPS.length)], status:'lobby', isPublic:true, players:new Map(), timer:null}; rooms.set(t.code, t); }
        joinRoom(p, t);
        break; }
      case 'find': enqueue(p); break;
      case 'cancel': unqueue(p); p.conn.send({t:'searching', n:0, cancelled:true}); break;
      case 'leave': leaveRoom(p); p.conn.send({t:'room', code:null}); break;
      case 'map': if (r && r.host === p.id && r.status === 'lobby' && MAPS.includes(m.map)){ r.map = m.map; if (WEATHERS.includes(m.weather)) r.weather = m.weather; broadcast(r, roomInfo(r)); } break;
      case 'start': if (r && r.host === p.id && r.status === 'lobby') startRace(r); break;
      case 'chat': if (r) broadcast(r, {t:'chat', id:p.id, text:clean(m.text, 80)}); break;
      case 'horn': if (r && r.status === 'racing' && (!m.on || allow(p))) broadcast(r, {t:'horn', id:p.id, on:!!m.on}, p); break;
      case 'talk': if (r && r.status === 'racing' && (!m.on || allow(p))) broadcast(r, {t:'talk', id:p.id, on:!!m.on}, p); break;
      // a pass for this race's LiveKit voice room (only for players in the race); 'off' means use the WebSocket walkie-talkie
      case 'lk':
        if (r && r.status === 'racing' && LK_ON && allow(p)) p.conn.send({t:'lk', url:LK_URL, token:lkToken(String(p.id), p.name, r.voiceRoom)});
        else p.conn.send({t:'lk', off:true});
        break;
      case 'nitro': if (r && r.status === 'racing' && (!m.on || allow(p))) broadcast(r, {t:'nitro', id:p.id, on:!!m.on}, p); break;
      case 'lights': if (r && r.status === 'racing' && allow(p)){ p.lights = !!m.on; broadcast(r, {t:'lights', id:p.id, on:p.lights}, p); } break;
      case 's': // live car state
        if (r && r.status === 'racing' && Array.isArray(m.d) && m.d.length === 8){
          p.state = m.d.map(v => Math.round(num(v) * 100) / 100);
          p.score = Math.max(0, num(m.d[7]));
        }
        break;
      case 'finish':
        if (r && r.status === 'racing' && !p.finished){ p.finished = true; p.time = Math.max(0, Date.now() - r.startedAt - 3500); p.score = Math.max(0, num(m.score)); checkFinish(r); }
        break;
    }
  };
}

// snapshots of every racing room
setInterval(() => {
  for (const r of rooms.values()){
    if (r.status !== 'racing') continue;
    const d = [];
    for (const p of r.players.values()) if (p.state) d.push([p.id, ...p.state, p.finished ? 1 : 0]);
    if (d.length) broadcast(r, {t:'snap', d});
  }
}, TICK_MS);

// keep connections alive (Render closes idle sockets) and drop dead ones
setInterval(() => {
  for (const r of rooms.values()) for (const p of r.players.values()){
    if (!p.conn.alive) { p.conn.close(); continue; }
    p.conn.alive = false; p.conn.frame(0x9, Buffer.alloc(0));
  }
}, 25000);

server.listen(PORT, () => console.log('Night Drift running on port ' + PORT));
