// Night Drift — game client.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { buildWorld, THEMES, MAP_KEYS, mapReady, loadMapAssets, TEX } from './world.js';
import { Sfx } from './audio.js';
import { Radio, LkRadio } from './voice.js';
import { CARS, RETIRED, RARITY, RARITY_INFO, PARTS, partDefault, encodeParts, decodeParts, carById, PAINTS, UPGRADES, MAX_LVL, upgradeCost, carStats, buildCar, loadCarModel, wheelInfo } from './cars.js';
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
const camera = new THREE.PerspectiveCamera(56, 1, 0.5, 2000);
const pmrem = new THREE.PMREMGenerator(renderer);
let composer = null, renderPass = null, bloom = null, speedPass = null;
// ---------- nitro speed effects ----------
// fxBoost runs 0…1: up quickly when nitro fires, easing back down after. It drives a full-screen pass (zoom blur
// streaking outward from the road ahead while the car stays sharp, colour fringing at the edges, speed lines,
// tunnel-vision darkening), a wider and pulled-back camera that shakes, wind streaks round the car, and the wind audio.
let fxBoost = 0;
const SpeedShader = {
  uniforms:{tDiffuse:{value:null}, amount:{value:0}, time:{value:0}, aspect:{value:1}, center:{value:new THREE.Vector2(0.5, 0.56)}, carPos:{value:new THREE.Vector2(0.5, 0.3)}},
  vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }',
  fragmentShader:`
    uniform sampler2D tDiffuse; uniform float amount, time, aspect; uniform vec2 center, carPos; varying vec2 vUv;
    float hash(float n){ return fract(sin(n)*43758.5453123); }
    void main(){
      vec2 d = vUv - center, da = vec2(d.x*aspect, d.y);
      float r = length(da);
      vec2 dc = vUv - carPos; float car = length(vec2(dc.x*aspect, dc.y*1.6));
      float s = amount*smoothstep(0.16, 0.75, r)*smoothstep(0.1, 0.32, car);     // nothing near the centre or on the car
      // zoom blur outward from the road ahead, each colour pulled a little differently (chromatic aberration)
      vec3 col = vec3(0.0);
      float ca = s*0.012;
      for (int i = 0; i < 10; i++){
        float k = 1.0 - s*0.11*float(i)/9.0;
        col.r += texture2D(tDiffuse, center + d*(k + ca)).r;
        col.g += texture2D(tDiffuse, center + d*k).g;
        col.b += texture2D(tDiffuse, center + d*(k - ca)).b;
      }
      col /= 10.0;
      // speed lines: thin white streaks rushing outward round the edges
      float ang = atan(da.y, da.x)/6.2831853 + 0.5, bands = 120.0, id = floor(ang*bands), lane = fract(ang*bands);
      float h = hash(id), h2 = hash(id*1.7 + 3.1);
      float head = fract(time*(1.1 + h2*1.4) + h)*1.3 + 0.25, len = 0.12 + h2*0.2;
      float along = smoothstep(head - len, head, r)*(1.0 - smoothstep(head, head + 0.02, r));
      float line = step(0.62, h)*along*smoothstep(0.5, 0.0, abs(lane - 0.5)*(2.2 + h2*3.0));
      col += vec3(0.85, 0.92, 1.0)*line*amount*smoothstep(0.32, 0.8, r)*0.9;
      // tunnel vision: edges darken a little
      col *= 1.0 - amount*0.28*smoothstep(0.45, 1.05, r);
      gl_FragColor = vec4(col, 1.0);
    }`
};
// low graphics (no post-processing): speed lines drawn on a 2-D overlay instead
const slCanvas = document.createElement('canvas'); slCanvas.id = 'speedLines';
slCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:none';
document.body.prepend(slCanvas); document.body.prepend(renderer.domElement);
const slSeeds = Array.from({length:70}, () => [Math.random()*Math.PI*2, Math.random(), 0.7 + Math.random()*1.2]);
function drawSpeedLines(t){
  const show = !hi && fxBoost > 0.02 && screen === 'race';
  slCanvas.style.display = show ? 'block' : 'none'; if (!show) return;
  const W = innerWidth, H = innerHeight, g = slCanvas.getContext('2d');
  if (slCanvas.width !== W || slCanvas.height !== H){ slCanvas.width = W; slCanvas.height = H; }
  g.clearRect(0, 0, W, H);
  const cx = W*0.5, cy = H*0.44, R = Math.hypot(W, H)*0.55;
  g.lineCap = 'round';
  for (const [a, ph, sp] of slSeeds){
    const head = ((t*sp + ph) % 1)*1.1 + 0.3, len = 0.14 + sp*0.08, r0 = (head - len)*R, r1 = head*R;
    if (r0 < R*0.3) continue;
    g.strokeStyle = `rgba(225,238,255,${(0.45*fxBoost).toFixed(3)})`; g.lineWidth = 1 + sp;
    g.beginPath(); g.moveTo(cx + Math.cos(a)*r0, cy + Math.sin(a)*r0); g.lineTo(cx + Math.cos(a)*r1, cy + Math.sin(a)*r1); g.stroke();
  }
  const vg = g.createRadialGradient(cx, cy, R*0.45, cx, cy, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${(0.35*fxBoost).toFixed(3)})`);
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
// wind streaks round the car's body: thin bright lines flowing past from the nose to well behind
function makeStreaks(scene){
  const n = 36, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.025, 1), new THREE.MeshBasicMaterial({color:0xdfefff, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false}), n);
  mesh.frustumCulled = false; scene.add(mesh);
  const P = Array.from({length:n}, () => ({x:0, y:0, z:Math.random()*14 - 10, len:1.2 + Math.random()*2.2, spd:0.8 + Math.random()*0.6}));
  const reset = p => { const side = Math.random() < 0.5 ? -1 : 1, top = Math.random() < 0.35; p.x = top ? (Math.random() - .5)*1.6 : side*(1.0 + Math.random()*0.9); p.y = top ? 1.5 + Math.random()*0.6 : 0.3 + Math.random()*1.1; p.z = 4 + Math.random()*2; };
  P.forEach(reset);
  const o = new THREE.Object3D();
  return {update(dt, c, amt){
    mesh.visible = amt > 0.02; if (!mesh.visible) return;
    mesh.material.opacity = 0.55*amt;
    const sh = Math.sin(c.h), ch = Math.cos(c.h), v = 30 + c.spd;
    P.forEach((p, i) => { p.z -= v*p.spd*dt; if (p.z < -12) reset(p);
      o.position.set(c.x + ch*p.x + sh*p.z, (c.y || 0) + p.y, c.z - sh*p.x + ch*p.z); o.rotation.set(0, c.h, 0); o.scale.set(1, 1, p.len*(0.6 + amt)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.instanceMatrix.needsUpdate = true;
  }};
}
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
    speedPass = new ShaderPass(SpeedShader); speedPass.enabled = false;
    composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(speedPass); composer.addPass(new OutputPass());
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
  const t = performance.now()/1000;
  if (screen !== 'race') fxBoost = 0;
  if (speedPass){ speedPass.enabled = fxBoost > 0.01; const u = speedPass.uniforms; u.amount.value = fxBoost; u.time.value = t; u.aspect.value = innerWidth/innerHeight; }
  drawSpeedLines(t);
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
// fitted parts for a car (with a part being previewed in the garage)
const partsOf = def => Object.assign(partDefault(), save.parts[def.id] || {});
let gTry = null;                 // {car, cat, opt}: a part being tried on before buying
function showGarageCar(def, color){
  if (gcar){ gscene.remove(gcar.root); }
  const p = partsOf(def); if (gTry && gTry.car === def.id) p[gTry.cat] = gTry.opt;
  gcar = buildCar(def, color, hi, p); gcar.root.position.y = 0.14; gcar.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); gscene.add(gcar.root);
  if (gcar.lights) gcar.lights.set(gLightsOn);
}
let gLightsOn = true, gZoom = 1, gPitch = 0, gHold = 0;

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
  if (name !== 'garage') gTry = null;
  if (name !== 'race' && name !== 'results'){ const def = name === 'garage' ? CARS[gIndex] : carById(save.sel); showGarageCar(def, paintOf(def)); }
}
let toastT = 0;
function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const paintOf = def => save.paint[def.id] != null ? save.paint[def.id] : def.color;
const MAP_SVG = {
  spring:['#3c4a3a', '#3d3b4a', '#f7b8cb', 'blob'], summer:['#b0603a', '#4a4446', '#4f7a3a', 'cactus'], autumn:['#4a3c2a', '#3a3740', '#e98a2a', 'blob'], winter:['#8a9ac4', '#30364d', '#1f3b48', 'pine'],
  city:['#140c26', '#2c2b35', '#ff2fa0', 'towers'], tokyo:['#1a1424', '#2e2d36', '#ffd23f', 'signs'], factory:['#2a2622', '#34333a', '#ff6a3a', 'chimney'],
  coast:['#0c2a4c', '#34343e', '#2f6a3a', 'palm'], volcano:['#1e0e0e', '#302c32', '#ff5a1a', 'volcano'], parking:['#1a1a20', '#45454e', '#e8f0ff', 'pillars']
};
const ICON = {
  towers:c => `<rect x="6" y="2" width="10" height="20" fill="#2a2240"/><rect x="18" y="8" width="8" height="14" fill="#231d36"/><rect x="62" y="4" width="12" height="18" fill="#2a2240"/><path d="M6 3h10M62 5h12" stroke="${c}" stroke-width="1.5"/><path d="M9 7h2M13 11h2M9 15h2M65 9h2M69 13h2" stroke="#ffd9a0"/>`,
  signs:c => `<rect x="8" y="6" width="22" height="16" fill="#332e3a"/><rect x="11" y="2" width="4" height="14" fill="${c}"/><rect x="22" y="4" width="4" height="12" fill="#ff4040"/><rect x="62" y="8" width="20" height="14" fill="#332e3a"/><rect x="66" y="3" width="4" height="13" fill="#40b0ff"/>`,
  chimney:c => `<rect x="6" y="10" width="24" height="12" fill="#5a3a2a"/><rect x="12" y="0" width="4" height="12" fill="#6a3a2a"/><circle cx="14" cy="1" r="1.5" fill="${c}"/><rect x="62" y="12" width="22" height="10" fill="#4a4a4c"/>`,
  palm:c => `<path d="M16 22Q15 12 18 6" stroke="#5a4632" stroke-width="2" fill="none"/><path d="M18 6l-8 3M18 6l7 2M18 6l-3-5M18 6l5-4" stroke="${c}" stroke-width="2.5"/><rect x="0" y="0" width="90" height="4" fill="#24365a" opacity=".6"/>`,
  volcano:c => `<path d="M2 22L22 4h8l20 18z" fill="#1a0c0c"/><circle cx="26" cy="4" r="4" fill="${c}"/><path d="M60 22l6-10 6 10z" fill="#241c1e"/>`,
  pillars:c => `<rect x="0" y="0" width="90" height="5" fill="#2c2c32"/><rect x="10" y="5" width="4" height="17" fill="#f2c81e"/><rect x="70" y="5" width="4" height="17" fill="#f2c81e"/><rect x="30" y="3" width="10" height="1.5" fill="${c}"/><text x="50" y="16" font-size="10" font-weight="bold" fill="#5ab0ff">P</text>`,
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
// ---------- game modes ----------
const MODES = {
  race:['🏁', 'Race', 'Sprint to the finish against three rivals'],
  drift:['💨', 'Drift Challenge', '90 seconds on your own — score as many drift points as you can'],
  time:['⏱', 'Time Attack', 'Beat your best time; your best run drives beside you as a ghost'],
  touge:['⛰', 'Touge Battle', '1 v 1 against the mountain king — first to the finish or 200 m ahead wins'],
  survival:['❤', 'Survival', 'The clock runs down — drifts, near misses and perfect drifts add time'],
  police:['🚨', 'Police Chase', 'Two police cars are after you — reach the finish without getting busted']
};
const WX = {auto:'Map weather', clear:'☀ Clear', rain:'🌧 Rain', fog:'🌫 Fog', snow:'❄ Snow'};
const MEDALS = [[40000, '🥇 Gold', 500], [25000, '🥈 Silver', 250], [12000, '🥉 Bronze', 100]];
const rec = (mode, map) => save.rec[mode + ':' + map];
function bestLine(mode, map){
  const r = rec(mode, map);
  if (mode === 'race') return 'Best ' + save.best.toLocaleString();
  if (mode === 'drift') return r ? 'Best ' + r.toLocaleString() + ' pts here' : 'No score here yet';
  if (mode === 'time') return r ? 'Record ' + fmtTime(r) + ' here' : 'No time here yet';
  if (mode === 'touge') return (r || 0) + ' wins here';
  if (mode === 'survival') return r ? 'Best ' + r.toLocaleString() + ' m here' : 'No run here yet';
  return (r || 0) + ' escapes here';
}
function renderMenu(){
  const mode = MODES[save.mode] ? save.mode : 'race';
  $('menuCar').textContent = carById(save.sel).name;
  $('menuBest').textContent = bestLine(mode, soloMap);
  $('modes').innerHTML = Object.entries(MODES).map(([k, [ic, name]]) => `<button class="mode${k === mode ? ' sel' : ''}" data-mode="${k}">${ic} ${esc(name)}</button>`).join('');
  $('modes').querySelectorAll('.mode').forEach(b => b.onclick = () => { save.mode = b.dataset.mode; persist(); renderMenu(); });
  $('modeDesc').textContent = MODES[mode][2];
  mapChips($('mapsSolo'), soloMap, m => { soloMap = m; preloadMap(m); renderMenu(); });
  const sel = $('mapsSolo').querySelector('.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({block:'nearest', inline:'nearest'});
  $('weathers').innerHTML = Object.entries(WX).map(([k, n]) => `<button class="wx${k === (save.weather || 'auto') ? ' sel' : ''}" data-w="${k}">${n}</button>`).join('');
  $('weathers').querySelectorAll('.wx').forEach(b => b.onclick = () => { save.weather = b.dataset.w; persist(); renderMenu(); });
  $('bSolo').textContent = 'START · ' + MODES[mode][1].toUpperCase();
}
$('bSound').onclick = () => { save.sound = !save.sound; persist(); sfx.unlock(); sfx.setOn(save.sound); lk.setVolume(save.sound ? 1 : 0); $('bSound').textContent = save.sound ? '🔊' : '🔇'; };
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
  const [rn, rc] = RARITY_INFO[RARITY[def.id] || 'common']; $('gRar').textContent = rn; $('gRar').style.color = rc;
  renderParts(def, owned);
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
// parts: tap an option to try it on the car, tap again to buy it (free options and owned ones fit straight away)
function renderParts(def, owned){
  const mine = partsOf(def), own = new Set(save.pown[def.id] || []);
  $('gParts').innerHTML = PARTS.map(([cat, name, opts]) => `<div class="part"><div class="lbl">${esc(name)}</div><div class="opts">${opts.map(([id, label, price]) => {
      const has = !price || own.has(cat + ':' + id), sel = mine[cat] === id, trying = gTry && gTry.car === def.id && gTry.cat === cat && gTry.opt === id;
      return `<button class="opt${sel ? ' sel' : ''}${trying ? ' try' : ''}" data-cat="${cat}" data-opt="${id}">${esc(label)}${sel ? ' ✓' : has ? '' : trying ? ` · BUY <span class="coin"></span>${price.toLocaleString()}` : ` <span class="coin"></span>${price.toLocaleString()}`}</button>`; }).join('')}</div></div>`).join('');
  $('gParts').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const cat = b.dataset.cat, opt = b.dataset.opt, price = PARTS.find(p => p[0] === cat)[2].find(o => o[0] === opt)[2], key = cat + ':' + opt;
    const has = !price || (save.pown[def.id] || []).includes(key);
    if (has){ if (!owned) return toast('Buy the car to fit parts'); save.parts[def.id] = Object.assign(partsOf(def), {[cat]:opt}); gTry = null; persist(); renderGarage(); showGarageCar(def, paintOf(def)); return; }
    const trying = gTry && gTry.car === def.id && gTry.cat === cat && gTry.opt === opt;
    if (!trying){ gTry = {car:def.id, cat, opt}; renderGarage(); showGarageCar(def, paintOf(def)); if (cat === 'exhaust'){ sfx.unlock(); sfx.setExhaust(opt); sfx.garageRev(); } return; }
    if (!owned) return toast('Buy the car first, then its parts');
    if (save.coins < price) return toast(`Not enough coins — you need ${(price - save.coins).toLocaleString()} more`);
    save.coins -= price; save.pown[def.id] = [...(save.pown[def.id] || []), key]; save.parts[def.id] = Object.assign(partsOf(def), {[cat]:opt}); gTry = null;
    persist(); haptic('ok'); toast('Fitted!'); show('garage'); if (room) net.send(helloMsg());
  });
}
// tabs
document.querySelectorAll('#gTabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#gTabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('#gOwned .tab').forEach(t => t.hidden = t.dataset.tab !== b.dataset.tab);
});
$('gRev').onclick = () => { sfx.unlock(); const def = CARS[gIndex], p = partsOf(def); sfx.setExhaust(gTry && gTry.cat === 'exhaust' ? gTry.opt : p.exhaust); sfx.garageRev(); gHold = 1.2; haptic('light'); if (gcar) gcar.revT = 0.9; };
$('gLights').onclick = () => { gLightsOn = !gLightsOn; $('gLights').classList.toggle('on', gLightsOn); if (gcar && gcar.lights) gcar.lights.set(gLightsOn); };
$('gLights').classList.add('on');
// 360° view: drag to turn the car, pinch or mouse wheel to zoom
{ const pts = new Map(); let pinch = 0;
  addEventListener('pointerdown', e => { if (screen !== 'garage' || onUI(e)) return; pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); });
  addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 2){ const [a, b] = [...pts.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) gZoom = Math.max(0.6, Math.min(1.5, gZoom*d0/d1)); pinch = 1; return; }
    gAngle -= (e.clientX - p.x)*0.009; gPitch = Math.max(-0.35, Math.min(0.9, gPitch + (e.clientY - p.y)*0.006)); p.x = e.clientX; p.y = e.clientY; gHold = 4; });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('wheel', e => { if (screen !== 'garage') return; gZoom = Math.max(0.6, Math.min(1.5, gZoom*(e.deltaY > 0 ? 1.08 : 0.93))); gHold = 4; }, {passive:true});
}
$('gPrev').onclick = () => { gIndex = (gIndex + CARS.length - 1) % CARS.length; gTry = null; show('garage'); };
$('gNext').onclick = () => { gIndex = (gIndex + 1) % CARS.length; gTry = null; show('garage'); };
$('gBuy').onclick = () => { const def = CARS[gIndex]; if (save.coins < def.price) return toast('Not enough coins yet — drift more!');
  save.coins -= def.price; save.owned.push(def.id); save.sel = def.id; persist(); haptic('ok'); toast(def.name + ' is yours!'); show('garage'); };
$('gSelect').onclick = () => { save.sel = CARS[gIndex].id; persist(); renderGarage(); if (room) net.send(helloMsg()); };

// ---------- online ----------
const tgName = () => { try { const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user; return u ? (u.first_name || u.username || '').slice(0, 16) : ''; } catch(e){ return ''; } };
let room = null, appUrl = '', pendingJoin = null;
const helloMsg = () => ({t:'hello', name:save.name || tgName() || 'Driver', car:save.sel, color:paintOf(carById(save.sel)), photo:tgPhoto(), kit:encodeParts(partsOf(carById(save.sel)))});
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
  start(m){ voiceMode = 'ws'; lk.close(); Promise.resolve(startOnline(m)).then(() => { if (race && race.mode === 'online') net.send({t:'lk'}); }); },
  // this race's LiveKit voice pass (or 'off': use the WebSocket walkie-talkie)
  lk(m){ if (!race || race.mode !== 'online' || m.off || !m.url) return;
    lk.setVolume(save.sound ? 1 : 0);
    lk.connect(m.url, m.token).then(ok => { if (ok && race && race.mode === 'online') voiceMode = 'lk'; else lk.close(); }); },
  snap(m){ onSnap(m); },
  left(m){ if (race && race.mode === 'online') removeEnt(m.id); },
  horn(m){ const e = race && race.mode === 'online' && race.ents.find(x => x.id === m.id && x !== race.local); if (!e) return;
    e.horn = m.on; if (m.on){ const s = hornMix(e); sfx.hornOn('p' + e.id, s.vol, s.pan, hornPitch(e)); } else sfx.hornOff('p' + e.id); },
  // walkie-talkie: someone pressed or released their talk button / their voice arrives
  talk(m){ const e = race && race.mode === 'online' && race.ents.find(x => x.id === m.id && x !== race.local); if (!e) return;
    e.talking = m.on; sfx.radioBeep(m.on); if (e.row) e.row.row.classList.toggle('talk', m.on); },
  voice(buf){ if (!race || race.mode !== 'online' || buf.byteLength < 6) return; const id = new DataView(buf).getUint32(0);
    if (id === net.id) return; radio.play(id, new Uint8Array(buf, 4)); },
  nitro(m){ const e = race && race.mode === 'online' && race.ents.find(x => x.id === m.id && x !== race.local); if (e) e.boost = !!m.on; },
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
  mapChips($('mapsLobby'), room.map, m => net.send({t:'map', map:m, weather:room.weather || 'auto'}), !host);
  $('wxLobby').innerHTML = Object.entries(WX).map(([k, n]) => `<button class="wx${k === (room.weather || 'auto') ? ' sel' : ''}" data-w="${k}" ${host ? '' : 'disabled'}>${n}</button>`).join('');
  $('wxLobby').querySelectorAll('.wx').forEach(b => b.onclick = () => { if (host) net.send({t:'map', map:room.map, weather:b.dataset.w}); });
  preloadMap(room.map);
  $('bStart').style.display = host ? '' : 'none';
  $('lWait').textContent = host ? (ps.length < 2 ? 'You can start alone or wait for friends to join.' : '') : 'Waiting for the host to start…';
}

// ---------- race ----------
let race = null;
const keys = {}, touches = new Map();
const sfx = new Sfx();
const radio = new Radio(sfx, buf => net.sendBinary(buf));
// LiveKit voice when the server has LiveKit keys ('lk'), otherwise the WebSocket walkie-talkie ('ws')
const lk = new LkRadio(sfx); let voiceMode = 'ws';
const ui = {score:$('hScore'), pos:$('hPos'), dist:$('hDist'), fill:$('hFill'), marks:$('hMarks'), drift:$('hDrift'), mult:$('hMult'), pop:$('hPop'), msg:$('hMsg'), kmh:$('hKmh'), padL:$('padL'), padR:$('padR'), stand:$('stand'), mini:$('mini'), count:$('count'), nitro:$('bNitro'), rule:$('hRule')};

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
  const def = carById(p.car), parts = kind === 'local' ? partsOf(def) : p.parts || decodeParts(p.kit), model = buildCar(def, p.color, hi, parts);
  world.scene.add(model.root);
  const up = kind === 'local' ? save.up[def.id] : null;
  const e = {id:p.id, name:p.name, color:p.color, photo:p.photo || '', def, kind, model, phys:newCar(), tune:tune(carStats(def, up)), score:0, fin:false, net:null, ai:null};
  return e;
}
function startRaceCommon(mode, map, grid, countdownMs, rules, weather){
  if (race) endRace();
  const world = buildWorld(map, save.quality, weather);
  if (raceEnv) raceEnv.dispose();
  raceEnv = skyEnv(world.theme);
  world.scene.environment = raceEnv;
  const tr = world.track;
  const ents = grid.map((p, i) => {
    const e = makeEnt(world, p, p.kind, i);
    let s = tr.start - 6 - Math.floor(i/2)*9, lat = i % 2 ? -3 : 3;
    if (p.police){ s = tr.start - 50 - (p.id === -12 ? 14 : 0); lat = p.id === -12 ? -3 : 3; e.police = true; addLightBar(e); }   // police wait further back
    placeOn(e.phys, tr, s, lat);
    if (e.kind === 'ai') e.ai = {s, v:0, lane:lat, skill:p.skill || 1, band:p.band ?? 1};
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
  race = {mode, map, rules:rules || {type:mode === 'online' ? 'online' : 'race'}, rec:{frames:[], t:0}, ghostRec:[], world, ents, local:me, spot, lightsOn:true, hornOn:false, goAt:performance.now() + countdownMs, lastCount:-1, time:0, score:0, driftPts:0, driftIdle:0, combo:1, chainT:0, seg:{t:0, ang:0}, nitro:1, boost:false, nearT:0, best:0, stuck:0, finished:false, paused:false, sendT:0};
  setLights(lightsPref, true);
  sfx.setExhaust(partsOf(me.def).exhaust);
  if (race.rules.type === 'time') addGhost(race);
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
async function startSolo(modeOverride){
  if (!await ensureMap(soloMap)) return;
  const mode = modeOverride || (MODES[save.mode] ? save.mode : 'race');
  const me = {id:0, name:save.name || tgName() || 'You', car:save.sel, color:paintOf(carById(save.sel)), kind:'local', photo:tgPhoto()};
  const pool = CARS.filter(c => c.id !== save.sel).sort(() => Math.random() - 0.5);
  const names = ['Kenji', 'Yuki', 'Rina', 'Taro', 'Sora', 'Mika'].sort(() => Math.random() - 0.5);
  // rivals get their own paint and a few random parts so you can tell them apart
  const rivalPaint = PAINTS.filter(c => c !== paintOf(carById(save.sel)) && c !== 0xe9e9f2 && c !== 0xf2f1ec).sort(() => Math.random() - 0.5);
  const randParts = () => { const p = partDefault(); PARTS.forEach(([k, , o]) => { if (Math.random() < 0.45) p[k] = o[Math.random()*o.length | 0][0]; }); return p; };
  const ai = [0, 1, 2].map(i => ({id:-1 - i, name:names[i], car:pool[i % pool.length].id, color:rivalPaint[i], kind:'ai', skill:[1.0, 0.96, 0.92][i], parts:randParts()}));
  const cop = id => ({id, name:'Police', car:'stallion', color:0x16161c, kind:'ai', skill:1, police:true, photo:'',
    parts:Object.assign(partDefault(), {head:'cool', glow:'blue', sticker:'stripe', finish:'metal'})});
  let grid;
  if (mode === 'race') grid = [ai[0], ai[1], me, ai[2]];
  else if (mode === 'touge') grid = [Object.assign(ai[0], {name:'Touge King', skill:1.07, band:0.35}), me];
  else if (mode === 'police') grid = [me, cop(-11), cop(-12)];
  else grid = [me];
  const rules = {type:mode};
  if (mode === 'survival') rules.clock = 30;
  if (mode === 'police') rules.bust = 0;
  startRaceCommon('solo', soloMap, grid, 3500, rules, save.weather);
}
async function startOnline(m){
  if (!room) return;
  const arrived = performance.now();
  if (!await ensureMap(m.map)) return;
  m = Object.assign({}, m, {in:Math.max(1200, m.in - (performance.now() - arrived))});
  const byId = new Map(room.players.map(p => [p.id, p]));
  const grid = m.grid.filter(id => byId.has(id)).map(id => Object.assign({}, byId.get(id), {kind:id === net.id ? 'local' : 'remote'}));
  if (!grid.some(p => p.kind === 'local')) return;
  startRaceCommon('online', m.map, grid, m.in, null, m.weather);
}
function endRace(){
  if (!race) return;
  if (!race.replay && race.rec && race.rec.frames.length > 20) lastReplay = {map:race.map, weather:race.world.weather, me:race.ents.indexOf(race.local), frames:race.rec.frames,
    ents:race.ents.map(e => ({id:e.id, name:e.name, car:e.def.id, color:e.color, parts:e.model.parts, police:!!e.police}))};
  if (race.replay){ $('replayUI').classList.remove('on'); $('photoUI').classList.remove('on'); $('hud').classList.add('on'); sfx.siren(0); }
  if (race.ghost) race.ghost = null;
  sfx.siren(0);
  $('hBot').style.visibility = '';
  race.world.dispose(); race = null; touches.clear(); sfx.silence(); sfx.hornsOff(); talk(false); radio.close(); lk.close(); voiceMode = 'ws';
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
// A drift chain: points pile up across linked drifts (gap < 2.2 s); each linked drift raises the combo
// multiplier by ×0.5 up to ×5. The chain is banked (points × multiplier) when it times out, and lost on a crash.
function bank(){
  const R = race, total = R.driftPts*R.combo;
  if (R.driftPts > 30){ R.score += total; R.best = Math.max(R.best, total);
    popup('+' + Math.round(total).toLocaleString() + (R.combo > 1 ? '  ×' + R.combo : ''), '#ffd84a'); sfx.chime(); if (total > 2500) haptic('ok'); }
  if (R.rules.type === 'survival' && total > 30) addClock(Math.min(8, total/450));
  R.driftPts = 0; R.combo = 1; R.chainT = 0; R.seg.t = 0; R.seg.ang = 0;
}
// survival: change the clock, with a small +/- label
function addClock(s){ const rl = race.rules; if (rl.type !== 'survival' || race.finished) return; rl.clock += s; rl.flash = (s > 0 ? '+' : '') + s.toFixed(1) + 's'; rl.flashT = 1.2; }
function lose(msg){ const R = race; addClock({'WALL!':-3, 'SPIN OUT':-2, 'BUMP!':-1, 'OFF ROAD':-2}[msg] || 0); if (R.driftPts > 30) popup(msg, '#ff6b6b'); R.driftPts = 0; R.combo = 1; R.chainT = 0; R.seg.t = 0; R.seg.ang = 0; }
// bonus points inside the running chain, with a small label
function bonus(label, pts, nitro){ const R = race; addClock({'NEAR MISS':2, 'PERFECT DRIFT':3, 'CLOSE TO WALL':1}[label] || 0); R.driftPts += pts; R.chainT = Math.max(R.chainT, 1.2); R.nitro = Math.min(1, R.nitro + nitro); flash(label + ' +' + pts); }
let flashT = 0;
function flash(txt){ const el = $('hBonus'); el.textContent = txt; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
let msgT = 0;
function flashMsg(t){ ui.msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => ui.msg.textContent = '', 3500); }
const fmtTime = s => { const m = Math.floor(s/60), r = s - m*60; return m + ':' + r.toFixed(2).padStart(5, '0'); };
// race order: finished cars by finish time, then everyone else by distance
function standings(){
  return race.ents.slice().sort((a, b) => (a.finT != null) !== (b.finT != null) ? (a.finT != null ? -1 : 1) : a.finT != null ? a.finT - b.finT : b.phys.prog - a.phys.prog);
}

// ---------- per-frame updates ----------
// steering: tap the screen halves (buttons), drag the on-screen wheel, or tilt the phone
let wheelV = 0, tiltV = 0, nitroHeld = false, handHeld = false;
function readInput(){
  let v = 0;
  if (save.ctrl === 'wheel') v = wheelV;
  else if (save.ctrl === 'tilt') v = tiltV;
  else for (const s of touches.values()) v += s;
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
  if (player) target += Math.max(-4, Math.min(4, (player.prog - a.s)*0.06))*(a.band ?? 1);
  // police: chase the player — faster when behind, matching speed when close
  if (e.police && player) target = Math.max(10, player.spd + Math.max(-2, Math.min(13, (player.prog - a.s)*0.28)));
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
const CAMS = ['action', 'far', 'hood'], CAM_NAME = {action:'Action camera', far:'Far chase', hood:'Hood camera'};
let baseFov = 50, camYaw = 0, camRoll = 0, camSide = 1, camPosSet = false;
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI*2; while (d < -Math.PI) d += Math.PI*2; return d; };
// high-frequency camera vibration while boosting (rotation only, so it never drifts the camera's position)
function shake(c){
  if (fxBoost < 0.01) return;
  const t = performance.now()/1000, a = fxBoost*(0.0025 + Math.min(1, Math.abs(c.spd)/45)*0.004);
  camera.rotateX((Math.sin(t*71) + Math.sin(t*113)*0.6)*a); camera.rotateY((Math.sin(t*83 + 1.3) + Math.sin(t*131)*0.5)*a*0.8); camera.rotateZ(Math.sin(t*97 + 2.1)*a*0.6);
}
function updCamera(dt, c){
  const mode = CAMS.includes(save.cam) ? save.cam : 'action', portrait = innerWidth < innerHeight, cy = c.y || 0;
  if (mode === 'far'){
    const ffov = baseFov + fxBoost*14; if (Math.abs(camera.fov - ffov) > 0.05){ camera.fov = ffov; camera.updateProjectionMatrix(); }
    camDir.x += (Math.sin(c.va) - camDir.x)*Math.min(1, dt*2.2); camDir.y += (Math.cos(c.va) - camDir.y)*Math.min(1, dt*2.2); camDir.normalize();
    const back = (portrait ? 8.5 : 10) + fxBoost*1.5, up = portrait ? 9 : 8.5;
    camera.position.lerp(tmpV.set(c.x - camDir.x*back, up + cy, c.z - camDir.y*back), Math.min(1, dt*4));
    look.lerp(tmpV.set(c.x + camDir.x*6, cy, c.z + camDir.y*6), Math.min(1, dt*6));
    camera.lookAt(look); shake(c); camYaw = Math.atan2(camDir.x, camDir.y); return;
  }
  if (mode === 'hood'){
    // on the bonnet, looking down the road
    const fx = Math.sin(c.h), fz = Math.cos(c.h), fov = 72 + Math.min(1, Math.abs(c.spd)/45)*10 + fxBoost*14;
    camera.position.set(c.x + fx*0.4, cy + 1.42, c.z + fz*0.4); look.set(c.x + fx*12, cy + 1.0, c.z + fz*12); camera.lookAt(look);
    camera.rotateZ(-c.slip*0.05); shake(c);
    if (Math.abs(camera.fov - fov) > 0.05){ camera.fov += (fov - camera.fov)*Math.min(1, dt*3); camera.updateProjectionMatrix(); }
    camYaw = c.h; camDir.set(fx, fz); camPosSet = false; return;
  }
  const sp = Math.min(1, Math.abs(c.spd)/45);                 // 0 standing … 1 flat out
  const slip = c.spd > 3 ? angDiff(c.va, c.h) : 0;            // drift angle: travel direction vs where the nose points
  if (Math.abs(slip) > 0.08) camSide += (Math.sign(slip) - camSide)*Math.min(1, dt*2);
  let yaw, back, up, ahead, lookY, fov, roll = 0;
  {
    // raised corner angle: sits off to the outside of the slide and swings further out the harder you drift
    yaw = c.va + camSide*(0.18 + Math.min(0.2, Math.abs(slip)*0.32));
    back = (portrait ? 6.4 : 5.4) + sp*0.9 + fxBoost*1.6; up = (portrait ? 3.4 : 2.9) + sp*0.3 - fxBoost*0.25; ahead = 3.0; lookY = 0.6;
    fov = (portrait ? 66 : 60) + sp*18 + fxBoost*16;
    roll = Math.max(-0.09, Math.min(0.09, -slip*0.12 - c.steerVis*0.03));
  }
  camYaw += angDiff(yaw, camYaw)*Math.min(1, dt*3.2);
  camRoll += (roll - camRoll)*Math.min(1, dt*4);
  const fx = Math.sin(camYaw), fz = Math.cos(camYaw);
  tmpV.set(c.x - fx*back, cy + up, c.z - fz*back);
  if (!camPosSet){ camera.position.copy(tmpV); camPosSet = true; } else camera.position.lerp(tmpV, Math.min(1, dt*12));
  look.set(c.x + fx*ahead, cy + lookY, c.z + fz*ahead);
  camera.lookAt(look); if (camRoll) camera.rotateZ(camRoll); shake(c);
  if (Math.abs(camera.fov - fov) > 0.05){ camera.fov += (fov - camera.fov)*Math.min(1, dt*(fxBoost > 0.05 ? 6 : 3)); camera.updateProjectionMatrix(); }
  camDir.set(fx, fz);
}
function setCam(next){
  save.cam = next || CAMS[(CAMS.indexOf(save.cam) + 1) % CAMS.length] || 'action'; persist(); camPosSet = false;
  $('bCam').title = CAM_NAME[save.cam]; toast('🎥 ' + CAM_NAME[save.cam]);
}

function raceFrame(dt, now){
  if (race.replay) return replayFrame(race, dt);
  const R = race, world = R.world, track = world.track, me = R.local, c = me.phys;
  const frozen = now < R.goAt;
  if (!frozen) R.time += dt;
  // countdown with beeps
  const left = Math.ceil((R.goAt - now)/1000);
  if (left !== R.lastCount && left >= 0 && left <= 3){ R.lastCount = left; ui.count.textContent = left === 0 ? 'GO!' : left; ui.count.classList.remove('show'); void ui.count.offsetWidth; ui.count.classList.add('show'); haptic(left === 0 ? 'heavy' : 'light'); sfx.beep(left === 0); if (left > 0) sfx.rev(); }

  // local car
  if (me.kind === 'local'){
    // nitro: hold the button / Shift while the meter has charge
    const wantNitro = !frozen && (nitroHeld || keys.ShiftLeft || keys.ShiftRight || keys.KeyN);
    R.boost = wantNitro && R.nitro > (R.boost ? 0.02 : 0.12);      // once empty, needs a little refill before it fires again
    // pressing with an empty tank: say so (once per press) and give a short sputter from the pipes
    if (wantNitro && !R.boost && !R.emptyShown){ R.emptyShown = true; R.sputter = 0.35; flash('NITRO EMPTY — drift to refill'); ui.nitro.classList.add('empty'); setTimeout(() => ui.nitro.classList.remove('empty'), 500); haptic('light'); }
    if (!wantNitro) R.emptyShown = false;
    R.sputter = Math.max(0, (R.sputter || 0) - dt);
    if (!frozen && !R.boost) R.nitro = Math.min(1, R.nitro + dt*0.025);           // slowly refills on its own
    if (R.boost){ R.nitro = Math.max(0, R.nitro - dt*0.22); if (Math.random() < 0.5){ const p = local(c, 0, -2.4); world.puff(p.x, p.z, -Math.sin(c.va)*3, -Math.cos(c.va)*3, false, (c.y || 0) + 0.3); } }
    if (R.boost !== R.wasBoost){ R.wasBoost = R.boost; if (R.boost){ sfx.nitro(); haptic('light'); sfx.pop(3); } if (R.mode === 'online') net.send({t:'nitro', on:R.boost}); }
    const ev = step(c, frozen ? 0 : readInput(), !!(keys.Space || handHeld), dt, track, me.tune, frozen, R.boost);
    R.ev = ev;
    if (ev.wall){ lose('WALL!'); haptic('medium'); sfx.hit(c.spd/20 + 0.4); const p = local(c, 0, 2); world.puff(p.x, p.z, 0, 0, true, c.y || 0); }
    if (ev.spin){ lose('SPIN OUT'); haptic('medium'); }
  } else updAI(me, dt, track, null, frozen);
  let othersScreech = 0;
  for (const e of R.ents){
    if (e === me) continue;
    if (e.kind === 'ai'){ updAI(e, dt, track, me.kind === 'local' ? c : null, frozen); if (e.finT == null && e.ai.s >= track.finish) e.finT = R.time; }
    else if (e.kind === 'remote') updRemote(e, dt);
    const dist = Math.hypot(e.phys.x - c.x, e.phys.z - c.z);
    if (Math.abs(e.phys.slip) > 0.2 && e.phys.spd > 8) othersScreech = Math.max(othersScreech, Math.max(0, 1 - dist/45));
    if (frozen) continue;
    if (me.kind === 'local' && collide(c, e.phys) && c.spd > 10){ e.nearArm = false; e.nearT = R.time + 2.5; lose('BUMP!'); haptic('light'); sfx.hit(0.3);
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
    R.nearT = Math.max(0, R.nearT - dt);
    for (const e of R.ents){
      if (e === me) continue;
      const d = Math.hypot(e.phys.x - c.x, e.phys.z - c.z);
      if (Math.abs(e.phys.slip) > 0.15 && d < 16) tandem = tandem || sliding;
      // near miss: get within ~1 m of another car at speed, then pull away without touching it
      if (d < 3.6 && c.spd > 15 && !(e.nearT > R.time) && !e.nearArm) e.nearArm = true;
      if (e.nearArm && d > 5){ e.nearArm = false; e.nearT = R.time + 2.5; bonus('NEAR MISS', 200, 0.12); }
    }
    if (sliding && !c.off){
      R.driftPts += dt*c.spd*Math.min(Math.abs(c.slip), 1.1)*9*(tandem ? 2 : 1);
      R.seg.t += dt; R.seg.ang += Math.abs(c.slip)*dt; R.chainT = 2.2;
      R.nitro = Math.min(1, R.nitro + dt*0.09);
      // kissing the wall: rear corner within half a metre of the rail mid-drift
      if (R.ev && R.ev.railGap < 0.55 && R.ev.railGap > -0.05 && !R.ev.wall && R.nearT <= 0){ R.nearT = 1.4; bonus('CLOSE TO WALL', 150, 0.08); }
    } else {
      if (R.seg.t > 0){
        // a drift just ended: a long, steady 24–56° slide is a perfect drift; any real drift links the combo
        const avg = R.seg.ang/R.seg.t;
        if (R.seg.t >= 2 && avg > 0.42 && avg < 0.98){ const b = Math.round(300 + R.seg.t*60); bonus('PERFECT DRIFT', b, 0.2); sfx.chime(); }
        if (R.seg.t > 0.6 && R.driftPts > 30){ R.combo = Math.min(5, R.combo + 0.5); }
        R.seg.t = 0; R.seg.ang = 0;
      }
      if (R.driftPts > 0){ if (c.off) lose('OFF ROAD'); else { R.chainT -= dt; if (R.chainT <= 0) bank(); } }
    }
  }
  ui.drift.textContent = Math.round(R.driftPts).toLocaleString(); ui.drift.classList.toggle('on', R.driftPts > 5);
  ui.mult.textContent = (R.combo > 1 ? '×' + R.combo + ' COMBO' : '') + (tandem ? '  TANDEM ×2' : '') + (sliding ? '  ' + Math.round(Math.abs(c.slip)*57) + '°' : '');
  $('hChain').style.transform = `scaleX(${R.driftPts > 5 ? Math.max(0, Math.min(1, R.chainT/2.2)) : 0})`;
  ui.nitro.style.setProperty('--n', R.nitro.toFixed(3)); ui.nitro.classList.toggle('on', R.boost); ui.nitro.classList.toggle('full', R.nitro > 0.98);

  // sound
  if (frozen) sfx.idle(); else sfx.update(c.spd, c.slip, c.drifting, c.off, othersScreech, true);

  // effects and models
  for (const e of R.ents){
    const p = e.phys;
    const sl = e === me && me.kind === 'local' ? (sliding || (Math.abs(p.slip) > 0.3 && p.spd > 8)) : (Math.abs(p.slip) > 0.2 && p.spd > 8);
    fx(e, world, sl, e === me && c.off);
    syncModel(e, dt);
  }
  // nitro speed effects
  const fxT = R.boost && !frozen && !R.finished ? 1 : 0;
  fxBoost += (fxT - fxBoost)*Math.min(1, dt*(fxT > fxBoost ? 7 : 2.2));
  if (!R.streaks) R.streaks = makeStreaks(world.scene);
  R.streaks.update(dt, c, fxBoost);
  sfx.boostFx(frozen ? 0 : fxBoost);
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
  ruleFrame(R, dt, frozen);
  for (const e of R.ents) if (e.model.nitro) e.model.nitro(e === me ? (R.boost || (R.sputter > 0 && Math.random() < 0.6)) : !!e.boost, dt);
  if (!R.finished && me.kind === 'local' && c.prog >= track.finish){ if (R.rules.type === 'race' || R.rules.type === 'online') finishLocal(); else modeEnd('finish'); }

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
  await startSolo('race');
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
    const coins = Math.round(R.score/30) + (PLACE_BONUS[place] || 0);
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
  const coins = Math.round((mine ? mine.score : R.score)/30) + (mine && mine.finished ? (PLACE_BONUS[place] || 0) : 0);
  save.coins += coins; if (mine && mine.score > save.best) save.best = mine.score; persist();
  showResults(place === 0 ? 'You win!' : 'Results', list.map(p => ({name:p.name, time:p.finished ? p.time/1000 : null, score:p.score, me:p.id === net.id})), coins);
}
function showResults(title, list, coins){
  endRace();
  $('rTitle').textContent = title;
  $('rList').innerHTML = list.map((p, i) => `<div class="res${p.me ? ' me' : ''}"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}${p.score != null ? `<span class="dim small"> · drift ${p.score.toLocaleString()}</span>` : ''}</span><span class="sc">${p.note != null ? esc(p.note) : p.time != null ? fmtTime(p.time) : '<span class="dim">DNF</span>'}</span></div>`).join('');
  $('rCoins').textContent = coins.toLocaleString();
  $('rAgain').textContent = room ? 'BACK TO LOBBY' : 'RACE AGAIN';
  $('rFind').style.display = room ? '' : 'none';
  $('rReplay').style.display = lastReplay && lastReplay.frames.length > 20 ? '' : 'none';
  show('results');
  showGarageCar(carById(save.sel), paintOf(carById(save.sel)));
}
$('rAgain').onclick = () => { if (room) show('lobby'); else startSolo(); };
$('rReplay').onclick = () => startReplay();
$('rFind').onclick = () => { room = null; startSearch(); };
$('rMenu').onclick = () => { if (room){ net.send({t:'leave'}); room = null; } show('menu'); };

// ---------- mode rules (called every frame) ----------
function ruleFrame(R, dt, frozen){
  const rl = R.rules, me = R.local, c = me.phys, tr = R.world.track; let txt = '';
  // replay recording: every car at 15 frames a second
  R.rec.t -= dt;
  if (R.rec.t <= 0 && !frozen && R.rec.frames.length < 15*60*12){ R.rec.t = 1/15; const f = [Math.round(R.time*100)/100];
    for (const e of R.ents){ const p = e.phys; f.push(Math.round(p.x*100)/100, Math.round(p.z*100)/100, Math.round(p.h*1000)/1000, Math.round(p.slip*1000)/1000, Math.round((p.y || 0)*100)/100, Math.round(p.spd*10)/10, (e === R.local ? R.boost : e.boost) ? 1 : 0); }
    R.rec.frames.push(f);
    if (rl.type === 'time' && !R.finished) R.ghostRec.push([f[0], f[1], f[2], f[3], f[4], Math.round(c.prog)]); }
  switch (rl.type){
    case 'drift': { const left = Math.max(0, 90 - R.time); txt = `⏱ ${left.toFixed(1)}s` + (left < 10 ? ' <span class="bad">HURRY</span>' : '');
      if (!R.finished && !frozen && left <= 0) modeEnd('time'); break; }
    case 'time': { const g = R.ghost; if (g){ ghostFrame(R, g); if (g.data.length && !frozen){ const d = ghostDelta(g.data, c.prog, R.time); if (d != null) txt = d <= 0 ? `<span class="good">${d.toFixed(2)}s</span> vs record` : `<span class="bad">+${d.toFixed(2)}s</span> vs record`; } }
      if (!txt) txt = 'Set a record'; break; }
    case 'touge': { const rv = R.ents.find(e => e !== me), gap = Math.round(c.prog - rv.phys.prog);
      txt = gap >= 0 ? `<span class="good">+${gap} m</span> ahead` : `<span class="bad">${-gap} m</span> behind`;
      if (!R.finished && !frozen){ if (gap > 200) modeEnd('win'); else if (gap < -200 || rv.finT != null || rv.ai.s >= tr.finish) modeEnd('lose'); } break; }
    case 'survival': { if (!frozen && !R.finished) rl.clock -= dt;
      rl.flashT = Math.max(0, (rl.flashT || 0) - dt);
      txt = `❤ <span class="${rl.clock < 8 ? 'bad' : ''}">${Math.max(0, rl.clock).toFixed(1)}s</span>` + (rl.flashT ? ` <span class="${rl.flash[0] === '+' ? 'good' : 'bad'}">${rl.flash}</span>` : '');
      if (!R.finished && rl.clock <= 0) modeEnd('out'); break; }
    case 'police': { let d = 1e9;
      for (const e of R.ents){ if (!e.police) continue; const p = e.phys, dd = Math.hypot(p.x - c.x, p.z - c.z); d = Math.min(d, dd);
        // light bar flashing red / blue; police steer toward your lane when close
        const ph = (R.time*6 + e.id) % 2 < 1; e.bar[0].material.opacity = ph ? 1 : 0.15; e.bar[1].material.opacity = ph ? 0.15 : 1;
        if (dd < 40){ const i = tr.wrap(c.idx), lat = (c.x - tr.P[i].x)*tr.N[i].x + (c.z - tr.P[i].z)*tr.N[i].z; e.ai.lane += (Math.max(-5, Math.min(5, lat)) - e.ai.lane)*Math.min(1, dt*1.5); } }
      if (!frozen && !R.finished){ if (d < 7.5) rl.bust = Math.min(1, rl.bust + dt*0.42); else rl.bust = Math.max(0, rl.bust - dt*0.22); }
      sfx.siren(R.finished ? 0 : Math.max(0, 1 - d/90));
      txt = `<span class="cop">🚨 ${d < 200 ? Math.round(d) + ' m' : 'far'}</span> BUSTED<span class="meter"><i style="width:${Math.round(rl.bust*100)}%"></i></span>`;
      if (!R.finished && rl.bust >= 1) modeEnd('busted'); break; }
  }
  if (ui.rule.innerHTML !== txt) ui.rule.innerHTML = txt;
}
// police light bar on the roof
function addLightBar(e){
  const mk = col => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:col, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})); s.scale.setScalar(0.9); e.model.root.add(s); return s; };
  const r = mk(0xff2020), b = mk(0x2050ff); r.position.set(-0.35, 1.48, -0.2); b.position.set(0.35, 1.48, -0.2); e.bar = [r, b];
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.25), new THREE.MeshBasicMaterial({color:0x222228})); box.position.set(0, 1.4, -0.2); e.model.root.add(box);
}
// time attack ghost: your record run replayed as a see-through car
function addGhost(R){
  let data = []; try { data = JSON.parse(localStorage.getItem('nd-ghost-' + R.map) || '[]'); } catch(e){}
  if (!data.length) return;
  const m = buildCar(R.local.def, 0x7fd8ff, false, partsOf(R.local.def)), mat = new THREE.MeshBasicMaterial({color:0x7fd8ff, transparent:true, opacity:0.26, depthWrite:false});
  m.root.traverse(o => { if (o.isMesh) o.material = mat; if (o.isSprite || o.isPoints) o.visible = false; });
  R.world.scene.add(m.root); R.ghost = {data, model:m, i:0};
}
function ghostFrame(R, g){
  const D = g.data; if (!D.length) return; const t = R.time;
  while (g.i < D.length - 2 && D[g.i + 1][0] < t) g.i++;
  const a = D[g.i], b = D[Math.min(D.length - 1, g.i + 1)], k = Math.max(0, Math.min(1, (t - a[0])/((b[0] - a[0]) || 1)));
  const root = g.model.root; root.position.set(a[1] + (b[1] - a[1])*k, (a[5 - 1] || 0), a[2] + (b[2] - a[2])*k); root.rotation.y = a[3] + wrapA(b[3] - a[3])*k;
  root.visible = t <= D[D.length - 1][0] + 1;
}
// seconds behind (+) or ahead (−) of the record at this point of the road
function ghostDelta(D, prog, t){
  if (prog < D[0][5] || prog > D[D.length - 1][5]) return null;
  let lo = 0, hi = D.length - 1; while (hi - lo > 1){ const mid = (lo + hi) >> 1; if (D[mid][5] < prog) lo = mid; else hi = mid; }
  const a = D[lo], b = D[hi], k = (prog - a[5])/((b[5] - a[5]) || 1); return t - (a[0] + (b[0] - a[0])*k);
}
// end of a non-race mode: score it, update records, pay coins
function modeEnd(reason){
  const R = race; if (!R || R.finished) return;
  R.finished = true; if (R.driftPts > 0) bank(); R.local.finT = R.time;
  const rl = R.rules, type = rl.type, key = type + ':' + R.map, me = save.name || tgName() || 'You', score = Math.round(R.score);
  const dist = Math.max(0, Math.round(R.local.phys.prog - R.world.track.start));
  let title = MODES[type][1], coins = Math.round(score/30), rows = [];
  if (type === 'drift'){ const medal = MEDALS.find(x => score >= x[0]), best = save.rec[key] || 0;
    if (score > best) save.rec[key] = score; if (medal){ title = medal[1] + ' medal!'; coins += medal[2]; } else title = 'Time up!';
    rows = [{name:me, note:score.toLocaleString() + ' pts', me:true}, {name:'Best here', note:Math.max(best, score).toLocaleString() + ' pts'}, {name:'Medals', note:'🥉 12k  🥈 25k  🥇 40k'}]; }
  if (type === 'time'){ const best = save.rec[key], t = R.time, done = reason === 'finish', nb = done && (!best || t < best);
    if (nb){ save.rec[key] = Math.round(t*100)/100; try { localStorage.setItem('nd-ghost-' + R.map, JSON.stringify(R.ghostRec)); } catch(e){} }
    coins += done ? 150 + (nb ? 250 : 0) : 0; title = nb ? 'New record!' : done ? 'Time Attack' : 'DNF';
    rows = [{name:me, note:done ? fmtTime(t) : 'DNF', me:true}, {name:'Record', note:fmtTime(nb ? t : best || t)}];
    if (best && done) rows.push({name:'Difference', note:(t - best >= 0 ? '+' : '−') + Math.abs(t - best).toFixed(2) + 's'}); }
  if (type === 'touge'){ const rv = R.ents.find(e => e !== R.local), win = reason === 'win' || (reason === 'finish' && rv.finT == null);
    if (win) save.rec[key] = (save.rec[key] || 0) + 1; coins += win ? 450 : 60; title = win ? 'You beat the Touge King!' : 'The Touge King wins';
    rows = [{name:me, note:win ? 'WIN' : 'LOSE', me:true}, {name:rv.name, note:win ? 'LOSE' : 'WIN'}, {name:'Drift score', note:score.toLocaleString()}]; }
  if (type === 'survival'){ const done = reason === 'finish', best = save.rec[key] || 0; if (dist > best) save.rec[key] = dist;
    coins += Math.round(dist/12) + (done ? 400 : 0); title = done ? 'Survived to the finish!' : 'Out of time';
    rows = [{name:me, note:dist.toLocaleString() + ' m', me:true}, {name:'Best here', note:Math.max(best, dist).toLocaleString() + ' m'}, {name:'Drift score', note:score.toLocaleString()}]; }
  if (type === 'police'){ const esc_ = reason === 'finish'; if (esc_) save.rec[key] = (save.rec[key] || 0) + 1;
    coins += esc_ ? 500 : Math.round(dist/20); title = esc_ ? 'You escaped!' : 'BUSTED!';
    rows = [{name:me, note:esc_ ? 'ESCAPED' : 'BUSTED', me:true}, {name:'Distance', note:dist.toLocaleString() + ' m'}, {name:'Drift score', note:score.toLocaleString()}]; }
  save.coins += coins; if (score > save.best) save.best = score; persist();
  haptic(title.includes('BUSTED') || title.includes('Out') || title.includes('wins') ? 'heavy' : 'ok'); sfx.beep(true);
  setTimeout(() => { if (race === R) showResults(title, rows, coins); }, 1400);
  flashMsg(title);
}

// ---------- replays and photo mode ----------
let lastReplay = null;
function startReplay(){
  const rp = lastReplay; if (!rp) return;
  if (race) endRace();
  const world = buildWorld(rp.map, save.quality, rp.weather);
  if (raceEnv) raceEnv.dispose(); raceEnv = skyEnv(world.theme); world.scene.environment = raceEnv;
  const ents = rp.ents.map(p => { const e = makeEnt(world, Object.assign({}, p, {kind:'replay'}), 'replay'); if (p.police){ e.police = true; addLightBar(e); } return e; });
  race = {mode:'replay', map:rp.map, world, ents, local:ents[rp.me] || ents[0], rules:{type:'replay'}, replay:{t:0, i:0, frames:rp.frames, playing:true, cam:'tv', tv:null, photo:null},
    lightsOn:true, time:0, score:0, driftPts:0, finished:true, paused:false};
  show('race'); $('hud').classList.remove('on'); $('replayUI').classList.add('on'); $('rpPlay').textContent = '❚❚'; $('rpCam').textContent = '🎥 TV';
}
function replayFrame(R, dt){
  const rp = R.replay, F = rp.frames, world = R.world, tr = world.track, end = F[F.length - 1][0];
  if (rp.playing && !rp.photo) rp.t += dt;
  if (rp.t > end) rp.t = 0, rp.i = 0;
  while (rp.i < F.length - 2 && F[rp.i + 1][0] < rp.t) rp.i++;
  while (rp.i > 0 && F[rp.i][0] > rp.t) rp.i--;
  const a = F[rp.i], b = F[Math.min(F.length - 1, rp.i + 1)], k = Math.max(0, Math.min(1, (rp.t - a[0])/((b[0] - a[0]) || 1)));
  R.ents.forEach((e, n) => { const o = 1 + n*7, c = e.phys;
    c.x = a[o] + (b[o] - a[o])*k; c.z = a[o + 1] + (b[o + 1] - a[o + 1])*k; c.h = a[o + 2] + wrapA(b[o + 2] - a[o + 2])*k; c.slip = a[o + 3] + (b[o + 3] - a[o + 3])*k;
    c.y = a[o + 4] + (b[o + 4] - a[o + 4])*k; c.spd = a[o + 5]; c.va = c.h - c.slip; c.steerVis = 0; c.idx = tr.nearest(c.x, c.z, c.idx || -1);
    if (rp.playing && !rp.photo) fx(e, world, Math.abs(c.slip) > 0.2 && c.spd > 8, false);
    if (e.model.nitro) e.model.nitro(!!a[o + 6], rp.photo ? 0 : dt);
    syncModel(e, dt);
    if (e.police){ const ph = (rp.t*6 + e.id) % 2 < 1; e.bar[0].material.opacity = ph ? 1 : 0.15; e.bar[1].material.opacity = ph ? 0.15 : 1; } });
  const c = R.local.phys;
  // nitro speed effects in the chase replay too (not in photo mode or the TV/orbit views)
  { const n = R.ents.indexOf(R.local), on = rp.cam === 'chase' && !rp.photo && rp.playing && !!a[1 + n*7 + 6] ? 1 : 0;
    fxBoost += (on - fxBoost)*Math.min(1, dt*(on > fxBoost ? 7 : 2.2)); if (rp.photo || rp.cam !== 'chase') fxBoost = 0;
    if (!R.streaks) R.streaks = makeStreaks(world.scene); R.streaks.update(dt, c, fxBoost); }
  if (rp.photo){ const p = rp.photo; camera.position.set(c.x + Math.sin(p.a)*p.r*Math.cos(p.p), (c.y || 0) + 0.6 + Math.sin(p.p)*p.r, c.z + Math.cos(p.a)*p.r*Math.cos(p.p)); camera.lookAt(c.x, (c.y || 0) + 0.6, c.z); if (camera.fov !== 45){ camera.fov = 45; camera.updateProjectionMatrix(); } }
  else if (rp.cam === 'chase') updCamera(dt, c);
  else if (rp.cam === 'orbit'){ rp.orb = (rp.orb || 0) + dt*0.35; camera.position.set(c.x + Math.sin(rp.orb)*7, (c.y || 0) + 2.4, c.z + Math.cos(rp.orb)*7); camera.lookAt(c.x, (c.y || 0) + 0.7, c.z); if (camera.fov !== 50){ camera.fov = 50; camera.updateProjectionMatrix(); } }
  else {
    // TV cameras: a fixed camera beside the road ahead; when the car has gone past it, move to the next one
    if (!rp.tv || c.idx > rp.tv.i + 30 || c.idx < rp.tv.i - 140){ const i = tr.wrap(Math.min(tr.M - 1, c.idx + 70)), side = Math.random() < 0.5 ? -1 : 1;
      rp.tv = {i, x:tr.P[i].x + tr.N[i].x*side*13, y:3 + Math.random()*3, z:tr.P[i].z + tr.N[i].z*side*13}; }
    camera.position.set(rp.tv.x, rp.tv.y + (c.y || 0), rp.tv.z); camera.lookAt(c.x, (c.y || 0) + 0.6, c.z);
    const d = Math.hypot(c.x - rp.tv.x, c.z - rp.tv.z), fov = Math.max(14, Math.min(55, 2*Math.atan(6/d)*57)); if (Math.abs(camera.fov - fov) > 0.3){ camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  world.setBeam(c.x, c.z, c.y || 0, c.h, true);
  world.update(rp.playing && !rp.photo ? dt : 0, c.x, c.z, c.y || 0);
  $('rpSeek').value = Math.round(rp.t/end*1000); $('rpTime').textContent = fmtTime(rp.t).replace(/\.\d+$/, '');
  draw(world.scene);
  if (rp.shot){ rp.shot = false; savePhoto(); }
}
$('rpExit').onclick = () => { endRace(); show(lastReplayFrom || 'menu'); };
let lastReplayFrom = 'results';
$('rpPlay').onclick = () => { const rp = race && race.replay; if (!rp) return; rp.playing = !rp.playing; $('rpPlay').textContent = rp.playing ? '❚❚' : '▶'; };
$('rpCam').onclick = () => { const rp = race && race.replay; if (!rp) return; const order = ['tv', 'chase', 'orbit'], names = {tv:'🎥 TV', chase:'🎥 Chase', orbit:'🎥 Orbit'};
  rp.cam = order[(order.indexOf(rp.cam) + 1) % order.length]; camPosSet = false; $('rpCam').textContent = names[rp.cam]; };
$('rpSeek').oninput = e => { const rp = race && race.replay; if (!rp) return; rp.t = (+e.target.value)/1000*rp.frames[rp.frames.length - 1][0]; rp.i = 0; };
$('rpPhoto').onclick = () => { const rp = race && race.replay; if (!rp) return; const c = race.local.phys;
  rp.photo = {a:Math.atan2(camera.position.x - c.x, camera.position.z - c.z), p:0.25, r:7}; $('replayUI').classList.remove('on'); $('photoUI').classList.add('on'); };
$('phBack').onclick = () => { const rp = race && race.replay; if (!rp) return; rp.photo = null; $('photoUI').classList.remove('on'); $('replayUI').classList.add('on'); };
$('phShot').onclick = () => { const rp = race && race.replay; if (rp){ rp.shot = true; haptic('light'); } };
// photo mode camera: drag to orbit, pinch / wheel to zoom
{ const pts = new Map(); let pinch = 0;
  addEventListener('pointerdown', e => { if (!(race && race.replay && race.replay.photo) || onUI(e)) return; pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); });
  addEventListener('pointermove', e => { const p = pts.get(e.pointerId), ph = race && race.replay && race.replay.photo; if (!p || !ph) return;
    if (pts.size === 2){ const [a, b] = [...pts.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; const d1 = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) ph.r = Math.max(3, Math.min(20, ph.r*d0/d1)); pinch = 1; return; }
    ph.a -= (e.clientX - p.x)*0.01; ph.p = Math.max(0.03, Math.min(1.3, ph.p + (e.clientY - p.y)*0.006)); p.x = e.clientX; p.y = e.clientY; });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('wheel', e => { const ph = race && race.replay && race.replay.photo; if (ph) ph.r = Math.max(3, Math.min(20, ph.r*(e.deltaY > 0 ? 1.08 : 0.93))); }, {passive:true});
}
// the picture: shown full screen (long-press to save on phones) and downloaded where the browser allows it
function savePhoto(){
  let url; try { url = renderer.domElement.toDataURL('image/jpeg', 0.92); } catch(e){ return toast('Could not take the photo'); }
  let ov = $('photoView'); if (!ov){ ov = document.createElement('div'); ov.id = 'photoView'; ov.innerHTML = '<img alt="Night Drift photo"><div class="dim small">Long-press the photo to save it · tap to close</div>'; document.body.append(ov); ov.onclick = () => ov.classList.remove('on'); }
  ov.querySelector('img').src = url; ov.classList.add('on');
  try { const a = document.createElement('a'); a.href = url; a.download = 'night-drift-' + Date.now() + '.jpg'; document.body.append(a); a.click(); a.remove(); } catch(e){}
}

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
// push-to-talk: hold the walkie-talkie button (or T) in an online race
let talkWant = false;
async function talk(on){
  if (talkWant === on) return; talkWant = on;
  const b = $('bTalk');
  if (!on){ b.classList.remove('on'); if (radio.talking || lk.talking){ if (lk.talking) lk.talk(false); if (radio.talking) radio.talk(false); sfx.radioBeep(false); if (race && race.mode === 'online') net.send({t:'talk', on:false});
    if (race && race.local.row) race.local.row.row.classList.remove('talk'); } return; }
  if (!race || race.mode !== 'online'){ toast('📻 Walkie-talkie works in online races'); return; }
  sfx.unlock(); b.classList.add('on');
  if (voiceMode === 'lk' && lk.ready){
    // LiveKit: turning the microphone on asks permission the first time
    const ok = await lk.talk(true);
    if (!ok){ b.classList.remove('on'); talkWant = false; toast('🎙 Allow the microphone to use the walkie-talkie'); return; }
    if (!talkWant || !race){ lk.talk(false); return; }       // released while the permission prompt was open
    sfx.radioBeep(true); haptic('light'); net.send({t:'talk', on:true});
    if (race.local.row) race.local.row.row.classList.add('talk');
    return;
  }
  const ok = await radio.open();
  if (!ok){ b.classList.remove('on'); talkWant = false; toast('🎙 Allow the microphone to use the walkie-talkie'); return; }
  if (!talkWant || !race) return;                 // released while the permission prompt was open
  radio.talk(true); sfx.radioBeep(true); haptic('light'); net.send({t:'talk', on:true});
  if (race.local.row) race.local.row.row.classList.add('talk');
}
const tb = $('bTalk');
tb.addEventListener('pointerdown', e => { e.preventDefault(); tb.setPointerCapture && tb.setPointerCapture(e.pointerId); talk(true); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => tb.addEventListener(t, () => talk(false)));
tb.addEventListener('contextmenu', e => e.preventDefault());

// ---------- nitro and handbrake buttons (hold) ----------
for (const [id, set] of [['bNitro', v => nitroHeld = v], ['bHand', v => handHeld = v]]){
  const el = $(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture && el.setPointerCapture(e.pointerId); set(true); el.classList.add('held'); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, () => { set(false); el.classList.remove('held'); }));
  el.addEventListener('contextmenu', e => e.preventDefault());
}

// ---------- control modes: buttons / steering wheel / tilt ----------
const CTRL = ['buttons', 'wheel', 'tilt'], CTRL_NAME = {buttons:'Touch buttons', wheel:'Steering wheel', tilt:'Tilt (gyroscope)'};
function applyCtrl(){
  const c = CTRL.includes(save.ctrl) ? save.ctrl : 'buttons';
  document.body.dataset.ctrl = c;
  document.querySelectorAll('.bCtrl').forEach(b => b.textContent = '🎮 ' + CTRL_NAME[c]);
}
async function cycleCtrl(){
  let next = CTRL[(CTRL.indexOf(save.ctrl || 'buttons') + 1) % CTRL.length];
  if (next === 'tilt'){
    // iPhone asks permission for motion sensors (must come from a tap)
    const DOE = window.DeviceOrientationEvent;
    if (!DOE) next = 'buttons';
    else if (typeof DOE.requestPermission === 'function'){ try { if (await DOE.requestPermission() !== 'granted'){ toast('Motion access was not allowed'); next = 'buttons'; } } catch(e){ next = 'buttons'; } }
  }
  save.ctrl = next; persist(); applyCtrl(); toast('🎮 ' + CTRL_NAME[next] + (next === 'tilt' ? ' — tilt the phone to steer' : ''));
}
document.querySelectorAll('.bCtrl').forEach(b => b.onclick = cycleCtrl);
// tilt: phone rolled left/right; 25° = full lock, small dead zone in the middle
addEventListener('deviceorientation', e => {
  if (save.ctrl !== 'tilt' || e.gamma == null) return;
  const ang = (window.screen.orientation && window.screen.orientation.angle) || window.orientation || 0;
  let a = ang === 90 ? e.beta : (ang === -90 || ang === 270) ? -e.beta : e.gamma;
  a = Math.abs(a) < 2.5 ? 0 : a - Math.sign(a)*2.5;
  tiltV = Math.max(-1, Math.min(1, a/25));
});
// steering wheel: drag around its centre; 100° either way = full lock; springs back when let go
{
  const w = $('wheel'), rim = w.querySelector('.rim'); let pid = null, startA = 0, base = 0;
  const angOf = e => { const r = w.getBoundingClientRect(); return Math.atan2(e.clientX - (r.left + r.width/2), -(e.clientY - (r.top + r.height/2))); };
  const setW = deg => { const d = Math.max(-100, Math.min(100, deg)); wheelV = d/100; rim.style.transform = `rotate(${d}deg)`; };
  w.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; w.setPointerCapture(pid); startA = angOf(e); base = wheelV*100; w.classList.add('held'); });
  w.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; let d = (angOf(e) - startA)*180/Math.PI; if (d > 180) d -= 360; if (d < -180) d += 360; setW(base + d); });
  const up = e => { if (e.pointerId !== pid) return; pid = null; w.classList.remove('held');
    const spring = () => { if (pid != null) return; const d = wheelV*100*0.7; setW(Math.abs(d) < 2 ? 0 : d); if (Math.abs(d) >= 2) requestAnimationFrame(spring); }; spring(); };
  w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
}
$('bCam').onclick = () => setCam();
const hb = $('bHorn');
hb.addEventListener('pointerdown', e => { e.preventDefault(); hb.setPointerCapture && hb.setPointerCapture(e.pointerId); horn(true); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => hb.addEventListener(t, () => horn(false)));
hb.addEventListener('contextmenu', e => e.preventDefault());

// ---------- input ----------
const onUI = e => e.target.closest && e.target.closest('button,input,.panel,.modal,#wheel');
addEventListener('pointerdown', e => { sfx.unlock(); if (race && race.demo != null && screen === 'race'){ endRace(); show('menu'); return; } if (screen !== 'race' || onUI(e) || (save.ctrl && save.ctrl !== 'buttons')) return; touches.set(e.pointerId, e.clientX < innerWidth/2 ? -1 : 1); });
addEventListener('pointermove', e => { if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX < innerWidth/2 ? -1 : 1); });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => touches.delete(e.pointerId)));
addEventListener('blur', () => { touches.clear(); for (const k in keys) keys[k] = false; });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.code] = true; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape' && screen === 'race') $('bPause').onclick();
  if (screen === 'race' && !e.repeat){ if (e.code === 'KeyH') horn(true); if (e.code === 'KeyL') setLights(!lightsPref); if (e.code === 'KeyC') setCam(); if (e.code === 'KeyT') talk(true); } });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyH') horn(false); if (e.code === 'KeyT') talk(false); });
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
  gHold = Math.max(0, gHold - dt); if (!gHold) gAngle += dt*0.25;
  if (gcar && gcar.nitro) gcar.nitro(gcar.revT > 0.1 && gcar.revT < 0.75, dt);
  if (gcar && gcar.revT > 0){ gcar.revT -= dt; gcar.body.rotation.z = Math.sin(gcar.revT*60)*0.006*gcar.revT; gcar.body.rotation.x = -0.012*Math.max(0, gcar.revT - 0.3); }
  const garage = screen === 'garage';
  // keep the car in the space the panel leaves free: shift the picture toward it, and step back if that space is small
  const W = innerWidth, H = innerHeight, pn = $(garage ? 'gPanel' : 'mPanel');
  let fx = W/2, fy = H/2, room = 1;
  if (pn && (screen === 'menu' || garage)){
    const b = pn.getBoundingClientRect(), top = garage ? 110 : 60;
    if (b.width && b.width < W*0.6){ fx = b.left > W/2 ? b.left/2 : (b.right + W)/2; room = (W - b.width)/W; }      // docked left or right
    else if (b.height){ fy = (top + b.top)/2; room = Math.max(0.25, (b.top - top)/H); }                               // sheet at the bottom
  }
  const r = (garage ? 7.6*gZoom : 8.8)*Math.min(1.7, Math.max(1, 0.62/room));
  camera.fov = baseFov; camera.setViewOffset(W, H, W/2 - fx, H/2 - fy, W, H);
  camera.position.set(Math.sin(gAngle)*r*Math.cos(garage ? gPitch*0.5 : 0), garage ? 2.6 + gPitch*4*gZoom : 3.4, Math.cos(gAngle)*r*Math.cos(garage ? gPitch*0.5 : 0));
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
  applyCtrl();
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
