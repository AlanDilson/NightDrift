// Night Drift — game client.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, THEMES, MAP_KEYS, mapReady, loadMapAssets } from './world.js';
import { Sfx } from './audio.js';
import { CARS, RETIRED, carById, PAINTS, UPGRADES, MAX_LVL, upgradeCost, carStats, buildCar, loadCarModel, wheelInfo } from './cars.js';
import { tune, newCar, placeOn, step, collide, wrapA, ground } from './physics.js';
import { save, load, persist } from './store.js';
import { Net } from './net.js';
import { buildGarage } from './garage.js';

{
const $ = id => document.getElementById(id);
const tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData !== undefined ? window.Telegram.WebApp : null;
const inTelegram = !!(tg && tg.initData);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const hex = c => '#' + c.toString(16).padStart(6, '0');
const haptic = (kind) => { try { if (!tg || !tg.HapticFeedback) return; if (kind === 'ok') tg.HapticFeedback.notificationOccurred('success'); else tg.HapticFeedback.impactOccurred(kind || 'light'); } catch(e){} };
const loadBar = p => { $('loadBar').style.width = p + '%'; };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(56, 1, 0.5, 2000);
const pmrem = new THREE.PMREMGenerator(renderer);
let composer = null, renderPass = null, bloom = null;
let hi = true;

function applyQuality(){
  hi = save.quality === 'high';
  renderer.setPixelRatio(Math.min(devicePixelRatio, hi ? 2 : 1.25));
  renderer.shadowMap.enabled = hi;
  $('bQuality').textContent = 'Graphics: ' + (hi ? 'High' : 'Low');
  if (hi && !composer){
    composer = new EffectComposer(renderer);
    renderPass = new RenderPass(new THREE.Scene(), camera);
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.45, 1.0);
    composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  resize();
}
function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h); camera.aspect = w/h; baseFov = camera.fov = w < h ? 60 : 50; camera.updateProjectionMatrix();
  if (composer){ composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
}
addEventListener('resize', resize);
function draw(scene){
  if (hi && composer){ renderPass.scene = scene; composer.render(); }
  else renderer.render(scene, camera);
}

// ---------- garage / menu backdrop scene (built after settings load) ----------
let gscene = null, garageEnv = null;
function initGarage(){
  const G = buildGarage(hi);
  gscene = G.scene;
  // the car's paint and glass reflect the room itself: capture it from about bonnet height
  G.room.position.y = -1.0;
  garageEnv = pmrem.fromScene(gscene, 0.025, 0.1, 60).texture;
  G.room.position.y = 0;
  gscene.environment = garageEnv;
}
// night-sky reflections for the race maps, tinted per season
let raceEnv = null;
function skyEnv(th){
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16), cols = [];
  const topC = new THREE.Color(th.skyTop), hor = new THREE.Color(th.fog), gr = new THREE.Color(th.ground).multiplyScalar(0.35);
  for (let i = 0; i < g.attributes.position.count; i++){ const y = g.attributes.position.getY(i)/10; const c = y >= 0 ? hor.clone().lerp(topC, Math.min(1, y*2)) : hor.clone().lerp(gr, Math.min(1, -y*4)); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide})));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 8), new THREE.MeshBasicMaterial({color:new THREE.Color(th.sun).multiplyScalar(3)})); moon.position.set(-5, 6, 5); s.add(moon);
  // a few road lamps / headlight glints for crisp highlights on the paint
  [[6, 1.5, 3], [-6, 1.2, -4], [2, 2, -7]].forEach(([x, y, z]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({color:0xfff0d0})); l.position.set(x, y, z); s.add(l); });
  const t = pmrem.fromScene(s, 0.02).texture; g.dispose(); return t;
}
let gcar = null, gIndex = 0, gAngle = 0.6;
function showGarageCar(def, color){
  if (gcar){ gscene.remove(gcar.root); gcar.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  gcar = buildCar(def, color, hi); gcar.root.position.y = 0.14; gcar.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); gscene.add(gcar.root);
}

// ---------- UI helpers ----------
const screens = ['menu', 'garage', 'online', 'search', 'lobby', 'results'];
let screen = 'menu';
function show(name){
  screen = name;
  for (const s of screens) $('s-' + s).classList.toggle('on', s === name);
  $('hud').classList.toggle('on', name === 'race');
  document.querySelectorAll('.coinVal').forEach(e => e.textContent = save.coins.toLocaleString());
  if (tg && tg.BackButton){ try { if (name === 'menu' || name === 'race') tg.BackButton.hide(); else tg.BackButton.show(); } catch(e){} }
  if (name === 'menu') renderMenu();
  if (name === 'garage') renderGarage();
  if (name === 'lobby' && room) renderLobby();
  if (name !== 'race' && name !== 'results'){ const def = name === 'garage' ? CARS[gIndex] : carById(save.sel); showGarageCar(def, paintOf(def)); }
}
let toastT = 0;
function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const paintOf = def => save.paint[def.id] != null ? save.paint[def.id] : def.color;
const MAP_SVG = {
  spring:['#3c4a3a', '#3d3b4a', '#f7b8cb', 'blob'], summer:['#b0603a', '#4a4446', '#4f7a3a', 'cactus'], autumn:['#4a3c2a', '#3a3740', '#e98a2a', 'blob'], winter:['#8a9ac4', '#30364d', '#1f3b48', 'pine']
};
const ICON = {
  blob:c => `<circle cx="17" cy="13" r="7" fill="${c}"/><circle cx="33" cy="11" r="6" fill="${c}"/><circle cx="70" cy="13" r="7" fill="${c}"/>`,
  pine:c => `<path d="M12 22l5-14 5 14zM28 18l4-12 4 12zM66 20l5-14 5 14z" fill="${c}"/>`,
  cactus:c => `<path d="M16 22V6h4v16zM12 14h4v-5h-3v-2h3M20 12h4V7" stroke="${c}" stroke-width="3" fill="none"/><rect x="62" y="6" width="20" height="10" fill="#9c4426"/><rect x="65" y="2" width="14" height="5" fill="#c86f3c"/>`
};
function mapChips(el, selected, onPick, disabled){
  el.innerHTML = Object.keys(THEMES).map(k => { const [g, r, t, ic] = MAP_SVG[k];
    return `<button class="map${k === selected ? ' sel' : ''}" data-m="${k}" ${disabled ? 'disabled' : ''}><svg viewBox="0 0 90 44"><rect width="90" height="44" fill="${g}"/><path d="M-4 44Q40 14 94 22V32Q44 26 6 48Z" fill="${r}"/><path d="M2 46Q42 20 94 27" stroke="#d9b52f" stroke-width="1" fill="none"/>${ICON[ic](t)}</svg><span>${esc(THEMES[k].name)}<small>${esc(THEMES[k].sub)}</small></span></button>`; }).join('');
  el.querySelectorAll('.map').forEach(b => b.onclick = () => { if (!disabled) onPick(b.dataset.m); });
}

// ---------- menu ----------
let soloMap = 'spring';
function renderMenu(){
  $('menuCar').textContent = carById(save.sel).name;
  $('menuBest').textContent = 'Best ' + save.best.toLocaleString();
  mapChips($('mapsSolo'), soloMap, m => { soloMap = m; preloadMap(m); renderMenu(); });
}
$('bSound').onclick = () => { save.sound = !save.sound; persist(); sfx.unlock(); sfx.setOn(save.sound); $('bSound').textContent = save.sound ? '🔊' : '🔇'; };
$('bQuality').onclick = () => { save.quality = save.quality === 'high' ? 'low' : 'high'; persist(); applyQuality(); show('menu'); };
$('bSolo').onclick = () => startSolo();
$('bDemo').onclick = () => { sfx.unlock(); startDemo(MAP_KEYS.indexOf(soloMap)); };
$('bGarage').onclick = () => { gIndex = Math.max(0, CARS.findIndex(c => c.id === save.sel)); show('garage'); };
$('bOnline').onclick = () => { $('iName').value = save.name || tgName() || ''; show('online'); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => goBack());
function goBack(){
  if (screen === 'lobby'){ net.send({t:'leave'}); show('online'); }
  else if (screen === 'search'){ cancelSearch(); }
  else if (screen === 'race'){ $('pause').classList.add('on'); }
  else show('menu');
}

// ---------- garage ----------
function renderGarage(){
  const def = CARS[gIndex], owned = save.owned.includes(def.id), up = save.up[def.id] || {};
  $('gName').textContent = def.name + (owned ? '' : ' · locked');
  $('gDesc').textContent = def.desc;
  const st = carStats(def, up);
  $('gStats').innerHTML = UPGRADES.map(u => { const b = def.stats[u.stat], tot = st[u.stat];
    return `<div class="stat"><span>${u.desc}</span><div class="track"><i class="b" style="width:${b/13*100}%"></i><i class="u" style="width:${(tot - b)/13*100}%"></i></div></div>`; }).join('');
  // paint and upgrades are shown for every car; paint can be tried on any car, upgrades need the car
  $('gOwned').style.display = '';
  $('gLocked').style.display = owned ? 'none' : '';
  $('gNote').textContent = owned ? '' : (save.coins >= def.price ? 'Buy this car to upgrade it. Paint colours can be tried now.' : `Buy this car to upgrade it — you need ${(def.price - save.coins).toLocaleString()} more coins. Paint colours can be tried now.`);
  $('gNote').style.display = owned ? 'none' : '';
  $('gBuy').innerHTML = `BUY · <span class="coin"></span> ${def.price.toLocaleString()}`; $('gBuy').disabled = save.coins < def.price;
  const cur = paintOf(def);
  $('gPaints').innerHTML = [def.color, ...PAINTS.filter(c => c !== def.color)].map(c => `<button class="paint${c === cur ? ' sel' : ''}" data-c="${c}" style="background:${hex(c)}" aria-label="Paint ${hex(c)}"></button>`).join('');
  $('gPaints').querySelectorAll('.paint').forEach(b => b.onclick = () => { save.paint[def.id] = +b.dataset.c; persist(); renderGarage(); showGarageCar(def, paintOf(def)); });
  $('gUps').innerHTML = UPGRADES.map(u => { const l = up[u.key] || 0, cost = upgradeCost(def, l);
    const label = !owned ? 'Locked' : l >= MAX_LVL ? 'MAX' : `<span class="coin"></span>${cost.toLocaleString()}`;
    return `<div class="up"><div><b>${u.name}</b> <span class="dim small">${u.desc}</span><div class="pips">${Array.from({length:MAX_LVL}, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>
      <button data-u="${u.key}" ${!owned || l >= MAX_LVL || save.coins < cost ? 'disabled' : ''}>${label}</button></div>`; }).join('');
  $('gUps').querySelectorAll('button').forEach(b => b.onclick = () => {
    const k = b.dataset.u, l = up[k] || 0, cost = upgradeCost(def, l);
    if (!owned || l >= MAX_LVL || save.coins < cost) return;
    save.coins -= cost; save.up[def.id] = Object.assign({}, up, {[k]:l + 1}); persist(); haptic('ok'); show('garage');
  });
  $('gSelect').style.display = owned ? '' : 'none';
  $('gSelect').textContent = save.sel === def.id ? 'SELECTED' : 'SELECT';
  $('gSelect').disabled = save.sel === def.id;
}
$('gPrev').onclick = () => { gIndex = (gIndex + CARS.length - 1) % CARS.length; show('garage'); };
$('gNext').onclick = () => { gIndex = (gIndex + 1) % CARS.length; show('garage'); };
$('gBuy').onclick = () => { const def = CARS[gIndex]; if (save.coins < def.price) return toast('Not enough coins yet — drift more!');
  save.coins -= def.price; save.owned.push(def.id); save.sel = def.id; persist(); haptic('ok'); toast(def.name + ' is yours!'); show('garage'); };
$('gSelect').onclick = () => { save.sel = CARS[gIndex].id; persist(); renderGarage(); if (room) net.send(helloMsg()); };

// ---------- online ----------
const tgName = () => { try { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user; return u ? (u.first_name || u.username || '').slice(0, 16) : ''; } catch(e){ return ''; } };
let room = null, appUrl = '', pendingJoin = null;
const helloMsg = () => ({t:'hello', name:save.name || tgName() || 'Driver', car:save.sel, color:paintOf(carById(save.sel)), photo:tgPhoto()});
const net = new Net({
  welcome(){ net.send(helloMsg()); $('netStatus').textContent = 'Connected'; },
  searching(m){ if (m.cancelled) return; lastSearch = {n:m.n, startsIn:m.startsIn, at:performance.now()}; if (screen === 'search') renderSearch(m.n, m.startsIn); },
  matched(m){ clearInterval(searchTick); haptic('ok'); toast(m.n + ' drivers matched — get ready!'); },
  room(m){
    if (!m.code){ room = null; if (screen === 'lobby') show('online'); return; }
    room = m;
    if (screen !== 'race' && screen !== 'results') show('lobby');
    if (screen === 'lobby') renderLobby();
  },
  error(m){ toast(m.msg); },
  start(m){ startOnline(m); },
  snap(m){ onSnap(m); },
  left(m){ if (race && race.mode === 'online') removeEnt(m.id); },
  horn(m){ const e = race && race.mode === 'online' && race.ents.find(x => x.id === m.id && x !== race.local); if (!e) return;
    e.horn = m.on; if (m.on){ const s = hornMix(e); sfx.hornOn('p' + e.id, s.vol, s.pan, hornPitch(e)); } else sfx.hornOff('p' + e.id); },
  lights(m){ const e = race && race.mode === 'online' && race.ents.find(x => x.id === m.id && x !== race.local); if (e && e.model.lights) e.model.lights.set(m.on); },
  hurry(m){ if (race && !race.finished) flashMsg('First driver finished — ' + Math.round(m.ms/1000) + 's left!'); },
  results(m){ if (race && race.mode === 'online') showOnlineResults(m.list); },
  close(){
    $('netStatus').textContent = 'Disconnected';
    if (!room && (screen === 'online' || screen === 'search')){ toast('Could not reach the game server'); if (screen === 'search') show('online'); }
    if (room){ room = null; toast('Lost connection to the server'); if (race && race.mode === 'online') endRace(); show('online'); }
  }
});
function ensureNet(){ save.name = ($('iName').value || '').trim().slice(0, 16) || tgName() || 'Driver'; persist(); net.connect(); net.send(helloMsg()); $('netStatus').textContent = 'Connecting…'; }
$('bFind').onclick = () => startSearch();
let searchT0 = 0, searchTick = null;
function startSearch(){
  ensureNet(); net.send({t:'find'});
  searchT0 = performance.now(); renderSearch(1, 0); show('search');
  clearInterval(searchTick); searchTick = setInterval(() => { if (screen !== 'search') return clearInterval(searchTick); renderSearch(lastSearch.n, lastSearch.startsIn - (performance.now() - lastSearch.at)); }, 250);
}
let lastSearch = {n:1, startsIn:0, at:0};
function renderSearch(n, startsIn){
  n = Math.max(1, n || 1);
  $('sDots').innerHTML = Array.from({length:6}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  const secs = Math.ceil(Math.max(0, startsIn)/1000), waited = (performance.now() - searchT0)/1000;
  $('sTitle').textContent = n >= 2 ? `${n} drivers found!` : 'Finding opponents…';
  $('sInfo').textContent = n >= 2 ? (secs > 0 ? `Race starts in ${secs}s — waiting for more drivers` : 'Starting…') : `Searching for drivers online · ${Math.floor(waited)}s`;
  $('bAiInstead').style.display = n < 2 && waited > 20 ? '' : 'none';
}
function cancelSearch(){ net.send({t:'cancel'}); clearInterval(searchTick); show('online'); }
$('bCancel').onclick = () => cancelSearch();
$('bAiInstead').onclick = () => { net.send({t:'cancel'}); clearInterval(searchTick); startSolo(); };
$('bCreate').onclick = () => { ensureNet(); net.send({t:'create', map:soloMap, isPublic:false}); };
$('bJoin').onclick = () => { const c = $('iCode').value.trim().toUpperCase(); if (c.length !== 4) return toast('Enter the 4-letter room code'); ensureNet(); net.send({t:'join', code:c}); };
$('iCode').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
$('bLeave').onclick = () => { net.send({t:'leave'}); room = null; show('online'); };
$('bStart').onclick = () => net.send({t:'start'});
$('bInvite').onclick = () => {
  if (!room) return;
  const link = appUrl ? appUrl + '?startapp=' + room.code : '';
  const text = 'Drift with me in Night Drift! Room code: ' + room.code;
  if (tg && inTelegram && link){ try { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text)); return; } catch(e){} }
  const copy = link ? text + '\n' + link : text;
  if (navigator.clipboard) navigator.clipboard.writeText(copy).then(() => toast('Invite copied — send it to your friends'), () => toast('Room code: ' + room.code));
  else toast('Room code: ' + room.code);
};
function renderLobby(){
  $('lCode').textContent = room.code;
  const host = room.host === net.id, ps = room.players;
  $('lPlayers').innerHTML = ps.map(p => `<div class="pl"><span class="sw" style="background:${hex(p.color)}"></span><span class="nm">${esc(p.name)}${p.id === room.host ? ' ★' : ''}${p.id === net.id ? ' (you)' : ''}</span><span class="cr">${esc(carById(p.car).name)}</span></div>`).join('')
    + Array.from({length:6 - ps.length}, () => '<div class="pl empty">Empty slot</div>').join('');
  mapChips($('mapsLobby'), room.map, m => net.send({t:'map', map:m}), !host);
  preloadMap(room.map);
  $('bStart').style.display = host ? '' : 'none';
  $('lWait').textContent = host ? (ps.length < 2 ? 'You can start alone or wait for friends to join.' : '') : 'Waiting for the host to start…';
}

// ---------- race ----------
let race = null;
const keys = {}, touches = new Map();
const sfx = new Sfx();
const ui = {score:$('hScore'), pos:$('hPos'), dist:$('hDist'), fill:$('hFill'), marks:$('hMarks'), drift:$('hDrift'), mult:$('hMult'), pop:$('hPop'), msg:$('hMsg'), kmh:$('hKmh'), padL:$('padL'), padR:$('padR'), stand:$('stand'), mini:$('mini'), count:$('count')};

// ---------- driver portraits: Telegram profile photo, or a racing-helmet icon ----------
const PHOTO_OK = /^https:\/\/(t\.me|telegram\.org|[a-z0-9-]+\.telegram\.org|[a-z0-9-]+\.telegram-cdn\.org)\//i;
const tgPhoto = () => { try { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user; return u && u.photo_url && PHOTO_OK.test(u.photo_url) ? u.photo_url : ''; } catch(e){ return ''; } };
function helmet(color, name){
  const c = hex(color), ch = esc((String(name || '?').trim()[0] || '?').toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1b1830"/>`
    + `<path d="M10 40c0-16 10-28 25-28 12 0 20 9 20 22v10c0 3-2 5-5 5H16c-3 0-6-3-6-6z" fill="${c}"/>`
    + `<path d="M28 27h24c2 0 3 2 3 4v6H30c-3 0-5-2-5-5s1-5 3-5z" fill="#101018"/><path d="M32 29h16" stroke="#ffffff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`
    + `<path d="M12 44h40" stroke="#000" stroke-opacity=".25" stroke-width="3"/><text x="21" y="42" font-family="Arial" font-weight="700" font-size="13" fill="#fff" fill-opacity=".9" text-anchor="middle">${ch}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const portrait = e => e.photo && PHOTO_OK.test(e.photo) ? e.photo : helmet(e.color, e.name);

// ---------- minimap of the whole road ----------
let mini = null;
function buildMini(track){
  const cv = ui.mini, dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 112, H = cv.clientHeight || 150;
  cv.width = W*dpr; cv.height = H*dpr;
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of track.P){ minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const pad = 10, k = Math.min((W - pad*2)/(maxX - minX || 1), (H - pad*2)/(maxZ - minZ || 1));
  const ox = (W - (maxX - minX)*k)/2, oy = (H - (maxZ - minZ)*k)/2;
  // the road runs "up" the map; screen right = world −x (matches the chase camera)
  const map = (x, z) => [((maxX - x)*k + ox)*dpr, ((maxZ - z)*k + oy)*dpr];
  const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const g = bg.getContext('2d');
  const path = () => { g.beginPath(); track.P.forEach((p, i) => { if (i % 3) return; const [x, y] = map(p.x, p.z); i ? g.lineTo(x, y) : g.moveTo(x, y); }); };
  g.lineJoin = g.lineCap = 'round';
  path(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 7*dpr; g.stroke();
  path(); g.strokeStyle = 'rgba(255,255,255,.82)'; g.lineWidth = 3.2*dpr; g.stroke();
  const mark = (i, col) => { const [x, y] = map(track.P[i].x, track.P[i].z); g.fillStyle = col; g.beginPath(); g.arc(x, y, 3.5*dpr, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = dpr; g.stroke(); };
  mark(track.start, '#3ad06a'); mark(track.finish, '#ffd84a');
  mini = {cv, ctx:cv.getContext('2d'), bg, map, dpr, t:0};
}
function drawMini(dt){
  if (!mini || !race) return;
  mini.t -= dt; if (mini.t > 0) return; mini.t = 0.08;
  const {ctx, bg, map, dpr} = mini;
  ctx.clearRect(0, 0, bg.width, bg.height); ctx.drawImage(bg, 0, 0);
  const me = race.local;
  for (const e of race.ents.slice().sort((a, b) => (a === me) - (b === me))){
    const [x, y] = map(e.phys.x, e.phys.z), big = e === me;
    if (big){ // arrow showing the player's heading
      // world forward (sin h, cos h) appears on the map as (−sin h, −cos h), so the up-pointing arrow turns by −h
      ctx.save(); ctx.translate(x, y); ctx.rotate(-e.phys.h);
      ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2*dpr;
      ctx.beginPath(); ctx.moveTo(0, -7*dpr); ctx.lineTo(5*dpr, 5*dpr); ctx.lineTo(0, 2.5*dpr); ctx.lineTo(-5*dpr, 5*dpr); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else {
      ctx.fillStyle = hex(e.color); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2*dpr;
      ctx.beginPath(); ctx.arc(x, y, 3.6*dpr, 0, 7); ctx.fill(); ctx.stroke();
    }
  }
}

// ---------- live standings (top right) ----------
function buildStandings(){
  ui.stand.innerHTML = '';
  for (const e of race.ents){
    const row = document.createElement('div'); row.className = 'st' + (e === race.local ? ' me' : '');
    row.style.setProperty('--c', hex(e.color));
    const rk = document.createElement('span'); rk.className = 'rk';
    const img = document.createElement('img'); img.alt = ''; img.referrerPolicy = 'no-referrer'; img.src = portrait(e); img.onerror = () => { img.onerror = null; img.src = helmet(e.color, e.name); };
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = e.name;
    const ok = document.createElement('span'); ok.className = 'ok';
    row.append(rk, img, nm, ok); ui.stand.append(row);
    e.row = {row, rk, ok, idx:-1};
  }
  ui.stand.style.height = race.ents.length*32 + 'px';
}
let standT = 0;
function updStandings(order, dt){
  standT -= dt; if (standT > 0) return; standT = 0.2;
  order.forEach((e, i) => { const r = e.row; if (!r) return;
    if (r.idx !== i){ r.idx = i; r.row.style.transform = `translateY(${i*32}px)`; r.rk.textContent = i + 1; }
    const done = e.finT != null ? '✓' : ''; if (r.ok.textContent !== done) r.ok.textContent = done; });
}

function makeEnt(world, p, kind, i){
  const def = carById(p.car), model = buildCar(def, p.color, hi);
  world.scene.add(model.root);
  const up = kind === 'local' ? save.up[def.id] : null;
  const e = {id:p.id, name:p.name, color:p.color, photo:p.photo || '', def, kind, model, phys:newCar(), tune:tune(carStats(def, up)), score:0, fin:false, net:null, ai:null};
  return e;
}
function startRaceCommon(mode, map, grid, countdownMs){
  if (race) endRace();
  const world = buildWorld(map, save.quality);
  if (raceEnv) raceEnv.dispose();
  raceEnv = skyEnv(world.theme);
  world.scene.environment = raceEnv;
  const tr = world.track;
  const ents = grid.map((p, i) => {
    const e = makeEnt(world, p, p.kind, i);
    const s = tr.start - 6 - Math.floor(i/2)*9, lat = i % 2 ? -3 : 3;
    placeOn(e.phys, tr, s, lat);
    if (e.kind === 'ai') e.ai = {s, v:0, lane:lat, skill:p.skill || 1};
    if (e.kind === 'remote') e.net = {x:e.phys.x, z:e.phys.z, h:e.phys.h, va:e.phys.va, spd:0, slip:0, t:performance.now()};
    return e;
  });
  const me = ents.find(e => e.kind === 'local');
  let spot = null;
  if (hi){
    // headlight: from the front of the car, aimed down the road, in the car's lamp colour (lights guardrails, trees, petals)
    const fr = me.model.front || 2.2; spot = new THREE.SpotLight(me.model.lights ? me.model.lights.color : 0xfff0d0, 80, 46, 0.5, 0.9, 1.2);
    spot.position.set(0, 0.65, fr + 0.05); spot.target.position.set(0, 0, fr + 16); me.model.root.add(spot, spot.target);
  }
  race = {mode, map, world, ents, local:me, spot, lightsOn:true, hornOn:false, goAt:performance.now() + countdownMs, lastCount:-1, time:0, score:0, driftPts:0, driftIdle:0, stuck:0, finished:false, paused:false, sendT:0};
  setLights(lightsPref, true);
  const f = me.phys; camera.position.set(f.x - Math.sin(f.h)*10, 9 + f.y, f.z - Math.cos(f.h)*10); camDir.set(Math.sin(f.h), Math.cos(f.h)); look.set(f.x, f.y, f.z); camYaw = f.h; camRoll = 0; camPosSet = false;
  $('bPause').textContent = mode === 'solo' ? '❚❚' : '✕';
  ui.marks.innerHTML = ents.map(e => `<i class="${e === me ? 'me' : ''}" style="background:${hex(e.color)}"></i>`).join('');
  ui.msg.textContent = '';
  sfx.unlock(); sfx.idle();
  show('race');
  buildMini(tr); buildStandings();
}
// imported maps are downloaded the first time they are raced (with a progress bar)
async function ensureMap(key, quiet){
  if (mapReady(key)) return true;
  const L = $('loading');
  if (!quiet){ L.classList.remove('hide'); $('loadTxt').textContent = 'Loading ' + THEMES[key].name + ' map…'; loadBar(5); }
  try { await loadMapAssets(key, p => { if (!quiet) loadBar(5 + p*90); }); }
  catch(e){ console.warn(e); if (!quiet){ toast('Could not load the ' + THEMES[key].name + ' map'); L.classList.add('hide'); } return false; }
  if (!quiet){ loadBar(100); setTimeout(() => L.classList.add('hide'), 200); }
  return true;
}
const preloadMap = key => { if (!mapReady(key)) loadMapAssets(key).catch(() => {}); };
async function startSolo(){
  if (!await ensureMap(soloMap)) return;
  // a sprint against three AI drivers; you start third on the grid
  const me = {id:0, name:save.name || tgName() || 'You', car:save.sel, color:paintOf(carById(save.sel)), kind:'local', photo:tgPhoto()};
  const pool = CARS.filter(c => c.id !== save.sel).sort(() => Math.random() - 0.5);
  const names = ['Kenji', 'Yuki', 'Rina', 'Taro', 'Sora', 'Mika'].sort(() => Math.random() - 0.5);
  // rivals get their own paint so you can tell them apart (all cars come white from the factory)
  const rivalPaint = PAINTS.filter(c => c !== paintOf(carById(save.sel)) && c !== 0xe9e9f2 && c !== 0xf2f1ec).sort(() => Math.random() - 0.5);
  const ai = [0, 1, 2].map(i => ({id:-1 - i, name:names[i], car:pool[i].id, color:rivalPaint[i], kind:'ai', skill:[1.0, 0.96, 0.92][i]}));
  startRaceCommon('solo', soloMap, [ai[0], ai[1], me, ai[2]], 3500);
}
async function startOnline(m){
  if (!room) return;
  const arrived = performance.now();
  if (!await ensureMap(m.map)) return;
  m = Object.assign({}, m, {in:Math.max(1200, m.in - (performance.now() - arrived))});
  const byId = new Map(room.players.map(p => [p.id, p]));
  const grid = m.grid.filter(id => byId.has(id)).map(id => Object.assign({}, byId.get(id), {kind:id === net.id ? 'local' : 'remote'}));
  if (!grid.some(p => p.kind === 'local')) return;
  startRaceCommon('online', m.map, grid, m.in);
}
function endRace(){
  if (!race) return;
  $('hBot').style.visibility = '';
  race.world.dispose(); race = null; touches.clear(); sfx.silence(); sfx.hornsOff();
}
function removeEnt(id){
  const i = race.ents.findIndex(e => e.id === id); if (i < 0) return;
  const gone = race.ents[i]; race.world.scene.remove(gone.model.root); if (gone.row) gone.row.row.remove(); race.ents.splice(i, 1); ui.stand.style.height = race.ents.length*32 + 'px';
  ui.marks.innerHTML = race.ents.map(e => `<i class="${e === race.local ? 'me' : ''}" style="background:${hex(e.color)}"></i>`).join('');
}
function onSnap(m){
  if (!race || race.mode !== 'online') return;
  const now = performance.now();
  for (const r of m.d){
    const [id, x, z, h, va, spd, slip, prog, score, fin] = r;
    if (id === net.id) continue;
    const e = race.ents.find(q => q.id === id); if (!e) continue;
    e.net = {x, z, h, va, spd, slip, t:now}; e.score = score; e.phys.prog = prog;
    if (fin && !e.fin){ e.fin = true; e.finT = race.time; }
  }
}

// ---------- scoring ----------
function popup(text, color){ ui.pop.textContent = text; ui.pop.style.color = color; ui.pop.classList.remove('show'); void ui.pop.offsetWidth; ui.pop.classList.add('show'); }
function bank(){ if (race.driftPts > 30){ race.score += race.driftPts; popup('+' + Math.round(race.driftPts).toLocaleString(), '#ffd84a'); sfx.chime(); if (race.driftPts > 1500) haptic('ok'); } race.driftPts = 0; }
function lose(msg){ if (race.driftPts > 30) popup(msg, '#ff6b6b'); race.driftPts = 0; }
let msgT = 0;
function flashMsg(t){ ui.msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => ui.msg.textContent = '', 3500); }
const fmtTime = s => { const m = Math.floor(s/60), r = s - m*60; return m + ':' + r.toFixed(2).padStart(5, '0'); };
// race order: finished cars by finish time, then everyone else by distance
function standings(){
  return race.ents.slice().sort((a, b) => (a.finT != null) !== (b.finT != null) ? (a.finT != null ? -1 : 1) : a.finT != null ? a.finT - b.finT : b.phys.prog - a.phys.prog);
}

// ---------- per-frame updates ----------
function readInput(){
  let v = 0;
  for (const s of touches.values()) v += s;
  if (keys.ArrowLeft || keys.KeyA) v -= 1; if (keys.ArrowRight || keys.KeyD) v += 1;
  v = Math.max(-1, Math.min(1, v));
  ui.padL.classList.toggle('on', v < 0); ui.padR.classList.toggle('on', v > 0);
  return v;
}
// AI drivers follow the road, slow for bends, and stay close to the player (mild rubber band)
function updAI(e, dt, track, player, frozen){
  const c = e.phys, a = e.ai;
  if (frozen){ c.spd = 0; return; }
  let kk = 0; const base = track.wrap(a.s);
  for (let j = 0; j < 36; j += 3) kk = Math.max(kk, Math.abs(track.K[track.wrap(base + j)]));
  let target = Math.max(kk > 0.06 ? 13 : 20, Math.min(34, 36 - kk*520))*(a.skill || 1);
  if (player) target += Math.max(-4, Math.min(4, (player.prog - a.s)*0.06));
  if (a.s > track.M - 12) target = 0;
  a.v += (target - a.v)*Math.min(1, dt*(a.v < target ? 0.9 : 2));
  a.s = Math.min(track.M - 2, a.s + a.v*dt);
  const fl = Math.floor(a.s), i = track.wrap(fl), f = a.s - fl, j = track.wrap(i + 1), P = track.P, N = track.N, T = track.T;
  const k = track.K[i];
  a.latNow = (a.latNow ?? a.lane) + ((a.lane || 0)*0.6 - Math.sign(k)*Math.min(Math.abs(k)*70, 2.2) - (a.latNow ?? a.lane))*Math.min(1, dt*1.5);
  c.x = P[i].x + (P[j].x - P[i].x)*f + N[i].x*a.latNow; c.z = P[i].z + (P[j].z - P[i].z)*f + N[i].z*a.latNow;
  const tA = Math.atan2(T[i].x, T[i].z);
  c.slip += ((a.v > 12 ? Math.max(-0.75, Math.min(0.75, k*28)) : 0) - c.slip)*Math.min(1, dt*2.5);
  c.va = tA; c.h = tA + c.slip; c.spd = a.v; c.steerVis = 0; c.prog = a.s; c.idx = i; ground(c, track, i);
}
function updRemote(e, dt){
  const n = e.net, c = e.phys; if (!n) return;
  const age = Math.min(0.25, (performance.now() - n.t)/1000);
  const tx = n.x + Math.sin(n.va)*n.spd*age, tz = n.z + Math.cos(n.va)*n.spd*age;
  const k = Math.min(1, dt*12);
  if (Math.hypot(tx - c.x, tz - c.z) > 25){ c.x = tx; c.z = tz; c.skid = [null, null]; }
  c.x += (tx - c.x)*k; c.z += (tz - c.z)*k;
  c.h += wrapA(n.h - c.h)*k; c.va += wrapA(n.va - c.va)*k; c.spd = n.spd; c.slip = n.slip; c.steerVis = 0;
  if (race){ const tr = race.world.track; c.idx = tr.nearest(c.x, c.z, c.idx || -1); ground(c, tr, c.idx); }
}
const local = (c, lx, lz) => ({x:c.x + Math.cos(c.h)*lx + Math.sin(c.h)*lz, z:c.z - Math.sin(c.h)*lx + Math.cos(c.h)*lz});
function fx(e, world, sliding, big){
  const c = e.phys, W = e.model.w || wheelInfo();
  if (!sliding){ c.skid = [null, null]; return; }
  const rl = local(c, W.x, W.z), rr = local(c, -W.x, W.z), vx = Math.sin(c.va)*c.spd, vz = Math.cos(c.va)*c.spd;
  const y = c.y || 0;
  world.puff(rl.x, rl.z, vx, vz, big, y); world.puff(rr.x, rr.z, vx, vz, big, y);
  if (Math.random() < 0.45){ const m = local(c, 0, -2.1); world.puff(m.x, m.z, vx, vz, true, y); }
  world.skid(c.skid, 0, rl.x, rl.z, y); world.skid(c.skid, 1, rr.x, rr.z, y);
}
function syncModel(e, dt){
  const c = e.phys, m = e.model;
  m.root.position.set(c.x, c.y || 0, c.z); m.root.rotation.order = 'YXZ'; m.root.rotation.y = c.h; m.root.rotation.x += ((-(c.pitch || 0)) - m.root.rotation.x)*Math.min(1, dt*10); m.root.rotation.z += ((c.roll || 0) - m.root.rotation.z)*Math.min(1, dt*10);
  m.body.rotation.z += ((-c.slip*0.1) - m.body.rotation.z)*Math.min(1, dt*6);
  m.body.rotation.x += ((c.drifting ? -0.015 : 0) - m.body.rotation.x)*Math.min(1, dt*4);
  const spin = c.spd*dt/(m.w || wheelInfo()).r;
  m.spins.forEach(s => s.rotation.x += spin);
  m.wheels[0].rotation.y = m.wheels[1].rotation.y = Math.max(-0.6, Math.min(0.6, c.slip*0.9 + c.steerVis));
  m.tail.emissiveIntensity = Math.abs(c.slip) > 0.2 ? 3.2 : 1.6;
}
const camDir = new THREE.Vector2(0, 1), look = new THREE.Vector3(), tmpV = new THREE.Vector3();
// Race cameras (button 🎥 or key C):
//  action – Action: raised corner angle that swings to the outside of a slide, wider view and a little roll as speed builds.
//  far    – Far chase: the original high view, best for reading the road ahead.
const CAMS = ['action', 'far'], CAM_NAME = {action:'Action camera', far:'Far chase'};
let baseFov = 50, camYaw = 0, camRoll = 0, camSide = 1, camPosSet = false;
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI*2; while (d < -Math.PI) d += Math.PI*2; return d; };
function updCamera(dt, c){
  const mode = CAMS.includes(save.cam) ? save.cam : 'action', portrait = innerWidth < innerHeight, cy = c.y || 0;
  if (mode === 'far'){
    if (camera.fov !== baseFov){ camera.fov = baseFov; camera.updateProjectionMatrix(); }
    camDir.x += (Math.sin(c.va) - camDir.x)*Math.min(1, dt*2.2); camDir.y += (Math.cos(c.va) - camDir.y)*Math.min(1, dt*2.2); camDir.normalize();
    const back = portrait ? 8.5 : 10, up = portrait ? 9 : 8.5;
    camera.position.lerp(tmpV.set(c.x - camDir.x*back, up + cy, c.z - camDir.y*back), Math.min(1, dt*4));
    look.lerp(tmpV.set(c.x + camDir.x*6, cy, c.z + camDir.y*6), Math.min(1, dt*6));
    camera.lookAt(look); camYaw = Math.atan2(camDir.x, camDir.y); return;
  }
  const sp = Math.min(1, Math.abs(c.spd)/45);                 // 0 standing … 1 flat out
  const slip = c.spd > 3 ? angDiff(c.va, c.h) : 0;            // drift angle: travel direction vs where the nose points
  if (Math.abs(slip) > 0.08) camSide += (Math.sign(slip) - camSide)*Math.min(1, dt*2);
  let yaw, back, up, ahead, lookY, fov, roll = 0;
  {
    // raised corner angle: sits off to the outside of the slide and swings further out the harder you drift
    yaw = c.va + camSide*(0.18 + Math.min(0.2, Math.abs(slip)*0.32));
    back = (portrait ? 6.4 : 5.4) + sp*0.9; up = (portrait ? 3.4 : 2.9) + sp*0.3; ahead = 3.0; lookY = 0.6;
    fov = (portrait ? 66 : 60) + sp*18;
    roll = Math.max(-0.09, Math.min(0.09, -slip*0.12 - c.steerVis*0.03));
  }
  camYaw += angDiff(yaw, camYaw)*Math.min(1, dt*3.2);
  camRoll += (roll - camRoll)*Math.min(1, dt*4);
  const fx = Math.sin(camYaw), fz = Math.cos(camYaw);
  tmpV.set(c.x - fx*back, cy + up, c.z - fz*back);
  if (!camPosSet){ camera.position.copy(tmpV); camPosSet = true; } else camera.position.lerp(tmpV, Math.min(1, dt*12));
  look.set(c.x + fx*ahead, cy + lookY, c.z + fz*ahead);
  camera.lookAt(look); if (camRoll) camera.rotateZ(camRoll);
  if (Math.abs(camera.fov - fov) > 0.05){ camera.fov += (fov - camera.fov)*Math.min(1, dt*3); camera.updateProjectionMatrix(); }
  camDir.set(fx, fz);
}
function setCam(next){
  save.cam = next || CAMS[(CAMS.indexOf(save.cam) + 1) % CAMS.length] || 'action'; persist(); camPosSet = false;
  $('bCam').title = CAM_NAME[save.cam]; toast('🎥 ' + CAM_NAME[save.cam]);
}

function raceFrame(dt, now){
  const R = race, world = R.world, track = world.track, me = R.local, c = me.phys;
  const frozen = now < R.goAt;
  if (!frozen) R.time += dt;
  // countdown with beeps
  const left = Math.ceil((R.goAt - now)/1000);
  if (left !== R.lastCount && left >= 0 && left <= 3){ R.lastCount = left; ui.count.textContent = left === 0 ? 'GO!' : left; ui.count.classList.remove('show'); void ui.count.offsetWidth; ui.count.classList.add('show'); haptic(left === 0 ? 'heavy' : 'light'); sfx.beep(left === 0); if (left > 0) sfx.rev(); }

  // local car
  if (me.kind === 'local'){
    const ev = step(c, frozen ? 0 : readInput(), !!keys.Space, dt, track, me.tune, frozen);
    if (ev.wall){ lose('WALL!'); haptic('medium'); sfx.hit(c.spd/20 + 0.4); const p = local(c, 0, 2); world.puff(p.x, p.z, 0, 0, true); }
  } else updAI(me, dt, track, null, frozen);
  let othersScreech = 0;
  for (const e of R.ents){
    if (e === me) continue;
    if (e.kind === 'ai'){ updAI(e, dt, track, me.kind === 'local' ? c : null, frozen); if (e.finT == null && e.ai.s >= track.finish) e.finT = R.time; }
    else if (e.kind === 'remote') updRemote(e, dt);
    const dist = Math.hypot(e.phys.x - c.x, e.phys.z - c.z);
    if (Math.abs(e.phys.slip) > 0.2 && e.phys.spd > 8) othersScreech = Math.max(othersScreech, Math.max(0, 1 - dist/45));
    if (frozen) continue;
    if (me.kind === 'local' && collide(c, e.phys) && c.spd > 10){ lose('BUMP!'); haptic('light'); sfx.hit(0.3);
      if (e.kind === 'ai' && !(e.honkT > R.time)){ e.honkT = R.time + 4; honk(e, 0.45); } }
    if (e.horn) { const s = hornMix(e); sfx.hornAt(e.kind === 'ai' ? 'ai' + e.id : 'p' + e.id, s.vol, s.pan); }
  }

  // stuck off-road → reset
  if (me.kind === 'local' && !frozen){
    if (c.off && c.spd < 4){ R.stuck += dt; if (R.stuck > 2){ resetCar(); } } else R.stuck = 0;
  }

  // drift scoring
  let tandem = false;
  const sliding = c.drifting && Math.abs(c.slip) > 0.18 && c.spd > 10;
  if (me.kind === 'local' && !frozen){
    for (const e of R.ents){ if (e !== me && Math.abs(e.phys.slip) > 0.15 && Math.hypot(e.phys.x - c.x, e.phys.z - c.z) < 16){ tandem = sliding; break; } }
    if (sliding && !c.off){ R.driftPts += dt*c.spd*Math.min(Math.abs(c.slip), 1.1)*9*(tandem ? 2 : 1); R.driftIdle = 0; }
    else if (R.driftPts > 0){ R.driftIdle += dt; if (c.off) lose('OFF ROAD'); else if (R.driftIdle > 0.7) bank(); }
  }
  ui.drift.textContent = Math.round(R.driftPts).toLocaleString(); ui.drift.classList.toggle('on', R.driftPts > 5);
  ui.mult.textContent = tandem ? 'TANDEM ×2' : (sliding ? Math.round(Math.abs(c.slip)*57) + '°' : '');

  // sound
  if (frozen) sfx.idle(); else sfx.update(c.spd, c.slip, c.drifting, c.off, othersScreech, true);

  // effects and models
  for (const e of R.ents){
    const p = e.phys;
    const sl = e === me && me.kind === 'local' ? (sliding || (Math.abs(p.slip) > 0.3 && p.spd > 8)) : (Math.abs(p.slip) > 0.2 && p.spd > 8);
    fx(e, world, sl, e === me && c.off);
    syncModel(e, dt);
  }
  world.setBeam(c.x, c.z, c.y || 0, c.h, R.lightsOn);
  world.update(dt, c.x, c.z, c.y || 0);
  updCamera(dt, c);

  // position, distance bar, finish
  const order = standings(), pos = order.indexOf(me) + 1, span = track.finish - track.start;
  ui.pos.textContent = pos + '/' + order.length;
  ui.score.textContent = Math.round(R.score).toLocaleString();
  ui.kmh.textContent = Math.round(c.spd*3.6);
  const toGo = Math.max(0, track.finish - c.prog);
  ui.dist.textContent = R.finished ? 'Finished · ' + fmtTime(me.finT || R.time) : (toGo/1000).toFixed(2) + ' km · ' + fmtTime(R.time);
  ui.fill.style.width = Math.min(100, Math.max(0, (c.prog - track.start)/span*100)) + '%';
  [...ui.marks.children].forEach((m, i) => { const e = R.ents[i]; if (e) m.style.left = Math.min(100, Math.max(0, (e.phys.prog - track.start)/span*100)) + '%'; });
  updStandings(order, dt); drawMini(dt);
  if (!R.finished && me.kind === 'local' && c.prog >= track.finish) finishLocal();

  // online: send state + leaderboard
  if (R.mode === 'online'){
    R.sendT -= dt;
    if (R.sendT <= 0 && !frozen){ R.sendT = 0.05; net.send({t:'s', d:[c.x, c.z, c.h, c.va, c.spd, c.slip, c.prog, R.score + R.driftPts].map(v => Math.round(v*100)/100)}); }
    me.score = R.score + R.driftPts;
  }
  if (R.demo != null){ ui.msg.textContent = 'DEMO · ' + world.theme.name + ' — ' + world.theme.sub + ' · tap to exit'; if (R.time > 24){ startDemo(R.demo + 1); return; } }
  draw(world.scene);
}
// self-driving tour of every map (for checking the maps or screen-recording)
async function startDemo(i){
  i = i % MAP_KEYS.length; soloMap = MAP_KEYS[i];
  await startSolo();
  if (!race) return;
  const me = race.local; me.kind = 'ai'; me.ai = {s:me.phys.prog, v:0, lane:3, skill:1.06};
  race.demo = i; race.goAt = performance.now() + 1500;
  $('hBot').style.visibility = 'hidden';
}
function resetCar(){
  const me = race.local; if (me.kind !== 'local') return;
  const p = me.phys, prog = p.prog; placeOn(p, race.world.track, p.idx, 0); p.prog = prog; p.spd = 6; race.stuck = 0; lose('RESET');
}
const PLACE_BONUS = [400, 250, 150, 80, 40, 20];
function finishLocal(){
  const R = race; R.finished = true; bank(); R.local.finT = R.time;
  haptic('ok'); sfx.beep(true);
  if (R.mode === 'solo'){
    const order = standings(), place = order.indexOf(R.local);
    const coins = Math.round(R.score/20) + (PLACE_BONUS[place] || 0);
    save.coins += coins; if (R.score > save.best) save.best = Math.round(R.score); persist();
    showResults(place === 0 ? 'You win!' : 'P' + (place + 1) + ' — race complete',
      order.map(e => ({name:e === R.local ? (save.name || 'You') : e.name, time:e.finT, score:e === R.local ? Math.round(R.score) : null, me:e === R.local})), coins);
  } else {
    net.send({t:'finish', score:Math.round(R.score)});
    R.local.kind = 'ai'; R.local.ai = {s:R.local.phys.prog, v:R.local.phys.spd, lane:0, skill:0.8};
    flashMsg('Finished in ' + fmtTime(R.time) + '! Waiting for the others…');
  }
}
function showOnlineResults(list){
  const R = race; if (!R) return;
  if (!R.finished){ R.finished = true; bank(); }
  const place = list.findIndex(p => p.id === net.id), mine = list[place];
  const coins = Math.round((mine ? mine.score : R.score)/20) + (mine && mine.finished ? (PLACE_BONUS[place] || 0) : 0);
  save.coins += coins; if (mine && mine.score > save.best) save.best = mine.score; persist();
  showResults(place === 0 ? 'You win!' : 'Results', list.map(p => ({name:p.name, time:p.finished ? p.time/1000 : null, score:p.score, me:p.id === net.id})), coins);
}
function showResults(title, list, coins){
  endRace();
  $('rTitle').textContent = title;
  $('rList').innerHTML = list.map((p, i) => `<div class="res${p.me ? ' me' : ''}"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}${p.score != null ? `<span class="dim small"> · drift ${p.score.toLocaleString()}</span>` : ''}</span><span class="sc">${p.time != null ? fmtTime(p.time) : '<span class="dim">DNF</span>'}</span></div>`).join('');
  $('rCoins').textContent = coins.toLocaleString();
  $('rAgain').textContent = room ? 'BACK TO LOBBY' : 'RACE AGAIN';
  $('rFind').style.display = room ? '' : 'none';
  show('results');
  showGarageCar(carById(save.sel), paintOf(carById(save.sel)));
}
$('rAgain').onclick = () => { if (room) show('lobby'); else startSolo(); };
$('rFind').onclick = () => { room = null; startSearch(); };
$('rMenu').onclick = () => { if (room){ net.send({t:'leave'}); room = null; } show('menu'); };

// pause / quit
$('bPause').onclick = () => { if (!race) return; if (race.mode === 'solo') race.paused = true; $('pause').classList.add('on'); };
$('bResume').onclick = () => { $('pause').classList.remove('on'); if (race){ race.paused = false; } touches.clear(); };
$('bQuit').onclick = () => { $('pause').classList.remove('on'); if (race && race.mode === 'online'){ net.send({t:'leave'}); room = null; } endRace(); show('menu'); };
$('bReset').onclick = () => { if (race && !race.paused) resetCar(); };
// ---------- headlights switch and horn ----------
let lightsPref = true;
function setLights(on, quiet){
  lightsPref = on; $('bLights').classList.toggle('off', !on);
  if (!race || !race.local) return;
  race.lightsOn = on;
  if (race.local.model.lights) race.local.model.lights.set(on);
  if (race.spot) race.spot.visible = on;
  if (race.mode === 'online' && (!quiet || !on)) net.send({t:'lights', on});
  if (!quiet){ haptic('light'); sfx.beep(false); }
}
const hornPitch = e => 0.82 + ((String(e.id).split('').reduce((a, ch) => a*31 + ch.charCodeAt(0), 7) >>> 0) % 36)/100;
// loudness and left/right from where the other car is, relative to the camera car
function hornMix(e){
  const c = race.local.phys, dx = e.phys.x - c.x, dz = e.phys.z - c.z, d = Math.hypot(dx, dz);
  const lat = (dx*Math.cos(c.h) - dz*Math.sin(c.h))/Math.max(d, 1);
  return {vol:Math.max(0.04, Math.pow(Math.max(0, 1 - d/140), 1.3)), pan:Math.max(-0.8, Math.min(0.8, -lat))};
}
function honk(e, sec){ const k = 'ai' + e.id, s = hornMix(e); e.horn = true; sfx.hornOn(k, s.vol, s.pan, hornPitch(e)); setTimeout(() => { e.horn = false; sfx.hornOff(k); }, sec*1000); }
function horn(on){
  $('bHorn').classList.toggle('on', on);
  if (!race || !race.local || race.local.kind !== 'local' || race.hornOn === on) return;
  race.hornOn = on;
  if (on){ sfx.unlock(); sfx.hornOn('me', 1, 0, hornPitch(race.local)); haptic('light'); } else sfx.hornOff('me');
  if (race.mode === 'online') net.send({t:'horn', on});
}
$('bLights').onclick = () => setLights(!lightsPref);
$('bCam').onclick = () => setCam();
const hb = $('bHorn');
hb.addEventListener('pointerdown', e => { e.preventDefault(); hb.setPointerCapture && hb.setPointerCapture(e.pointerId); horn(true); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => hb.addEventListener(t, () => horn(false)));
hb.addEventListener('contextmenu', e => e.preventDefault());

// ---------- input ----------
const onUI = e => e.target.closest && e.target.closest('button,input,.panel,.modal');
addEventListener('pointerdown', e => { sfx.unlock(); if (race && race.demo != null && screen === 'race'){ endRace(); show('menu'); return; } if (screen !== 'race' || onUI(e)) return; touches.set(e.pointerId, e.clientX < innerWidth/2 ? -1 : 1); });
addEventListener('pointermove', e => { if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX < innerWidth/2 ? -1 : 1); });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => touches.delete(e.pointerId)));
addEventListener('blur', () => { touches.clear(); for (const k in keys) keys[k] = false; });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.code] = true; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape' && screen === 'race') $('bPause').onclick();
  if (screen === 'race' && !e.repeat){ if (e.code === 'KeyH') horn(true); if (e.code === 'KeyL') setLights(!lightsPref); if (e.code === 'KeyC') setCam(); } });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyH') horn(false); });
addEventListener('contextmenu', e => e.preventDefault());

// ---------- main loop ----------
let lastT = performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT)/1000); lastT = now;
  if (race && screen === 'race'){
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    if (race.paused){ draw(race.world.scene); return; }
    raceFrame(dt, now);
    return;
  }
  // garage / menu backdrop
  gAngle += dt*0.25;
  const garage = screen === 'garage';
  // keep the car in the space the panel leaves free: shift the picture toward it, and step back if that space is small
  const W = innerWidth, H = innerHeight, pn = $(garage ? 'gPanel' : 'mPanel');
  let fx = W/2, fy = H/2, room = 1;
  if (pn && (screen === 'menu' || garage)){
    const b = pn.getBoundingClientRect(), top = garage ? 110 : 60;
    if (b.width && b.width < W*0.6){ fx = b.left > W/2 ? b.left/2 : (b.right + W)/2; room = (W - b.width)/W; }      // docked left or right
    else if (b.height){ fy = (top + b.top)/2; room = Math.max(0.25, (b.top - top)/H); }                               // sheet at the bottom
  }
  const r = (garage ? 7.6 : 8.8)*Math.min(1.7, Math.max(1, 0.62/room));
  camera.fov = baseFov; camera.setViewOffset(W, H, W/2 - fx, H/2 - fy, W, H);
  camera.position.set(Math.sin(gAngle)*r, garage ? 2.6 : 3.4, Math.cos(gAngle)*r);
  camera.lookAt(0, garage ? 0.35 : 0.9, 0);
  if (gcar){ gcar.spins.forEach(s => s.rotation.x += dt*0.6); }
  if (gscene) draw(gscene);
}

// ---------- boot ----------
(async function boot(){
  loadBar(30);
  if (tg){ try { tg.ready(); tg.expand(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); if (tg.setHeaderColor) tg.setHeaderColor('#17132a'); if (tg.setBackgroundColor) tg.setBackgroundColor('#17132a');
    if (tg.BackButton) tg.BackButton.onClick(() => goBack()); } catch(e){} }
  await load();
  // the old look-alike cars were removed: refund what was paid for them and their upgrades, and pick a car that still exists
  { let refund = 0;
    for (const id of save.owned) if (id in RETIRED){
      const car = {price:RETIRED[id]}; refund += car.price;
      for (const k in (save.up[id] || {})) for (let l = 0; l < save.up[id][k]; l++) refund += upgradeCost(car, l);
    }
    const gone = save.owned.filter(id => !CARS.some(c => c.id === id));
    if (gone.length){
      save.owned = save.owned.filter(id => CARS.some(c => c.id === id)); if (!save.owned.includes('hachi')) save.owned.unshift('hachi');
      gone.forEach(id => { delete save.up[id]; delete save.paint[id]; });
      if (!CARS.some(c => c.id === save.sel)) save.sel = 'hachi';
      save.coins += refund; persist();
      if (refund) setTimeout(() => toast('Garage updated: old look-alike cars removed, ' + refund.toLocaleString() + ' coins refunded'), 1500);
    } }
  loadBar(45); $('loadTxt').textContent = 'Loading cars…';
  await loadCarModel();
  loadBar(60);
  applyQuality();
  initGarage();
  sfx.setOn(save.sound); $('bSound').textContent = save.sound ? '🔊' : '🔇';
  fetch('/api/config').then(r => r.ok ? r.json() : {}).then(c => { appUrl = (c && c.appUrl) || ''; }).catch(() => {});
  show('menu');
  loadBar(100);
  setTimeout(() => $('loading').classList.add('hide'), 250);
  requestAnimationFrame(frame);
  // opened from an invite link: t.me/<bot>/<app>?startapp=CODE
  const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param;
  if (sp && /^[A-Z0-9]{4}$/i.test(sp)){ $('iName').value = save.name || tgName() || ''; show('online'); ensureNet(); net.send({t:'join', code:sp.toUpperCase()}); }
})();
}
