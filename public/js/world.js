// Season maps: long point-to-point sprint roads, scenery, weather, lighting and effects.
import * as THREE from 'three';

export const HALF = 8.5;          // half road width
export const START_AT = 60;       // sample index of the start line
export const FINISH_GAP = 90;     // run-off after the finish line

export const THEMES = {
  spring:{ name:'Spring', sub:'Sakura Pass', seed:7, touge:true, trees:'sakura', weather:'petals',
    skyTop:0x1e2448, fog:0x5e6890, ground:0x4a7444, ground2:0x7a9a4a, river:0x4a76a4, road:0x3d3b4a, shoulder:0, rails:false,
    trunk:0x4a2f34, blossom:[0xf7b8cb, 0xffd3df, 0xec9bb6, 0xfff0f4], leaf:[0x7ab04a, 0x5a9a44, 0x8ac050], conifer:0x2c4a3e, bush:0x4f7a44, bush2:0xe884a8, rock:0x8f8da6,
    decal:0xf8c4d2, part:[0xf7b8cb, 0xffd3df, 0xec9bb6, 0xfff0f4], far:0x5a4a7a, farCap:0xc4b0e0,
    hemiS:0xb8c0ee, hemiG:0x34402e, sun:0xffe0d0, sunI:1.6, smoke:0xeae2f0, tuft:0x5c7a4c, terr:1 },
  summer:{ name:'Summer', sub:'Grand Canyon', seed:11, touge:true, trees:'cactus', weather:'dust',
    skyTop:0x3b2459, fog:0xc07a58, ground:0xb0603a, river:0x3a7a78, road:0x4a4446, shoulder:0x9c5434, rails:true,
    cactus:0x4f7a3a, bush:0x8a8048, bush2:0x6f7a3a, rock:0xa0522d, strata:[0x9c4426, 0xb5532e, 0xc86f3c, 0xd9905a, 0xb85a34],
    decal:0x8e4a2a, part:[0xe0b080], far:0x8a4a3e, farCap:0xa05a44,
    hemiS:0xffd0a8, hemiG:0x6a3a2a, sun:0xffb070, sunI:2.4, smoke:0xe8c49a, tuft:0x8a8a48, terr:2.4 },
  autumn:{ name:'Autumn', sub:'Maple Valley', seed:42, touge:true, trees:'maple', weather:'leaves',
    skyTop:0x182a40, fog:0x58788a, ground:0x56703a, ground2:0x8a8a3a, river:0x3a7a8a, road:0x3a3740, shoulder:0, rails:true,
    trunk:0x3c2a22, maple:[0xe8c23a, 0xd9a32c, 0xc6c43e, 0xe0882c, 0x9ab43c], conifer:0x2a4a3a, bush:0x8a9a3a, bush2:0xc4842a, rock:0x8c8082,
    decal:0xd8a42a, part:[0xe8c23a, 0xd9a32c, 0xe0882c, 0xc6c43e, 0x9a5a2a], far:0x5a3e48, farCap:0x9a7a80,
    hemiS:0xa8c0d8, hemiG:0x3a4426, sun:0xffd8a8, sunI:1.9, smoke:0xe6dcd4, tuft:0x8a7a3a, terr:1.2 },
  winter:{ name:'Winter', sub:'Frost Ridge', seed:21, touge:true, trees:'pine', weather:'snow',
    skyTop:0x0c1a36, fog:0x36507e, ground:0x9aaad0, ground2:0xc4d2ec, river:0xa4c0e4, ice:true, road:0x30364d, shoulder:0xb8c6e4, rails:true,
    trunk:0x3a2e2a, pine:0x1f3b48, pine2:0xdfe7f6, snowCap:0xe8eef9, bush:0xc9d6ef, bush2:0x2a4a50, rock:0xd4dcec,
    decal:0xe6edf8, part:[0xffffff], far:0x34477a, farCap:0xd6e0f4,
    hemiS:0x9ab0e8, hemiG:0x3a4a70, sun:0xc4d4ff, sunI:1.4, smoke:0xf0f4ff, tuft:0xdce6f6, terr:1.3 },
  // ---- night environments (style decides the scenery; weather can be changed per race) ----
  city:{ name:'Neon City', sub:'Downtown', seed:101, style:'city', weather:'none',
    skyTop:0x0b0620, fog:0x2a1440, ground:0x24232e, road:0x2c2b35, shoulder:0x3c3b48, rails:true,
    part:[0xffffff], decal:0x3a3946, rock:0x4a4956, bush:0x24423a, bush2:0x1e3038, far:0x1c1232, farCap:0x2a1a44,
    hemiS:0x8a7aff, hemiG:0x201830, sun:0xff6ad8, sunI:0.5, smoke:0xdcd4f4, tuft:0x2a2a33, terr:0,
    neon:[0xff2fa0, 0x2fe0ff, 0xb04bff, 0xffd23f, 0x3fff9a], lamp:0xffb878, bld:[0x1c1a2a, 0x232036, 0x18202e, 0x2a2238] },
  tokyo:{ name:'Tokyo Streets', sub:'Shibuya Night', seed:202, style:'tokyo', weather:'none',
    skyTop:0x0a0a1e, fog:0x2a2038, ground:0x2a2a30, road:0x2e2d36, shoulder:0x45444f, rails:true,
    part:[0xffffff], decal:0x3d3c48, rock:0x4a4956, bush:0x2a4a34, bush2:0x24382c, far:0x1a1628, farCap:0x241e36,
    hemiS:0x9a90d8, hemiG:0x221c28, sun:0xffc8a0, sunI:0.5, smoke:0xe0dcec, tuft:0x2e3a2e, terr:0,
    neon:[0xff4040, 0xffd23f, 0x40ff9a, 0x40b0ff, 0xff8a2a, 0xff4fd0], lamp:0xfff0c8, bld:[0x2a2630, 0x332e3a, 0x262a34, 0x3a3238] },
  factory:{ name:'Abandoned Factory', sub:'Rust Yard', seed:303, style:'factory', weather:'dust',
    skyTop:0x14121a, fog:0x3a3430, ground:0x3a3630, road:0x34333a, shoulder:0x4a4640, rails:true,
    part:[0xb8a890], decal:0x4a443c, rock:0x5a5550, bush:0x3a4430, bush2:0x4a4a30, far:0x2a2626, farCap:0x3a3232,
    hemiS:0xb0a8a0, hemiG:0x2a2420, sun:0xffb070, sunI:0.8, smoke:0xd8d0c4, tuft:0x5a5a3a, terr:0.4,
    lamp:0xffa860, bld:[0x5a3a2a, 0x4a4a4c, 0x6a4a34, 0x3e4450] },
  coast:{ name:'Coastal Highway', sub:'Seaside Run', seed:404, style:'coast', weather:'none',
    skyTop:0x0c1430, fog:0x24365a, ground:0x6a6452, road:0x34343e, shoulder:0x8a8068, rails:true,
    part:[0xffffff], decal:0x7a7260, rock:0x6a6460, bush:0x3a5a3a, bush2:0x4a6a3a, far:0x22304e, farCap:0x3a4a6a,
    hemiS:0x9ab4e8, hemiG:0x2a3040, sun:0xd0dcff, sunI:1.2, smoke:0xeef2ff, tuft:0x6a7a4a, terr:1.5,
    lamp:0xffd9a0, water:0x0a2a4c, trunk:0x5a4632, palm:0x2f6a3a },
  volcano:{ name:'Volcano Road', sub:'Ash Ridge', seed:505, style:'volcano', weather:'ash',
    skyTop:0x1a0608, fog:0x4a1e18, ground:0x2a2224, road:0x302c32, shoulder:0x3a2e2c, rails:true,
    part:[0x8a8080], decal:0x3a302e, rock:0x241c1e, bush:0x3a2a24, bush2:0x4a2a1e, far:0x2a1214, farCap:0x5a1a10,
    hemiS:0xff9a70, hemiG:0x2a1010, sun:0xff7a40, sunI:1.1, smoke:0xb0a8a4, tuft:0x4a3a2a, terr:2.6,
    lava:0xff5a1a },
  parking:{ name:'Underground Parking', sub:'Level B3', seed:606, style:'parking', weather:'none', indoor:true,
    skyTop:0x101014, fog:0x1c1c22, fogNear:12, fogFar:120, ground:0x3c3c44, road:0x45454e, shoulder:0, rails:true,
    part:[0xffffff], decal:0x50505a, rock:0x5a5a62, bush:0x3a3a40, bush2:0x3a3a40, far:0x18181c, farCap:0x18181c,
    hemiS:0xd8e0f0, hemiG:0x30303a, sun:0xe0e8ff, sunI:0.35, smoke:0xe4e4ec, tuft:0x44444c, terr:0,
    lamp:0xe8f0ff }
};
// weather choices for a race ('auto' = the map's own)
export const WEATHERS = ['auto', 'clear', 'rain', 'fog', 'snow'];

// ---------- imported maps: the 3D scenery file plus a prepared centre line of its road ----------
const ASSETS = {};
export const mapReady = key => !THEMES[key] || !THEMES[key].model || !!ASSETS[key];
export async function loadMapAssets(key, onProgress){
  const th = THEMES[key];
  if (!th || !th.model || ASSETS[key]) return true;
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  let buf = null;
  try {   // download with progress
    const r = await fetch(th.model);
    if (r.ok){
      const total = +r.headers.get('content-length') || 0, reader = r.body.getReader(), parts = []; let got = 0;
      for (;;){ const {done, value} = await reader.read(); if (done) break; parts.push(value); got += value.length; if (total && onProgress) onProgress(got/total); }
      const all = new Uint8Array(got); let o = 0; for (const p of parts){ all.set(p, o); o += p.length; } buf = all.buffer;
    }
  } catch(e){}
  if (!buf){   // hosts that cannot serve .glb get the same file packed in a script
    const mod = await import(th.modelJs);
    const bin = atob(mod.default), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); buf = arr.buffer;
  }
  const gltf = await new GLTFLoader().parseAsync(buf, '');
  const tj = await (await fetch(th.trackFile)).json();
  gltf.scene.traverse(o => {
    if (o.isMesh){
      [].concat(o.material).forEach(m => { m.userData.keep = true; if (m.name === 'MiniMap') o.visible = false; if (/sky/i.test(m.name)) m.fog = false; });
      o.geometry.userData.keep = true;
    }
  });
  ASSETS[key] = {scene:gltf.scene, track:tj};
  return true;
}
export function trackFromData(tj){
  const M = tj.x.length, P = [], H = tj.y.slice(), hw = tj.hw.slice(), T = [], N = [], K = [];
  for (let i = 0; i < M; i++) P.push({x:tj.x[i], z:tj.z[i]});
  for (let i = 0; i < M; i++){
    const a = P[Math.max(0, i - 1)], b = P[Math.min(M - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    T.push({x:tx, z:tz}); N.push({x:tz, z:-tx});
  }
  const raw = [];
  for (let i = 0; i < M; i++){ const a = T[Math.max(0, i - 2)], b = T[Math.min(M - 1, i + 2)]; raw.push(((b.x - a.x)*N[i].x + (b.z - a.z)*N[i].z)/4); }
  for (let i = 0; i < M; i++){ let s = 0, n = 0; for (let j = -6; j <= 6; j++){ const k = i + j; if (k >= 0 && k < M){ s += raw[k]; n++; } } K.push(s/n); }
  const wrap = i => Math.max(0, Math.min(M - 1, Math.round(i)));
  const nearest = (x, z, hint) => {
    let best = 0, bd = Infinity;
    if (hint == null || hint < 0){ for (let i = 0; i < M; i++){ const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; best = i; } } }
    else for (let j = -45; j <= 45; j++){ const i = hint + j; if (i < 0 || i >= M) continue; const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; best = i; } }
    return best;
  };
  // solid road edges everywhere (cliffs and drops beyond them)
  const lim = hw.map(h => h + 0.6);
  // surface height across the road (camber, curbs): offsets from the centre height, one row per sample
  let HG = null, lat0 = 0, LW = 0;
  if (tj.hg && tj.lat){ LW = tj.lat.length; lat0 = tj.lat[0]; HG = new Float32Array(tj.hg.length); for (let k = 0; k < tj.hg.length; k++) HG[k] = tj.hg[k]/100; }
  return {P, T, N, K, M, H, hw, HG, lat0, LW, wrap, nearest, start:40, finish:M - 60, limL:lim.slice(), limR:lim.slice()};
}
export const MAP_KEYS = Object.keys(THEMES);

function rng(seed){ let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647, (s - 1) / 2147483646); }

// ---------- sprint track: a long winding road that never crosses itself ----------
// touge: the road runs downhill from start to finish (about 5% on average) — steeper on the straights,
// easing off through tight bends, nearly flat at the start line and on the run-off after the finish
function downhill(track){
  const {M, K} = track, g = [];
  for (let i = 0; i < M; i++){
    let s = 0.05 + 0.022*Math.sin(i*0.0042 + 1) + 0.014*Math.sin(i*0.017) - Math.min(0.03, Math.abs(K[i])*1.1);
    if (i < START_AT + 15 || i > track.finish + 10) s = 0.012;
    g.push(Math.max(0.012, Math.min(0.09, s)));
  }
  const H = new Array(M).fill(0);
  for (let i = M - 2; i >= 0; i--){ let a = 0, n = 0; for (let j = -15; j <= 15; j++){ const k = i + j; if (k >= 0 && k < M){ a += g[k]; n++; } } H[i] = H[i + 1] + a/n; }
  return H;
}
let ROAD_H = null;        // road heights while a map is being built (null: flat)
let EXCL = null;          // while scenery is placed: (x, z) => true where nothing may stand (tunnel hills, canyons)
export function buildTrack(seed){
  for (let attempt = 0; attempt < 40; attempt++){
    const t = tryTrack(seed + attempt*977);
    if (t) return t;
  }
  return tryTrack(seed, true);
}
function tryTrack(seed, force){
  const rnd = rng(seed), ctrl = [new THREE.Vector3(0, 0, -60), new THREE.Vector3(0, 0, 0)];
  let x = 0, z = 0, h = 0, turn = 0;
  const steps = 92, stepLen = 36;
  for (let i = 0; i < steps; i++){
    // straights, sweepers and hairpins, always heading broadly "forward" (+z)
    if (i < 3) turn = 0;
    else if (rnd() < 0.35) turn = (rnd() - .5)*1.9;
    else if (rnd() < 0.3) turn = 0;
    h = Math.max(-1.75, Math.min(1.75, h + turn));
    if (Math.abs(h) > 1.5) turn = -Math.sign(h)*0.6;
    x += Math.sin(h)*stepLen; z += Math.cos(h)*stepLen;
    ctrl.push(new THREE.Vector3(x, 0, z));
  }
  // straight run-off after the finish
  ctrl.push(new THREE.Vector3(x + Math.sin(h)*60, 0, z + Math.cos(h)*60), new THREE.Vector3(x + Math.sin(h)*120, 0, z + Math.cos(h)*120));
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const M = Math.round(curve.getLength());
  const P = curve.getSpacedPoints(M - 1).map(p => ({x:p.x, z:p.z}));
  // reject roads that come back too close to themselves
  if (!force){
    const C = 30, grid = new Map(), key = (a, b) => a + ',' + b;
    for (let i = 0; i < M; i += 2){ const k = key(Math.floor(P[i].x/C), Math.floor(P[i].z/C)); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
    for (let i = 0; i < M; i += 4){
      const cx = Math.floor(P[i].x/C), cz = Math.floor(P[i].z/C);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++){ const l = grid.get(key(cx + a, cz + b)); if (l) for (const j of l){ if (Math.abs(i - j) > 80 && Math.hypot(P[i].x - P[j].x, P[i].z - P[j].z) < HALF*2 + 22) return null; } }
    }
  }
  const T = [], N = [], K = [];
  for (let i = 0; i < M; i++){
    const a = P[Math.max(0, i - 1)], b = P[Math.min(M - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    T.push({x:tx, z:tz}); N.push({x:tz, z:-tx}); // N points left
  }
  const raw = [];
  for (let i = 0; i < M; i++){ const a = T[Math.max(0, i - 2)], b = T[Math.min(M - 1, i + 2)]; raw.push(((b.x - a.x)*N[i].x + (b.z - a.z)*N[i].z)/4); }
  for (let i = 0; i < M; i++){ let s = 0, n = 0; for (let j = -6; j <= 6; j++){ const k = i + j; if (k >= 0 && k < M){ s += raw[k]; n++; } } K.push(s/n); }
  const wrap = i => Math.max(0, Math.min(M - 1, Math.round(i)));
  const nearest = (x, z, hint) => {
    let best = 0, bd = Infinity;
    if (hint == null || hint < 0){ for (let i = 0; i < M; i++){ const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; best = i; } } }
    else for (let j = -45; j <= 45; j++){ const i = hint + j; if (i < 0 || i >= M) continue; const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; best = i; } }
    return best;
  };
  return {P, T, N, K, M, wrap, nearest, start:START_AT, finish:M - FINISH_GAP, limL:new Array(M).fill(HALF + 10), limR:new Array(M).fill(HALF + 10)};
}

// ---------- textures ----------
function canvasTex(w, h, draw, repeat){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  return t;
}
export const TEX = {};
export function makeTextures(){
  if (TEX.asphalt) return;
  TEX.asphalt = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#cfcfd4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++){ const v = 150 + Math.random()*105 | 0; g.fillStyle = `rgba(${v},${v},${v + 6},.55)`; g.fillRect(Math.random()*w, Math.random()*h, 1.5, 1.5); }
    for (let i = 0; i < 14; i++){ g.strokeStyle = 'rgba(90,90,100,.25)'; g.lineWidth = 1; g.beginPath(); let x = Math.random()*w, y = Math.random()*h; g.moveTo(x, y); for (let k = 0; k < 5; k++){ x += (Math.random() - .5)*40; y += Math.random()*30; g.lineTo(x, y); } g.stroke(); }
  }, true);
  TEX.blob = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  // both headlights' light on the road as one pool: 7 m wide × 17 m long, lamps at ±0.55 m, row 0 = at the car.
  // The two lamps are combined with max (not added), so where they overlap it is not brighter: no stripe in the middle.
  TEX.beam = canvasTex(128, 256, (g, W, H) => {
    const d = g.createImageData(W, H), p = d.data, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
    for (let y = 0; y < H; y++){
      const t = y/(H - 1), hw = 0.14 + 2.9*Math.pow(t, 0.8), fade = ss(0, 0.05, t)*Math.pow(1 - t, 1.3);
      for (let x = 0; x < W; x++){
        const xm = ((x + 0.5)/W - 0.5)*7;
        let a = 0;
        for (const lx of [-0.55, 0.55]){ const u = Math.abs(xm - lx)/hw; a = Math.max(a, 1 - ss(0.35, 1, u)); }
        const k = (y*W + x)*4; p[k] = 255; p[k + 1] = 242; p[k + 2] = 212; p[k + 3] = Math.min(255, 255*a*fade*0.85);
      }
    }
    g.putImageData(d, 0, 0);
  });
  TEX.chev = canvasTex(64, 64, (g) => { g.fillStyle = '#f2c81e'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#141414'; g.lineWidth = 11; g.beginPath(); g.moveTo(40, 12); g.lineTo(20, 32); g.lineTo(40, 52); g.stroke(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 61, 61); });
  const diamond = (arrow) => canvasTex(128, 128, (g) => {
    g.translate(64, 64); g.rotate(Math.PI/4); g.fillStyle = '#141414'; g.fillRect(-44, -44, 88, 88); g.fillStyle = '#f2c81e'; g.fillRect(-39, -39, 78, 78); g.setTransform(1, 0, 0, 1, 0, 0);
    g.strokeStyle = '#141414'; g.fillStyle = '#141414'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); arrow(g); });
  TEX.warn = diamond(g => { g.moveTo(72, 98); g.lineTo(72, 66); g.quadraticCurveTo(72, 46, 50, 44); g.stroke(); g.beginPath(); g.moveTo(36, 44); g.lineTo(54, 30); g.lineTo(54, 58); g.closePath(); g.fill(); });
  TEX.hairpin = diamond(g => { g.moveTo(80, 98); g.lineTo(80, 58); g.arc(64, 58, 16, 0, Math.PI, true); g.lineTo(48, 74); g.stroke(); g.beginPath(); g.moveTo(36, 72); g.lineTo(60, 72); g.lineTo(48, 92); g.closePath(); g.fill(); });
  TEX.glow = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  TEX.checker = canvasTex(256, 32, (g) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 4; y++){ g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x*8, y*8, 8, 8); } }, true);
  const banner = txt => canvasTex(512, 96, (g) => {
    g.fillStyle = '#16121f'; g.fillRect(0, 0, 512, 96);
    for (let x = 0; x < 64; x++) for (let y = 0; y < 2; y++){ g.fillStyle = (x + y) % 2 ? '#111' : '#eee'; g.fillRect(x*8, y*8, 8, 8); g.fillRect(x*8, 80 + y*8, 8, 8); }
    g.fillStyle = '#ffd84a'; g.font = 'bold 54px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 50);
  });
  TEX.start = banner('START'); TEX.finish = banner('FINISH');
  // building facade: dark wall with rows of lit and unlit windows (used as an emissive map)
  TEX.windows = canvasTex(64, 128, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const lit = ['#ffd9a0', '#fff2d0', '#a0d8ff', '#ffb070', '#d0c0ff'];
    for (let y = 4; y < H - 4; y += 8) for (let x = 3; x < W - 3; x += 10) if (Math.random() < 0.42){ g.fillStyle = lit[Math.random()*lit.length | 0]; g.globalAlpha = 0.5 + Math.random()*0.5; g.fillRect(x, y, 6, 4); }
    g.globalAlpha = 1;
  });
  // neon billboard signs (generic words, no brands)
  const sign = (txt, c1, c2, jp) => canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = '#05030a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = c2; g.lineWidth = 6; g.shadowColor = c2; g.shadowBlur = 14; g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = c1; g.shadowColor = c1; g.shadowBlur = 18; g.font = `bold ${jp ? 58 : 62}px "Russo One", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W/2, H/2 + 3);
  });
  TEX.signs = [sign('DRIFT', '#ff3fb0', '#3fe0ff'), sign('24H', '#ffd23f', '#ff3f6a'), sign('NIGHT', '#3fe0ff', '#b04bff'), sign('ラーメン', '#ff5a3a', '#ffd23f', true), sign('TURBO', '#3fff9a', '#ff3fb0'), sign('カラオケ', '#ffd23f', '#3fe0ff', true)];
  // vertical shop sign: stacked glowing blocks (tinted per sign)
  TEX.vsign = canvasTex(32, 128, (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); for (let y = 6; y < H - 6; y += 20){ g.fillStyle = '#fff'; g.fillRect(6, y, W - 12, 14); g.fillStyle = '#222'; g.fillRect(10, y + 4, W - 20, 6); } });
  // corrugated metal and concrete
  TEX.corr = canvasTex(64, 64, (g, W, H) => { for (let x = 0; x < W; x++){ const v = 150 + 60*Math.sin(x*0.8) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, H); } for (let i = 0; i < 60; i++){ g.fillStyle = `rgba(120,60,30,${Math.random()*0.5})`; g.fillRect(Math.random()*W, Math.random()*H, 2 + Math.random()*6, 3 + Math.random()*14); } }, true);
  TEX.hazard = canvasTex(64, 64, (g, W, H) => { g.fillStyle = '#f2c81e'; g.fillRect(0, 0, W, H); g.fillStyle = '#151515'; for (let i = -64; i < 128; i += 22){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 11, 0); g.lineTo(i + 11 - 64, 64); g.lineTo(i - 64, 64); g.fill(); } }, true);
}

const lam = (c, extra) => new THREE.MeshLambertMaterial(Object.assign({color:c, flatShading:true}, extra || {}));

// ---------- world ----------
export function buildWorld(key, quality, weatherSel){
  makeTextures();
  const th = THEMES[key] || THEMES.spring, hi = quality === 'high';
  // weather for this race: 'auto' keeps the map's own; indoors there is no rain or snow
  let weather = weatherSel && weatherSel !== 'auto' ? weatherSel : 'clear';
  if (th.indoor && (weather === 'rain' || weather === 'snow')) weather = 'clear';
  const wet = weather === 'rain', snowy = weather === 'snow' && key !== 'winter';
  const asset = th.model ? ASSETS[key] : null;
  let spinFx = null;
  if (th.model && !asset) throw new Error('map not loaded: ' + key);
  const track = asset ? trackFromData(asset.track) : buildTrack(th.seed);
  if (th.touge && !asset) track.H = downhill(track);
  ROAD_H = asset ? null : track.H || null;
  const Hh = i => ROAD_H ? ROAD_H[i] : 0;
  const {P, T, N, K, M} = track;
  track.grip = wet ? 0.86 : snowy ? 0.8 : 1;           // rain and snow: less grip, longer slides
  const rnd = rng(th.seed*31 + 5);
  const scene = new THREE.Scene();
  const fogC = new THREE.Color(th.fog); if (weather === 'fog') fogC.lerp(new THREE.Color(0x8a8a9a), 0.35); if (wet) fogC.multiplyScalar(0.8);
  scene.fog = weather === 'fog' ? new THREE.Fog(fogC, 6, 85) : new THREE.Fog(fogC, (th.fogNear || 55)*(wet ? 0.7 : 1), (th.fogFar || 240)*(wet ? 0.75 : 1));
  scene.background = new THREE.Color(fogC);

  // sky dome, stars and sun/moon glow travel with the camera
  const skyG = new THREE.Group(); scene.add(skyG);
  const sky = new THREE.SphereGeometry(900, 24, 14), sc = [], top = new THREE.Color(th.skyTop), hor = new THREE.Color(th.fog);
  for (let i = 0; i < sky.attributes.position.count; i++){ const y = sky.attributes.position.getY(i)/900; const c = hor.clone().lerp(top, Math.min(1, Math.max(0, y*2.2))); sc.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  skyG.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide, fog:false, depthWrite:false})));
  const sp = [];
  for (let i = 0; i < 700; i++){ const a = rnd()*Math.PI*2, e = 0.25 + rnd()*1.25; sp.push(Math.cos(a)*Math.cos(e)*850, Math.sin(e)*850, Math.sin(a)*Math.cos(e)*850); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  skyG.add(new THREE.Points(sg, new THREE.PointsMaterial({color:0xffffff, size:1.6, sizeAttenuation:false, fog:false, transparent:true, opacity:key === 'summer' ? 0.25 : 0.7})));
  if (!th.indoor && !['city', 'tokyo', 'factory'].includes(th.style)) skyG.add(mountainRanges(th, key, rnd, fogC));
  if (!th.indoor && !['city', 'tokyo', 'factory', 'volcano'].includes(th.style)) skyG.add(cloudLayer(key, rnd, fogC));
  const orb = new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:th.sun, fog:false, depthWrite:false}));
  // season maps: the moon sits on the side the mountains are lit from
  if (th.style) orb.position.set(-420, 330, 520); else orb.position.set(KEY[0]*720, key === 'summer' ? 120 : KEY[1]*720, KEY[2]*720); orb.scale.setScalar(key === 'summer' ? 260 : 150); skyG.add(orb);
  if (th.indoor || weather === 'fog' || wet) orb.visible = false;
  if (th.indoor) skyG.visible = false;

  // lights
  scene.add(new THREE.HemisphereLight(th.hemiS, th.hemiG, 1.7));
  const sun = new THREE.DirectionalLight(th.sun, th.sunI);
  if (hi){ sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 240; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
  scene.add(sun, sun.target);
  const sunOff = th.style ? new THREE.Vector3(-40, 80, 50) : new THREE.Vector3(KEY[0]*100, KEY[1]*(key === 'summer' ? 80 : 100), KEY[2]*100);

  if (asset){
    skyG.visible = false;                                    // the map brings its own sky
    const root = asset.scene; root.scale.setScalar(asset.track.scale); scene.add(root);
    // start and finish: chequered strip and gantry at the road's height
    const {P, N, H} = track;
    for (const [i, tex] of [[track.start, TEX.start], [track.finish, TEX.finish]]){
      const hwI = track.hw[i], g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({color:0x2a2a33, roughness:0.5, metalness:0.6});
      const line = new THREE.Mesh(new THREE.PlaneGeometry(hwI*2, 2), new THREE.MeshBasicMaterial({map:TEX.checker, side:THREE.DoubleSide})); line.rotation.x = -Math.PI/2; line.position.y = 0.12; g.add(line);
      [-1, 1].forEach(s => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.5, 0.5), pm); post.position.set(s*(hwI + 1.2), 3.25, 0); g.add(post); });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(hwI*2 + 3, 0.5, 0.5), pm); beam.position.y = 6.3; g.add(beam);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(hwI*1.6, hwI*0.3), new THREE.MeshBasicMaterial({map:tex, side:THREE.DoubleSide})); sign.position.set(0, 5.2, -0.27); sign.rotation.y = Math.PI; g.add(sign);
      g.position.set(P[i].x, H[i], P[i].z); g.rotation.y = Math.atan2(N[i].x, N[i].z) - Math.PI/2; scene.add(g);
    }
  } else {
  // spatial grid of the road for distance checks
  // distance to the nearest point of the road, reliable out to ~80 m (beyond that it reports 999)
  const grid = new Map(), C = 40, gk = (x, z) => Math.floor(x/C) + ',' + Math.floor(z/C);
  for (let i = 0; i < M; i += 2){ const p = P[i], k = gk(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
  const roadDist = (x, z) => { let bd = 999; const cx = Math.floor(x/C), cz = Math.floor(z/C);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++){ const l = grid.get((cx + a) + ',' + (cz + b)); if (l) for (const i of l){ const d = Math.hypot(P[i].x - x, P[i].z - z); if (d < bd) bd = d; } }
    return Math.max(0, bd - 1); };
  // exact distance to the whole road, for big objects far from where they were placed
  const farDist = (x, z) => { let bd = 1e9; for (let i = 0; i < M; i += 4){ const d = Math.hypot(P[i].x - x, P[i].z - z); if (d < bd) bd = d; } return bd; };
  // ground height. Touge maps: the road's height carried out to the sides, the valley side falling away
  // below the guardrail and the mountain side rising in a steep bank; flat maps: 0
  const RH = track.H, vside = th.seed % 2 ? 1 : -1, sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
  const sideTerm = (d, s) => s === vside ? -Math.min(25, Math.max(0, d - 16)*0.4) : Math.min(20, Math.max(0, d - 14)*0.5);
  const near = (x, z) => {
    let ws = 0, hs = 0, vs = 0, rs = 0; const cx = Math.floor(x/C), cz = Math.floor(z/C);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++){ const l = grid.get((cx + a) + ',' + (cz + b)); if (l) for (const i of l){
      const dx = x - P[i].x, dz = z - P[i].z, d = Math.hypot(dx, dz), sd = dx*N[i].x + dz*N[i].z >= 0 ? 1 : -1, w = 1/((d*d + 4)**2);
      ws += w; hs += w*(RH[i] + sideTerm(d, sd)); rs += w*RH[i]; if (sd === vside) vs += w; } }
    return ws ? [hs/ws, vs/ws, rs/ws] : null;   // ground height, valley share, the road's own height nearby
  };
  // far away: a coarse, smoothed grid of the same thing
  const FC = 40; let FG = null, FV = null, fgX = 0, fgZ = 0, fgW = 0, fgD = 0;
  const farGrid = () => {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P){ x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    fgX = x0 - 900; fgZ = z0 - 900; fgW = Math.ceil((x1 - x0 + 1800)/FC) + 1; fgD = Math.ceil((z1 - z0 + 1800)/FC) + 1;
    let g = new Float32Array(fgW*fgD), v = new Float32Array(fgW*fgD);
    for (let b = 0; b < fgD; b++) for (let a = 0; a < fgW; a++){
      const x = fgX + a*FC, z = fgZ + b*FC; let bd = 1e18, bi = 0;
      for (let i = 0; i < M; i += 5){ const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; bi = i; } }
      const sd = (x - P[bi].x)*N[bi].x + (z - P[bi].z)*N[bi].z >= 0 ? 1 : -1;
      g[b*fgW + a] = RH[bi] + sideTerm(Math.sqrt(bd), sd); v[b*fgW + a] = sd === vside ? 1 : 0;
    }
    for (let pass = 0; pass < 3; pass++) for (const arr of [g, v]){ const c = arr.slice();
      for (let b = 0; b < fgD; b++) for (let a = 0; a < fgW; a++){ let t = 0, n = 0;
        for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++){ const aa = a + q, bb = b + r; if (aa >= 0 && aa < fgW && bb >= 0 && bb < fgD){ t += c[bb*fgW + aa]; n++; } }
        arr[b*fgW + a] = t/n; } }
    FG = g; FV = v;
  };
  const farAt = (x, z) => {
    if (!FG) farGrid();
    const u = Math.max(0, Math.min(fgW - 1.001, (x - fgX)/FC)), w = Math.max(0, Math.min(fgD - 1.001, (z - fgZ)/FC)), a = Math.floor(u), b = Math.floor(w), fu = u - a, fw = w - b;
    const at = (arr) => (arr[b*fgW + a]*(1 - fu) + arr[b*fgW + a + 1]*fu)*(1 - fw) + (arr[(b + 1)*fgW + a]*(1 - fu) + arr[(b + 1)*fgW + a + 1]*fu)*fw;
    return [at(FG), at(FV)];
  };
  const surf = (x, z, d) => {
    if (!RH) return [0, 0];
    const t = sst(40, 78, d);
    if (t < 1){ const n = near(x, z); if (n){ if (t <= 0) return n; const f = farAt(x, z); return [n[0]*(1 - t) + f[0]*t, n[1]*(1 - t) + f[1]*t, n[2]]; } }
    const f = farAt(x, z); return [f[0], f[1], null];
  };

  // ---- bridges over river canyons and tunnels through hills (every outdoor map) ----
  // a canyon crosses the road at right angles on a fairly straight stretch; a tunnel is a 100–150 m stretch
  // with no other part of the road close by. Nothing else may stand in either.
  const gorges = [], tunnels = [];
  const otherRoad = (x, z, i, far) => { const cx = Math.floor(x/C), cz = Math.floor(z/C);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++){ const l = grid.get((cx + a) + ',' + (cz + b)); if (l) for (const j of l) if (Math.abs(j - i) > 150 && Math.hypot(P[j].x - x, P[j].z - z) < far) return true; }
    return false; };
  if (!th.indoor){
    const used = [], free = (a, b) => a > START_AT + 140 && b < track.finish - 80 && used.every(([u, v]) => b < u - 150 || a > v + 150);
    for (let tries = 0, want = 2; tries < 200 && gorges.length < want; tries++){
      const c = START_AT + 200 + Math.floor(rnd()*(track.finish - START_AT - 320));
      if (!free(c - 40, c + 40)) continue;
      let bent = 0; for (let i = c - 40; i <= c + 40; i++) bent = Math.max(bent, Math.abs(K[i]));
      if (bent > 0.016) continue;
      const nx = N[c].x, nz = N[c].z; let ok = true;
      const GL = 170;   // canyon half-length; it ends in a rounded basin
      for (let sd = 34; sd <= GL + 30 && ok; sd += 6) for (const sg of [-1, 1]){ if (otherRoad(P[c].x + nx*sd*sg, P[c].z + nz*sd*sg, c, 34) || roadDist(P[c].x + nx*sd*sg, P[c].z + nz*sd*sg) < 26) ok = false; }
      if (!ok) continue;
      const D = RH ? 18 : 12;
      gorges.push({c, x0:P[c].x - nx*GL, z0:P[c].z - nz*GL, x1:P[c].x + nx*GL, z1:P[c].z + nz*GL, floor:Hh(c) - D, k:D/9});
      used.push([c - 40, c + 40]);
    }
    for (let tries = 0; tries < 200 && tunnels.length < 2; tries++){
      const len = 100 + Math.floor(rnd()*50), a = START_AT + 160 + Math.floor(rnd()*(track.finish - START_AT - 300 - len)), b = a + len;
      if (!free(a - 20, b + 20)) continue;
      let ok = true; for (let i = a - 20; i <= b + 20 && ok; i += 4) if (otherRoad(P[i].x, P[i].z, i, 80)) ok = false;
      if (!ok) continue;
      tunnels.push({a, b}); used.push([a - 20, b + 20]);
    }
  }
  const gorgeDist = (g, x, z) => { const dx = g.x1 - g.x0, dz = g.z1 - g.z0, t = Math.max(0, Math.min(1, ((x - g.x0)*dx + (z - g.z0)*dz)/(dx*dx + dz*dz))); return Math.hypot(g.x0 + dx*t - x, g.z0 + dz*t - z); };
  // nearest road sample (within ~80 m), for "is this point on top of a tunnel"
  const nearestIdx = (x, z) => { let bd = 1e9, bi = -1; const cx = Math.floor(x/C), cz = Math.floor(z/C);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++){ const l = grid.get((cx + a) + ',' + (cz + b)); if (l) for (const i of l){ const d = (P[i].x - x)**2 + (P[i].z - z)**2; if (d < bd){ bd = d; bi = i; } } }
    return [Math.sqrt(bd), bi]; };
  const zone = (x, z) => {
    for (const g of gorges) if (gorgeDist(g, x, z) < 22) return true;
    if (tunnels.length){ const [d, i] = nearestIdx(x, z); if (d < 58) for (const t of tunnels) if (i >= t.a - 8 && i <= t.b + 8) return true; }
    return false; };

  // season maps: a river winding along the valley beside the road, carved into the ground
  const rivers = [], rGrid = new Map(), RC = 40;
  if (th.river){
    const side = th.seed % 2 ? 1 : -1; let run = [];
    const flush = () => { if (run.length > 40) rivers.push(run); run = []; };
    for (let i = 0; i < M; i += 3){
      const o = side*(52 + 14*Math.sin(i*0.009 + th.seed)), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o, last = run[run.length - 1];
      if (roadDist(x, z) < 40 || (last && ((x - last.x)*T[i].x + (z - last.z)*T[i].z < 0.8 || Math.hypot(x - last.x, z - last.z) > 14))){ flush(); continue; }
      if (zone(x, z)){ flush(); continue; }
      run.push({x, z});
    }
    flush();
    for (const r of rivers){
      for (let pass = 0; pass < 2; pass++) for (let k = 1; k < r.length - 1; k++){ r[k].x = (r[k - 1].x + r[k].x*2 + r[k + 1].x)/4; r[k].z = (r[k - 1].z + r[k].z*2 + r[k + 1].z)/4; }
      // water level: the ground's height there (touge maps: down in the valley), smoothed along the river
      const w = r.map(p => surf(p.x, p.z, roadDist(p.x, p.z))[0]);
      r.forEach((p, k) => { let a = 0, n = 0; for (let j = -8; j <= 8; j++){ const q = k + j; if (q >= 0 && q < r.length){ a += w[q]; n++; } } p.w = a/n; });
      for (const p of r){ const k = Math.floor(p.x/RC) + ',' + Math.floor(p.z/RC); if (!rGrid.has(k)) rGrid.set(k, []); rGrid.get(k).push(p); }
    }
  }
  const riverAt = (x, z) => { let bd = 999, bw = 0; if (!rivers.length) return [bd, bw]; const cx = Math.floor(x/RC), cz = Math.floor(z/RC);
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++){ const l = rGrid.get((cx + a) + ',' + (cz + b)); if (l) for (const p of l){ const d = Math.hypot(p.x - x, p.z - z); if (d < bd){ bd = d; bw = p.w; } } }
    return [bd, bw]; };
  const riverDist = (x, z) => riverAt(x, z)[0];
  const tCell = hi ? 10 : 16;
  const hill = (x, z, d) => { let y = hill0(x, z, d);
    for (const g of gorges){ const gd = gorgeDist(g, x, z); if (gd < 120) y = Math.min(y, g.floor + Math.max(0, gd - 7)*g.k); }   // canyon: steep walls, flat floor
    return y; };
  const hill0 = (x, z, d) => {
    const ramp = Math.min(1, Math.max(0, (d - 22)/56)), [base, valley, roadY] = surf(x, z, d);
    let y = 0;
    if (ramp && !th.indoor){
      let n = 7*(Math.sin(x*0.013 + 1.3)*Math.cos(z*0.011) + 0.5*Math.sin(x*0.031 + z*0.027)) + 5 + 3*Math.sin(z*0.05 + x*0.004);
      if (!th.style) n += 9*ramp*(1 + Math.sin(x*0.0061 + 0.7)*Math.cos(z*0.0047 + 1.1));   // big rolling hills further out
      n = Math.max(0, n)*th.terr*(1 - 0.6*valley);   // gentler bumps on the valley side
      if (key === 'summer') n = Math.floor(n/4.5)*4.5;          // stepped canyon terraces
      y = th.style === 'coast' ? ramp*(n - 5*th.terr)*1.3 : n*ramp + ramp*ramp*4;   // coast: the land drops into the sea in places
    }
    // river bed: below the water in the middle, banks rising to meet the hills
    if (rivers.length){ const [rd, wl] = riverAt(x, z); if (rd < 75){ const bed = wl - base - 1.8 + Math.max(0, rd - 6)*0.22 + Math.max(0, rd - 20)**2*0.02; if (bed < y) y = bed; } }
    // keep the ground under the road surface: the terrain mesh is coarse (one point every 10–16 m), so every triangle
    // that touches the road must stay below it; the bank only rises beyond that, smoothly
    // …and beside the road (under the guardrails) never far below it either, so the rails don't stand on stilts
    if (RH && roadY != null) return Math.max(Math.min(base + y, roadY - 0.35 + Math.max(0, d - (HALF + 1.5*tCell))*0.55), d < HALF + tCell ? roadY - 0.6 - Math.max(0, d - HALF - 4)*0.3 : -1e9);
    return Math.min(base + y, Math.max(0, d - (HALF + 1.5*tCell))*0.55);
  };

  // terrain covering the whole road
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of P){ minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const pad = 420, gw = maxX - minX + pad*2, gd = maxZ - minZ + pad*2, cell = tCell;
  const gg = new THREE.PlaneGeometry(gw, gd, Math.ceil(gw/cell), Math.ceil(gd/cell)); gg.rotateX(-Math.PI/2); gg.translate((minX + maxX)/2, 0, (minZ + maxZ)/2);
  const gp = gg.attributes.position, gc = [], base = new THREE.Color(th.ground), band = new THREE.Color(), bankC = new THREE.Color(th.ice ? 0xd6e0f0 : key === 'summer' ? 0x8a5a3a : 0x6e6650), ground2 = new THREE.Color(th.ground2 || th.ground);
  if (snowy) base.lerp(new THREE.Color(0xdfe6f2), 0.65);
  for (let i = 0; i < gp.count; i++){
    const x = gp.getX(i), z = gp.getZ(i), d = roadDist(x, z), y = hill(x, z, d);
    gp.setY(i, y);
    // canyon walls and floor: bare rock
    if (gorges.some(g => gorgeDist(g, x, z) < 60) && y < hill0(x, z, d) - 0.8){ band.set(key === 'summer' ? th.strata[Math.floor(Math.abs(y)/3) % th.strata.length] : th.rock || 0x6a6a70).multiplyScalar(0.85 + rnd()*0.3); gc.push(band.r, band.g, band.b); continue; }
    if (key === 'summer' && y > 1){ band.set(th.strata[Math.floor(y/4.5) % th.strata.length]); gc.push(band.r, band.g, band.b); continue; }
    const v = 1 + 0.06*Math.sin(x*0.07 + z*0.05) + 0.04*Math.sin(x*0.21 - z*0.17) + y*0.006;
    if (rivers.length && y < 0.5 && riverDist(x, z) < 22){ band.copy(base).lerp(bankC, Math.min(1, (0.5 - y)/1.2)); gc.push(band.r*v, band.g*v, band.b*v); continue; }
    // season maps: lighter, yellower patches across the hills, and a little variation from point to point
    const p = th.style || snowy || key === 'summer' ? 0 : Math.max(0, Math.sin(x*0.021 + 0.4)*Math.cos(z*0.017 - 0.8) + 0.3*Math.sin(x*0.07 + z*0.05))*0.6, w = th.style ? v : v*(0.93 + rnd()*0.14);
    band.copy(base).lerp(ground2, p); gc.push(band.r*w, band.g*w, band.b*w);
  }
  gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
  gg.computeVertexNormals();
  const gx = gg.parameters.widthSegments, gz = gg.parameters.heightSegments, gsx = gw/gx, gsz = gd/gz, gx0 = (minX + maxX)/2 - gw/2, gz0 = (minZ + maxZ)/2 - gd/2;
  const meshY = (x, z) => { const u = Math.max(0, Math.min(gx - 1e-6, (x - gx0)/gsx)), v = Math.max(0, Math.min(gz - 1e-6, (z - gz0)/gsz)), a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b;
    const V = (i, j) => gp.getY(j*(gx + 1) + i);
    return fu + fv <= 1 ? V(a, b) + (V(a + 1, b) - V(a, b))*fu + (V(a, b + 1) - V(a, b))*fv : V(a + 1, b + 1) + (V(a, b + 1) - V(a + 1, b + 1))*(1 - fu) + (V(a + 1, b) - V(a + 1, b + 1))*(1 - fv); };
  const ground = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true}));
  ground.receiveShadow = hi; scene.add(ground);
  if (rivers.length){
    const wc = new THREE.Color(th.river), wm = th.ice ? new THREE.MeshStandardMaterial({color:wc, roughness:0.3, metalness:0.25, emissive:wc.clone().multiplyScalar(0.12), side:THREE.DoubleSide})
      : new THREE.MeshStandardMaterial({color:wc, roughness:0.08, metalness:0.6, emissive:wc.clone().multiplyScalar(0.1), side:THREE.DoubleSide});
    for (const r0 of rivers){
      // reach a little past both ends, so the water fills the carved bed
      const a = r0[0], b = r0[1], y0 = r0[r0.length - 2], z0 = r0[r0.length - 1], la = Math.hypot(a.x - b.x, a.z - b.z) || 1, lz = Math.hypot(z0.x - y0.x, z0.z - y0.z) || 1;
      const r = [{x:a.x + (a.x - b.x)/la*12, z:a.z + (a.z - b.z)/la*12, w:a.w}, ...r0, {x:z0.x + (z0.x - y0.x)/lz*12, z:z0.z + (z0.z - y0.z)/lz*12, w:z0.w}], n = r.length, pos = [], idx = [];
      r.forEach((p, k) => { const q0 = r[Math.max(0, k - 1)], q1 = r[Math.min(n - 1, k + 1)], tx = q1.x - q0.x, tz = q1.z - q0.z, l = Math.hypot(tx, tz) || 1, nx = tz/l*15, nz = -tx/l*15;
        pos.push(p.x + nx, p.w - 0.45, p.z + nz, p.x - nx, p.w - 0.45, p.z - nz); if (k < n - 1){ const q = k*2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
      const m = new THREE.Mesh(g, wm); m.receiveShadow = hi; scene.add(m);
    }
  }
  if (th.water){ const sea = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), new THREE.MeshStandardMaterial({color:th.water, roughness:0.12, metalness:0.6}));
    sea.rotation.x = -Math.PI/2; sea.position.set((minX + maxX)/2, -0.5, (minZ + maxZ)/2); scene.add(sea); }

  // far backdrop along both sides of the road (pre-hazed, no fog)
  const farA = [], farB = [], urban = th.style === 'city' || th.style === 'tokyo' || th.style === 'factory', mids = {pos:[], col:[]}, fogS = srgb(fogC);
  if (!th.indoor) for (let i = 0; i < M; i += urban ? 22 : 45) for (const side of [-1, 1]){
    const o = side*(430 + rnd()*220), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
    const h = 80 + rnd()*150, w = 90 + rnd()*110;
    if (farDist(x, z) < w*0.75 + 160) continue;
    if (urban){ const bh = (th.style === 'city' ? 90 : 40) + rnd()*(th.style === 'city' ? 160 : 50), bw = 30 + rnd()*40; farA.push({x, y:bh/2, z, sx:bw, sy:bh, sz:bw, ry:rnd()*6}); continue; }
    if (key === 'summer'){ farA.push({x, y:-12, z, sx:w*1.4, sy:h*0.75, sz:w*1.2, ry:rnd()*6}); farB.push({x, y:h*0.75 - 10, z, sx:w*0.92, sy:4, sz:w*0.8, ry:rnd()*6}); }
    else mountain(mids, x, hill(x, z, 999) - 14, z, w*(0.6 + rnd()*0.25), h + 14, rnd, LAND[key] || LAND.coast, fogS, 0.3, null);
  }
  if (urban) instanced(scene, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({map:TEX.windows, color:0x9a8ab8, fog:false}), farA);
  else if (key === 'summer') instanced(scene, peakGeometry(th, key, rnd, fogC), new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true, fog:false}), farA);
  else if (mids.pos.length) scene.add(meshFrom(mids, new THREE.MeshBasicMaterial({vertexColors:true, fog:false})));
  if (key === 'summer') instanced(scene, new THREE.CylinderGeometry(0.42, 0.42, 1, 7), new THREE.MeshLambertMaterial({color:new THREE.Color(th.farCap).lerp(fogC, 0.25), flatShading:true, fog:false}), farB);

  // road surface and markings
  // wet road: dark and glossy, reflecting the sky, lamps and headlights
  const roadMat = wet ? new THREE.MeshStandardMaterial({color:new THREE.Color(th.road).multiplyScalar(0.75), map:TEX.asphalt, roughness:0.2, metalness:0.45, envMapIntensity:1.6})
    : new THREE.MeshStandardMaterial({color:snowy ? new THREE.Color(th.road).lerp(new THREE.Color(0xc8d0e0), 0.25) : th.road, map:TEX.asphalt, roughness:0.88, metalness:0});
  ribbon(scene, P, N, 0, M, -HALF, HALF, 0.02, roadMat, true).receiveShadow = hi;
  if (th.shoulder){ const sm = lam(th.shoulder); ribbon(scene, P, N, 0, M, HALF - 0.2, HALF + 3.4, 0.014, sm).receiveShadow = hi; ribbon(scene, P, N, 0, M, -HALF - 3.4, -HALF + 0.2, 0.014, sm).receiveShadow = hi; }
  ribbon(scene, P, N, 0, M, -0.14, 0.14, 0.04, new THREE.MeshBasicMaterial({color:0xd9b52f}));
  const edge = new THREE.MeshBasicMaterial({color:0x9a97ad});
  ribbon(scene, P, N, 0, M, HALF - 0.65, HALF - 0.42, 0.04, edge); ribbon(scene, P, N, 0, M, -HALF + 0.42, -HALF + 0.65, 0.04, edge);
  // start and finish: chequered line + gantry
  for (const [i, tex] of [[track.start, TEX.start], [track.finish, TEX.finish]]){
    ribbon(scene, P, N, i, i + 2, -HALF, HALF, 0.045, new THREE.MeshBasicMaterial({map:TEX.checker}), true);
    const g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({color:0x2a2a33, roughness:0.5, metalness:0.6});
    [-1, 1].forEach(s => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.5, 0.5), pm); post.position.set(s*(HALF + 1.2), 3.25, 0); post.castShadow = hi; g.add(post); });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(HALF*2 + 3, 0.5, 0.5), pm); beam.position.y = 6.3; g.add(beam);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(HALF*1.6, HALF*0.3), new THREE.MeshBasicMaterial({map:tex, side:THREE.DoubleSide})); sign.position.set(0, 5.2, -0.27); sign.rotation.y = Math.PI; g.add(sign);
    const lamps = new THREE.MeshStandardMaterial({color:0xffd84a, emissive:0xffd84a, emissiveIntensity:2.5});
    for (let k = -3; k <= 3; k++){ const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.2), lamps); l.position.set(k*2.2, 6.6, 0); g.add(l); }
    g.position.set(P[i].x, Hh(i), P[i].z); g.rotation.y = Math.atan2(N[i].x, N[i].z) - Math.PI/2; scene.add(g);
  }

  // guardrails along both sides of the whole road (every map), following the road up and down;
  // on the outside of every bend a row of chevron boards on the rail, and a warning sign before it
  const posts = [], beams = [], beams2 = [], signs = [], signPosts = [], backs = [], refl = [], warns = [], hairs = [], warnPosts = [], warnBacks = [];
  const lastOn = {'-1':null, '1':null};
  for (let i = 0; i < M; i++){ track.limL[i] = HALF + 2.15; track.limR[i] = HALF + 2.15; }
  const onBridge = i => gorges.some(g => Math.hypot(P[i].x - P[g.c].x, P[i].z - P[g.c].z) < 27);
  // a post standing at (x, z) beside road sample i, from the ground (or the bridge deck) up to height top above the road
  const postAt = (x, z, i, top) => { const h = Hh(i), bot = onBridge(i) ? h - 1.35 : Math.min(h, meshY(x, z)) - 0.25; return {x, y:(h + top + bot)/2, z, sy:h + top - bot}; };
  for (let i = 0; i < M; i++){
    const k = K[i], h = Hh(i);
    if (i % 3 === 0) for (const side of [-1, 1]){
      const o = side*(HALF + 2.3), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o, last = lastOn[side];
      if (roadDist(x, z) > HALF + 0.5){
        posts.push(Object.assign(postAt(x, z, i, 1.0), {ry:Math.atan2(T[i].x, T[i].z)}));
        if (last && i - last.i === 3){
          const dx = x - last.x, dz = z - last.z, dy = h - last.h, ry = Math.atan2(dx, dz), flat = Math.hypot(dx, dz), L = Math.hypot(flat, dy) + 0.05, rx = -Math.atan2(dy, flat);
          const mx = (x + last.x)/2, mz = (z + last.z)/2, my = (h + last.h)/2;
          beams.push({x:mx - N[i].x*side*0.12, y:my + 0.82, z:mz - N[i].z*side*0.12, rx, ry, order:'YXZ', sz:L});
          beams2.push({x:mx - N[i].x*side*0.12, y:my + 0.62, z:mz - N[i].z*side*0.12, rx, ry, order:'YXZ', sz:L});
          if (i % 9 === 0) refl.push({x:mx - N[i].x*side*0.2, y:my + 0.72, z:mz - N[i].z*side*0.2, ry});
        }
        lastOn[side] = {x, z, i, h};
      } else lastOn[side] = null;
    }
    // chevrons: every 7 m through the bend, on short posts just behind the rail, facing the driver
    if (Math.abs(k) > 0.008 && i % 7 === 0){
      const side = k > 0 ? -1 : 1, o = side*(HALF + 2.6), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
      if (roadDist(x, z) > HALF + 0.8){
        const ry = Math.atan2(-T[i].x, -T[i].z), s = Math.abs(k) > 0.03 ? 1.2 : 1;
        signs.push({x, y:h + 1.35 + 0.15*s, z, ry, sx:(k > 0 ? 1 : -1)*s, sy:s});
        backs.push({x:x + T[i].x*0.03, y:h + 1.35 + 0.15*s, z:z + T[i].z*0.03, ry, s});
        signPosts.push(postAt(x, z, i, 1.5));
      }
    }
  }
  // warning signs: one before each bend, on the outside, a hairpin arrow for the tightest ones
  for (let i = 0, last = -999; i < M; i++){
    if (Math.abs(K[i]) < 0.012 || i - last < 120) continue;
    let peak = 0, end = i; while (end < M - 1 && Math.abs(K[end]) > 0.006){ peak = Math.max(peak, Math.abs(K[end])); end++; }
    last = end;
    const j = Math.max(START_AT + 10, i - 45); if (j >= i - 10) continue;
    const side = K[i] > 0 ? -1 : 1, o = side*(HALF + 3.4), x = P[j].x + N[j].x*o, z = P[j].z + N[j].z*o;
    if (roadDist(x, z) < HALF + 1.5) continue;
    const ry = Math.atan2(-T[j].x, -T[j].z), h = Hh(j);
    (peak > 0.035 ? hairs : warns).push({x, y:h + 2.25, z, ry, sx:K[i] > 0 ? 1.5 : -1.5, sy:1.5});
    warnBacks.push({x:x + T[j].x*0.03, y:h + 2.25, z:z + T[j].z*0.03, ry, rz:Math.PI/4, s:1.06});
    warnPosts.push(postAt(x + T[j].x*0.06, z + T[j].z*0.06, j, 2.0));
  }
  const metal = new THREE.MeshStandardMaterial({color:0xb9bdc9, roughness:0.45, metalness:0.6});
  instanced(scene, new THREE.BoxGeometry(0.16, 1.0, 0.16), metal, posts, hi);
  instanced(scene, new THREE.BoxGeometry(0.1, 0.2, 1), metal, beams, hi);
  instanced(scene, new THREE.BoxGeometry(0.1, 0.12, 1), metal, beams2, hi);
  instanced(scene, new THREE.BoxGeometry(0.06, 0.1, 0.1), new THREE.MeshBasicMaterial({color:0xffb020}), refl);
  instanced(scene, new THREE.CylinderGeometry(0.05, 0.05, 1, 6), metal, signPosts.concat(warnPosts), hi);
  instanced(scene, new THREE.BoxGeometry(0.96, 0.96, 0.04), lam(0x333338), backs);
  instanced(scene, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({map:TEX.chev, side:THREE.DoubleSide}), signs);
  instanced(scene, new THREE.BoxGeometry(1.1, 1.1, 0.04), lam(0x333338), warnBacks);
  instanced(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map:TEX.warn, transparent:true, alphaTest:0.5, side:THREE.DoubleSide}), warns);
  instanced(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map:TEX.hairpin, transparent:true, alphaTest:0.5, side:THREE.DoubleSide}), hairs);

  // ---------- scenery scattered along the road ----------
  EXCL = zone;
  const styleCtx = {P, N, T, K, M, th, hi, rnd, roadDist, farDist, hill, key, wet, spin:null};
  if (th.style){ buildStyle(scene, styleCtx); spinFx = styleCtx.spin; }
  else {
  const spots = [];
  const count = Math.round(M*(hi ? 3.2 : 2.0));
  for (let n = 0; n < count; n++){
    const i = Math.floor(rnd()*M), side = rnd() < 0.5 ? -1 : 1, off = HALF + 5 + Math.pow(rnd(), 1.6)*130;
    const x = P[i].x + N[i].x*side*off + (rnd() - .5)*8, z = P[i].z + N[i].z*side*off + (rnd() - .5)*8, d = roadDist(x, z);
    if (d < HALF + 4.5) continue;
    spots.push({x, y:hill(x, z, d), z, d, s:0.8 + rnd()*0.8, ry:rnd()*6, r:rnd(), rv:riverDist(x, z)});
  }
  const trees = [], bushes = [], rocks = [], tufts = [], decals = [];
  for (const o of spots){
    if (o.r < 0.42){ if (o.rv > 15) trees.push(o); }
    else if (o.r < 0.58){ if (o.rv > 13) bushes.push(o); }
    else if (o.r < 0.7) rocks.push(o);
    else if (o.d < 34) tufts.push(o);
  }
  // decals on the ground near the road (petals, leaves, snow, sand patches)
  for (let n = 0; n < (hi ? M*2.2 : M*1.1); n++){
    const i = Math.floor(rnd()*M), side = rnd() < 0.5 ? -1 : 1, o = side*(HALF - 1 + rnd()*14);
    const x = P[i].x + N[i].x*o + (rnd() - .5)*2, z = P[i].z + N[i].z*o + (rnd() - .5)*2;
    decals.push({x, y:(Math.abs(o) < HALF ? Hh(i) : hill(x, z, roadDist(x, z))) + 0.06, z, ry:rnd()*6, s:0.25 + rnd()*0.35});
  }
  if (th.weather === 'petals' || th.weather === 'leaves') for (let n = 0; n < (hi ? M*0.9 : M*0.45); n++){
    const i = Math.floor(rnd()*M), o = (rnd() - .5)*2*(HALF - 0.3);
    decals.push({x:P[i].x + N[i].x*o, y:Hh(i) + 0.05, z:P[i].z + N[i].z*o, ry:rnd()*6, s:0.12 + rnd()*0.16});
  }
  const trunkMat = lam(th.trunk || 0x3c2a22);
  // low-poly forest: tall slim spires mixed with round, chunky broadleaf trees
  if (th.trees === 'sakura'){
    spires(scene, trees.filter(o => o.r < 0.12), [th.conifer, 0x34543e], 0, hi, rnd, true);
    roundTrees(scene, trees.filter(o => o.r >= 0.12 && o.r < 0.18), th.leaf, hi, rnd, th.trunk, null);
    roundTrees(scene, trees.filter(o => o.r >= 0.18), th.blossom, hi, rnd, th.trunk, decals, 0x24101a);
  }
  if (th.trees === 'maple'){
    spires(scene, trees.filter(o => o.r < 0.2), [th.conifer, 0x34503c, th.conifer, 0x5a4434], 0, hi, rnd, true);
    roundTrees(scene, trees.filter(o => o.r >= 0.2), th.maple, hi, rnd, th.trunk, decals);
  }
  if (th.trees === 'pine') pineTrees(scene, trees, th, hi, rnd);
  if (th.trees === 'cactus'){ cacti(scene, trees, th, hi, rnd); mesas(scene, P, N, M, roadDist, farDist, hill, th, hi, rnd, riverDist); }
  // groves of spires further out on the hills
  if (th.trees && th.trees !== 'cactus'){
    const grove = [];
    for (let n = 0; n < (hi ? M*0.08 : M*0.04); n++){
      const i = Math.floor(rnd()*M), side = rnd() < 0.5 ? -1 : 1, off = side*(40 + rnd()*110), gx = P[i].x + N[i].x*off, gz = P[i].z + N[i].z*off, k = 5 + (rnd()*8 | 0);
      for (let j = 0; j < k; j++){ const x = gx + (rnd() - .5)*24, z = gz + (rnd() - .5)*24, d = roadDist(x, z);
        if (d < 26 || riverDist(x, z) < 15) continue;
        grove.push({x, y:hill(x, z, d), z, s:0.9 + rnd()*0.7}); }
    }
    const winter = th.trees === 'pine';
    spires(scene, grove, winter ? [th.pine, 0x2a4a50] : [th.conifer, 0x34503c, th.trees === 'maple' ? 0x5a4434 : 0x2f5040], winter ? 0.6 : 0, hi, rnd, false);
  }

  const bushParts = [[], []]; bushes.forEach((o, n) => { const l = bushParts[n % 3 === 0 ? 1 : 0];
    l.push({x:o.x, y:o.y + 0.55*o.s, z:o.z, s:o.s, ry:o.ry}); l.push({x:o.x + 1.1*o.s, y:o.y + 0.4*o.s, z:o.z + 0.4*o.s, s:o.s*0.72, ry:o.ry + 1}); l.push({x:o.x - 0.5*o.s, y:o.y + 0.35*o.s, z:o.z + 1.0*o.s, s:o.s*0.62, ry:o.ry + 2}); });
  const bg = new THREE.IcosahedronGeometry(key === 'summer' ? 0.7 : 1.0, 0); jitter(bg, 0.15);
  instanced(scene, bg, lam(th.bush), bushParts[0], hi);
  instanced(scene, bg, lam(th.bush2), bushParts[1], hi);
  const rg = new THREE.DodecahedronGeometry(1, 0); jitter(rg, 0.2);
  instanced(scene, rg, lam(th.rock), rocks.map(o => ({x:o.x, y:o.y + 0.1, z:o.z, sx:(0.8 + o.s)*(key === 'summer' ? 1.8 : 1), sy:0.5 + o.s*0.4, sz:(0.8 + o.s*0.9)*(key === 'summer' ? 1.6 : 1), ry:o.ry})), hi);
  const tuftParts = []; tufts.forEach(o => { for (let j = 0; j < 4; j++) tuftParts.push({x:o.x + (rnd() - .5)*0.8, y:o.y + 0.25*o.s, z:o.z + (rnd() - .5)*0.8, s:o.s*0.8, ry:rnd()*6, rx:(rnd() - .5)*0.5}); });
  instanced(scene, new THREE.ConeGeometry(0.12, 0.6, 3), lam(th.tuft), tuftParts);
  const dg = new THREE.CircleGeometry(0.5, 5); dg.rotateX(-Math.PI/2);
  const decalMesh = instanced(scene, dg, new THREE.MeshLambertMaterial({color:0xffffff}), decals);
  const dcols = th.weather === 'petals' ? th.blossom : th.weather === 'leaves' ? th.part : [th.decal];
  const tint = new THREE.Color();
  decals.forEach((_, i) => { tint.set(dcols[i % dcols.length]); decalMesh.setColorAt(i, tint); });
  }
  EXCL = null;
  buildCrossings(scene, track, th, hi, rnd, gorges, tunnels, hill0, roadDist, Hh, key);
  }
  EXCL = null;
  // ---------- pools: smoke, skid marks, weather ----------
  const smoke = {n:1800, i:0, list:Array.from({length:1800}, () => ({max:0})),
    mesh:new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.7, 0), lam(th.smoke, {emissive:0x35333f}), 1800)};
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < smoke.n; i++) smoke.mesh.setMatrixAt(i, zero);
  smoke.mesh.frustumCulled = false; scene.add(smoke.mesh);
  const skg = new THREE.PlaneGeometry(1, 1); skg.rotateX(-Math.PI/2);
  const skids = {n:7000, i:0, mesh:new THREE.InstancedMesh(skg, new THREE.MeshBasicMaterial({color:0x07060c, transparent:true, opacity:0.82, depthWrite:false}), 7000)};
  for (let i = 0; i < skids.n; i++) skids.mesh.setMatrixAt(i, zero);
  skids.mesh.frustumCulled = false; scene.add(skids.mesh);

  // particles: the map's own (petals, leaves, snow, dust, ash) unless the race weather brings rain or snow
  const W = wet ? 'rain' : weather === 'snow' ? 'snow' : (th.weather || 'none'), fc = new THREE.Color();
  const pc = W === 'none' ? 0 : W === 'rain' ? (hi ? 1600 : 800) : W === 'snow' ? (hi ? 1800 : 900) : W === 'dust' || W === 'ash' ? (hi ? 600 : 300) : (hi ? 900 : 450);
  const partPos = new Float32Array(pc*3);
  for (let i = 0; i < pc; i++){ partPos[i*3] = (rnd() - .5)*140; partPos[i*3 + 1] = W === 'dust' ? rnd()*6 : rnd()*40; partPos[i*3 + 2] = (rnd() - .5)*140; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
  let flakes = null, rainLines = null, embers = null;
  if (W === 'rain'){
    // each drop is a short slanted line, redrawn from its head position every frame
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pc*6), 3));
    rainLines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color:0xa8b8d8, transparent:true, opacity:0.45, depthWrite:false}));
    rainLines.frustumCulled = false; scene.add(rainLines);
  } else if (W === 'none'){
  } else if (W === 'petals' || W === 'leaves'){
    const fg = W === 'petals' ? new THREE.CircleGeometry(0.13, 5) : leafGeometry();
    if (W === 'petals') fg.scale(1, 0.6, 1);
    flakes = new THREE.InstancedMesh(fg, new THREE.MeshLambertMaterial({color:0xffffff, side:THREE.DoubleSide, emissive:0x2a1a1a}), pc);
    flakes.frustumCulled = false; scene.add(flakes);
    flakes.ph = Array.from({length:pc}, () => [rnd()*6, rnd()*6, 0.6 + rnd()*1.4]);
    for (let i = 0; i < pc; i++){ fc.set(th.part[i % th.part.length]); flakes.setColorAt(i, fc); }
    flakes.base = Array.from({length:pc}, (_, i) => new THREE.Color(th.part[i % th.part.length]));
  } else {
    pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pc*3).fill(1), 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({color:th.part[0], vertexColors:true, size:W === 'snow' ? 0.32 : 0.22, transparent:true, opacity:W === 'dust' || W === 'ash' ? 0.5 : 0.9}));
    pts.frustumCulled = false; scene.add(pts);
    if (W === 'ash'){
      // glowing embers drifting up from the lava
      const ep = new Float32Array(240*3); for (let i = 0; i < 240; i++){ ep[i*3] = (rnd() - .5)*120; ep[i*3 + 1] = rnd()*20; ep[i*3 + 2] = (rnd() - .5)*120; }
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
      embers = new THREE.Points(eg, new THREE.PointsMaterial({map:TEX.glow, color:0xff6a20, size:0.5, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
      embers.frustumCulled = false; scene.add(embers);
    }
  }

  const dummy = new THREE.Object3D();
  // particles inside your headlight beam light up (petals, leaves, snow, dust)
  let beam = null; const lit = new Uint8Array(pc), BRIGHT = 2.4;
  const inBeam = (x, y, z) => { if (!beam) return 0;
    const dx = x - beam.x, dz = z - beam.z, f = dx*beam.fx + dz*beam.fz; if (f < 0.5 || f > 22) return 0;
    const side = Math.abs(dx*beam.fz - dz*beam.fx); if (side > 0.9 + f*0.24 || y > beam.y + 0.4 + f*0.16 || y < beam.y - 0.5) return 0;
    return 1 - f/22; };
  return {
    key, theme:th, scene, track, weather, wet, snowy,
    setBeam(x, z, y, h, on){ beam = on ? {x, z, y, fx:Math.sin(h), fz:Math.cos(h)} : null; },
    puff(x, z, vx, vz, big, y0){
      const s = smoke.list[smoke.i]; smoke.i = (smoke.i + 1) % smoke.n; const R = Math.random;
      Object.assign(s, {x:x + (R() - .5)*.5, y:(y0 || 0) + 0.35 + R()*0.3, z:z + (R() - .5)*.5, vx:vx*0.12 + (R() - .5)*1.2, vy:0.12 + R()*0.35, vz:vz*0.12 + (R() - .5)*1.2,
        life:0, max:2.0 + R()*1.0, size:(big ? 1.9 : 1.35) + R()*0.7, r:R()*6, r2:R()*6, ax:0.7 + R()*0.8, ay:0.45 + R()*0.5, az:0.7 + R()*0.8, spin:(R() - .5)*1.5});
    },
    skid(state, w, x, z, y0){
      const l = state[w];
      if (l){ const dx = x - l.x, dz = z - l.z, len = Math.hypot(dx, dz);
        if (len < 0.35) return;
        if (len < 4){ dummy.position.set((x + l.x)/2, (y0 || 0) + 0.05 + (skids.i % 50)*2e-5, (z + l.z)/2); dummy.rotation.set(0, Math.atan2(dx, dz), 0); dummy.scale.set(0.5, 1, len + 0.08); dummy.updateMatrix();
          skids.mesh.setMatrixAt(skids.i, dummy.matrix); skids.i = (skids.i + 1) % skids.n; skids.mesh.instanceMatrix.needsUpdate = true; } }
      state[w] = {x, z};
    },
    update(dt, cx, cz, cy){
      cy = cy || 0;
      for (let i = 0; i < smoke.n; i++){
        const s = smoke.list[i]; if (!s.max) continue;
        s.life += dt; const t = s.life/s.max;
        if (t >= 1){ s.max = 0; dummy.scale.set(0, 0, 0); }
        else { s.x += s.vx*dt; s.y += s.vy*dt; s.z += s.vz*dt; const k = Math.exp(-2.5*dt); s.vx *= k; s.vz *= k; s.vy *= k; s.r += s.spin*dt;
          const sz = s.size*(t < 0.1 ? 0.4 + 6*t : 1 - Math.pow((t - 0.1)/0.9, 1.6));
          dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(s.r, s.r2, s.r*0.5); dummy.scale.set(sz*s.ax, sz*s.ay, sz*s.az); }
        dummy.updateMatrix(); smoke.mesh.setMatrixAt(i, dummy.matrix);
      }
      smoke.mesh.instanceMatrix.needsUpdate = true;
      const t = performance.now()/1000, gust = Math.sin(t*0.4)*1.5 + 1.2;
      for (let i = 0, j = 0; i < partPos.length; i += 3, j++){
        if (W === 'rain'){ partPos[i + 1] -= dt*26; partPos[i] += dt*3; }
        else if (W === 'snow'){ partPos[i + 1] -= dt*3; partPos[i] += Math.sin(t + j)*dt*0.6; }
        else if (W === 'ash'){ partPos[i + 1] -= dt*0.9; partPos[i] += dt*(1.5 + Math.sin(j)*0.8); }
        else if (W === 'dust'){ partPos[i] += dt*(4 + Math.sin(j)*2); partPos[i + 1] += Math.sin(t*2 + j)*dt*0.4; if (partPos[i + 1] < cy + 0.2) partPos[i + 1] = cy + 6; }
        else {
          const ph = flakes.ph[j], fall = W === 'leaves' ? 1.6 : 0.9;
          partPos[i] += (gust + Math.sin(t*ph[2] + ph[0])*0.8)*dt;
          partPos[i + 1] -= (fall + 0.5*Math.sin(t*ph[2]*1.7 + ph[1]))*dt;
        }
        if (partPos[i + 1] < cy - 2) partPos[i + 1] += 40; if (partPos[i + 1] > cy + 42) partPos[i + 1] -= 40;
        if (partPos[i] - cx > 70) partPos[i] -= 140; if (partPos[i] - cx < -70) partPos[i] += 140;
        if (partPos[i + 2] - cz > 70) partPos[i + 2] -= 140; if (partPos[i + 2] - cz < -70) partPos[i + 2] += 140;
        const b = inBeam(partPos[i], partPos[i + 1], partPos[i + 2]), q = b > 0 ? Math.min(255, 1 + b*60 | 0) : 0;
        if (q !== lit[j]){ lit[j] = q; const k = 1 + (BRIGHT - 1)*b;
          if (flakes){ fc.copy(flakes.base[j]).multiplyScalar(k); flakes.setColorAt(j, fc); flakes.instanceColor.needsUpdate = true; }
          else { const ca = pg.attributes.color; if (ca){ ca.array[i] = ca.array[i + 1] = ca.array[i + 2] = k; ca.needsUpdate = true; } } }
        if (flakes){
          const ph = flakes.ph[j];
          dummy.position.set(partPos[i], partPos[i + 1], partPos[i + 2]);
          dummy.rotation.set(t*ph[2] + ph[0], t*0.7 + ph[1], Math.sin(t*ph[2] + ph[1])*1.2);
          dummy.scale.setScalar(1); dummy.updateMatrix(); flakes.setMatrixAt(j, dummy.matrix);
        }
      }
      if (flakes) flakes.instanceMatrix.needsUpdate = true; else pg.attributes.position.needsUpdate = true;
      if (rainLines){ const a = rainLines.geometry.attributes.position.array;
        for (let i = 0, k = 0; i < partPos.length; i += 3, k += 6){ a[k] = partPos[i]; a[k + 1] = partPos[i + 1]; a[k + 2] = partPos[i + 2]; a[k + 3] = partPos[i] - 0.12; a[k + 4] = partPos[i + 1] + 1.1; a[k + 5] = partPos[i + 2]; }
        rainLines.geometry.attributes.position.needsUpdate = true; }
      if (embers){ const a = embers.geometry.attributes.position.array;
        for (let i = 0; i < a.length; i += 3){ a[i + 1] += dt*(1.2 + (i % 7)*0.2); a[i] += Math.sin(t*1.7 + i)*dt*0.5;
          if (a[i + 1] > cy + 20) a[i + 1] = cy; if (a[i] - cx > 60) a[i] -= 120; if (a[i] - cx < -60) a[i] += 120; if (a[i + 2] - cz > 60) a[i + 2] -= 120; if (a[i + 2] - cz < -60) a[i + 2] += 120; }
        embers.geometry.attributes.position.needsUpdate = true; }
      if (spinFx) spinFx(t);
      skyG.position.set(cx, cy, cz);
      sun.position.set(cx + sunOff.x, cy + sunOff.y, cz + sunOff.z); sun.target.position.set(cx, cy, cz);
    },
    dispose(){ if (asset) scene.remove(asset.scene); scene.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (!m.userData.keep) m.dispose(); }); }); }
  };
}

// ---------- scenery builders ----------
function leafGeometry(){
  const s = new THREE.Shape(); s.moveTo(0, -0.2); s.lineTo(0.12, -0.02); s.lineTo(0.2, 0.08); s.lineTo(0.08, 0.06); s.lineTo(0, 0.2); s.lineTo(-0.08, 0.06); s.lineTo(-0.2, 0.08); s.lineTo(-0.12, -0.02); s.closePath();
  return new THREE.ShapeGeometry(s);
}
// ---------- bridges and tunnels ----------
// cross-sections are [offset across the road (left +), height above the road] and are swept along the road
function sweep(P, N, H, from, to, step, section, out, colour){
  const idx = []; for (let i = from; i < to; i += step) idx.push(i); idx.push(to);
  const pt = (i, o, h) => [P[i].x + N[i].x*o, H(i) + h, P[i].z + N[i].z*o];
  for (let k = 0; k < idx.length - 1; k++){ const s0 = section(idx[k]), s1 = section(idx[k + 1]);
    for (let j = 0; j < s0.length - 1; j++){ const a = pt(idx[k], ...s0[j]), b = pt(idx[k], ...s0[j + 1]), c = pt(idx[k + 1], ...s1[j + 1]), d = pt(idx[k + 1], ...s1[j]);
      tri(out, a, b, c, colour); tri(out, a, c, d, colour); } }
}
function tri(out, a, b, c, colour){
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]], l = Math.hypot(...n) || 1;
  const col = colour(n.map(x => x/l)); out.pos.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) out.col.push(col.r, col.g, col.b);
}
// stitch two polylines into a band of triangles (for portal faces)
function stitch(out, A, B, colour){
  let i = 0, j = 0; const la = A.length - 1, lb = B.length - 1;
  while (i < la || j < lb){ if (j >= lb || (i < la && (i + 1)/la <= (j + 1)/lb)){ tri(out, A[i], A[i + 1], B[j], colour); i++; } else { tri(out, A[i], B[j + 1], B[j], colour); j++; } }
}
function buildCrossings(scene, track, th, hi, rnd, gorges, tunnels, ground, roadDist, Hh, key){
  const {P, N, T, M} = track, W = HALF + 2.3;
  const solid = out => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true, side:THREE.DoubleSide})); m.castShadow = hi; m.receiveShadow = hi; scene.add(m); return m; };
  const shade = (base, amt = 0.08) => { const c = new THREE.Color(base); return () => c.clone().multiplyScalar(1 - amt + Math.random()*amt*2); };
  const concrete = shade(0x9a9aa2), dark = shade(0x6c6c74), lights = [], posts = [];

  // ---- bridges: deck with shoulders and parapets, girders, piers down to the canyon floor; the river below ----
  const waterCol = th.style === 'volcano' ? 0xff5a1a : th.river || th.water || ({city:0x1a3a52, tokyo:0x1a3048, factory:0x2e3e30}[th.style]) || 0x2a5a7a;
  const water = th.style === 'volcano' ? new THREE.MeshBasicMaterial({color:waterCol})
    : new THREE.MeshStandardMaterial({color:waterCol, roughness:th.ice ? 0.3 : 0.08, metalness:th.ice ? 0.25 : 0.6, emissive:new THREE.Color(waterCol).multiplyScalar(0.1), side:THREE.DoubleSide});
  for (const g of gorges){
    const out = {pos:[], col:[]}, Wd = HALF + 2.8;
    let a = g.c, b = g.c; while (a > 0 && Math.hypot(P[a].x - P[g.c].x, P[a].z - P[g.c].z) < 26) a--; while (b < M - 1 && Math.hypot(P[b].x - P[g.c].x, P[b].z - P[g.c].z) < 26) b++;
    // deck: shoulders, sides and underside (the road surface itself is the road ribbon)
    sweep(P, N, Hh, a, b, 2, () => [[HALF, 0.01], [Wd, 0.01], [Wd, -1.4], [-Wd, -1.4], [-Wd, 0.01], [-HALF, 0.01]], out, concrete);
    // parapets just outside the guardrails
    for (const sd of [-1, 1]) sweep(P, N, Hh, a, b, 2, () => [[sd*(Wd - 0.35), 0], [sd*(Wd - 0.35), 0.75], [sd*Wd, 0.75], [sd*Wd, -1.4]], out, concrete);
    // girders under the deck
    for (const o of [-HALF*0.6, HALF*0.6]) sweep(P, N, Hh, a, b, 2, () => [[o - 0.5, -1.4], [o - 0.5, -2.6], [o + 0.5, -2.6], [o + 0.5, -1.4]], out, dark);
    solid(out);
    // piers on both canyon walls and two in the middle, on wide footings
    const piers = [];
    for (const f of [-0.75, -0.25, 0.25, 0.75]){ const i = Math.round(g.c + f*(b - a)/2), top = Hh(i) - 2.6, bot = g.floor - 1, ry = Math.atan2(T[i].x, T[i].z);
      piers.push({x:P[i].x, y:(top + bot)/2, z:P[i].z, sx:HALF*1.7, sy:top - bot, sz:1.6, ry}); }
    instanced(scene, new THREE.BoxGeometry(1, 1, 1), lam(0x85858c), piers, hi);
    // lamps on the parapets
    for (let i = a + 4; i < b; i += 12) for (const sd of [-1, 1]){ const o = sd*(Wd - 0.2); posts.push({x:P[i].x + N[i].x*o, y:Hh(i) + 2.3, z:P[i].z + N[i].z*o, sy:3}); lights.push(P[i].x + N[i].x*o*0.92, Hh(i) + 3.8, P[i].z + N[i].z*o*0.92); }
    // the river along the canyon floor, only where the canyon is actually cut into the ground
    const dx = g.x1 - g.x0, dz = g.z1 - g.z0, L = Math.hypot(dx, dz), ux = dx/L, uz = dz/L, wy = g.floor + 1.6;
    let run = [];
    const flush = () => { if (run.length > 2){ const pos = [], idx = [];
        run.forEach(([x, z], k) => { pos.push(x - uz*8, wy, z + ux*8, x + uz*8, wy, z - ux*8); if (k < run.length - 1){ const q = k*2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const nr = geo.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
        scene.add(new THREE.Mesh(geo, water)); } run = []; };
    for (let t = 0; t <= L; t += 6){ const x = g.x0 + ux*t, z = g.z0 + uz*t; if (ground(x, z, roadDist(x, z)) > wy + 1.5) run.push([x, z]); else flush(); }
    flush();
  }

  // ---- tunnels: arched concrete tube with ceiling lights, a faceted hill on top, concrete portals ----
  const arch = [[-W, 0], [-W, 4.4], [-W*0.78, 6.6], [-W*0.4, 7.8], [W*0.4, 7.8], [W*0.78, 6.6], [W, 4.4], [W, 0]];
  const grass = new THREE.Color(th.style ? th.ground : th.ice ? 0xdfe6f2 : th.ground2 || th.ground), rock = new THREE.Color(th.rock || 0x6a6a70);
  const hillCol = n => (n[1] > 0.55 ? grass : rock).clone().multiplyScalar(0.9 + Math.random()*0.2);
  for (const t of tunnels){
    const tube = {pos:[], col:[]}, hillOut = {pos:[], col:[]}, frame = {pos:[], col:[]};
    sweep(P, N, Hh, t.a, t.b, 2, () => arch, tube, dark);
    // raised concrete walkways between the road edge and the walls (covers the ground in the tunnel)
    for (const sd of [-1, 1]) sweep(P, N, Hh, t.a, t.b, 2, () => [[sd*HALF, 0.0], [sd*HALF, 0.18], [sd*W, 0.18]], tube, concrete);
    // the hill: a faceted ridge over the tube, its skirts reaching down into the ground on both sides
    const offs = [-58, -42, -28, -17, -8, 0, 8, 17, 28, 42, 58], prof = [-30, -1.5, 6, 10.5, 12.5, 13.5, 12.5, 10.5, 6, -1.5, -30];
    const jit = {}; const J = (i, k) => jit[i + ',' + k] ??= (k === 0 || k === offs.length - 1 ? 0 : (rnd() - .5)*3);
    const sec = i => offs.map((o, k) => [o, prof[k] + J(i, k) + (i === t.a || i === t.b ? -Math.max(0, prof[k] - 9)*0.15 : 0)]);
    sweep(P, N, Hh, t.a, t.b, 6, sec, hillOut, hillCol);
    solid(tube);
    // portals: a thick concrete frame round the arch, then the hill's face round that
    for (const [i, dir] of [[t.a, -1], [t.b, 1]]){
      const pt = (o, h, fwd) => [P[i].x + N[i].x*o + T[i].x*dir*fwd, Hh(i) + h, P[i].z + N[i].z*o + T[i].z*dir*fwd];
      const inner = arch.map(([o, h]) => pt(o, h, 0.8)), outer = arch.map(([o, h]) => pt(o*1.2, h === 0 ? 0 : h*1.18 + 0.6, 0.8));
      stitch(frame, inner, outer, concrete);
      // frame thickness: the arch's inside edge from the portal back to the tube
      stitch(frame, arch.map(([o, h]) => pt(o, h, 0)), inner, concrete);
      // the hill's end face, closed all the way down to its skirts (no open end to look into)
      const face = sec(i).map(([o, h]) => pt(o, h, 0.3));
      stitch(hillOut, [face[0], ...outer, face[face.length - 1]], face, hillCol);
    }
    solid(frame); solid(hillOut);
    // ceiling lights and wall reflectors
    for (let i = t.a + 3; i < t.b; i += 7){ for (const o of [-W*0.3, W*0.3]) lights.push(P[i].x + N[i].x*o, Hh(i) + 7.5, P[i].z + N[i].z*o); }
  }
  if (posts.length) instanced(scene, new THREE.CylinderGeometry(0.08, 0.1, 1, 6), lam(0x5a5a62), posts);
  if (lights.length){ const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
    scene.add(new THREE.Points(lg, new THREE.PointsMaterial({map:TEX.glow, color:0xffe6b0, size:2.6, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}))); }
}

// ---------- trees ----------
// Shared helpers: per-face shading baked into the geometry (darker underneath and low down, lighter on top
// facing the sky), and a slightly different colour for every tree so a forest never looks copy-pasted.
function shaded(geo, low = 0.55, high = 1.12, snow = null, base = null, snowCol = 0xeef3fb){
  const bc = base != null ? new THREE.Color(base) : null, sc = new THREE.Color(snowCol);
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); g.computeBoundingBox();
  const p = g.attributes.position, n = g.attributes.normal, y0 = g.boundingBox.min.y, yh = Math.max(1e-6, g.boundingBox.max.y - y0), col = [];
  for (let i = 0; i < p.count; i += 3){
    const y = ((p.getY(i) + p.getY(i + 1) + p.getY(i + 2))/3 - y0)/yh, ny = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2))/3;
    let k = low + (high - low)*(0.55*y + 0.45*(ny*0.5 + 0.5)); k *= 0.94 + Math.random()*0.12;
    if (snow && snow(y, ny)){ const w = 0.9 + Math.random()*0.1; for (let v = 0; v < 3; v++) col.push(sc.r*w, sc.g*w, sc.b*w); }
    else if (bc) for (let v = 0; v < 3; v++) col.push(bc.r*k, bc.g*k, bc.b*k);
    else for (let v = 0; v < 3; v++) col.push(k, k, k);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
function vary(im, list, pick, amt = 0.06){
  if (!im || !list.length) return im;
  const c = new THREE.Color(), hsl = {};
  list.forEach((o, i) => { c.set(o.c ?? pick(i)); c.getHSL(hsl); c.setHSL(hsl.h + (Math.random() - .5)*amt*0.5, Math.min(1, hsl.s*(0.85 + Math.random()*0.3)), Math.min(1, hsl.l*(0.86 + Math.random()*0.28))); im.setColorAt(i, c); });
  if (im.instanceColor) im.instanceColor.needsUpdate = true; return im;
}
const vmat = extra => lam(0xffffff, Object.assign({vertexColors:true}, extra || {}));
// a trunk that bends: two tapered segments
function trunkParts(o, s, h, lean, out){
  const b = h*0.55, ax = Math.sin(o.ry), az = Math.cos(o.ry);
  out.push({x:o.x + ax*Math.sin(lean)*b/2, y:o.y + b/2, z:o.z + az*Math.sin(lean)*b/2, sx:s, sy:b, sz:s, rx:lean, ry:o.ry, order:'YXZ', seg:0});
  const tx = o.x + ax*Math.sin(lean)*b, tz = o.z + az*Math.sin(lean)*b, l2 = -lean*0.8, h2 = h - b;
  out.push({x:tx + ax*Math.sin(l2)*h2/2, y:o.y + b + h2/2 - 0.05, z:tz + az*Math.sin(l2)*h2/2, sx:s*0.78, sy:h2, sz:s*0.78, rx:l2, ry:o.ry, order:'YXZ', seg:1});
  return {x:tx + ax*Math.sin(l2)*h2, y:o.y + h, z:tz + az*Math.sin(l2)*h2};
}
const trunkGeo = () => { const g = new THREE.CylinderGeometry(0.17, 0.26, 1, 7); jitter(g, 0.04); return shaded(g, 0.6, 1.05); };

// round broadleaf tree: slim bent trunk with two branches and a crown of a few big chunky faceted blobs,
// either stacked into a tall cluster or spread into a wide dome
function roundTrees(scene, list, pal, hi, rnd, trunkCol, decals, glow){
  if (!list.length) return;
  const trunks = [], branches = [], blobs = [];
  for (const o of list){
    const s = o.s*1.05, tall = rnd() < 0.5, top = trunkParts(o, s*0.95, (tall ? 2.0 : 2.6)*s, (rnd() - .5)*0.3, trunks), tone = rnd()*pal.length | 0;
    const c = () => pal[(tone + (rnd() < 0.3 ? 1 : 0)) % pal.length];
    for (let k = 0; k < 2; k++){ const a = o.ry + k*Math.PI + rnd()*0.8, tilt = 0.6 + rnd()*0.3, L = 1.4*s;
      branches.push({x:top.x + Math.sin(a)*Math.sin(tilt)*L/2, y:top.y - 0.4*s + Math.cos(tilt)*L/2, z:top.z + Math.cos(a)*Math.sin(tilt)*L/2, rx:tilt, ry:a, order:'YXZ', sx:s, sy:L/2, sz:s}); }
    if (tall){
      const n = 3 + (rnd()*2 | 0);
      for (let k = 0; k < n; k++){
        const f = k/(n - 1), r = (1 - f*0.6)*0.9*s, a = rnd()*6.3, bs = (1.35 - f*0.5)*s*(0.9 + rnd()*0.2);
        blobs.push({x:top.x + Math.cos(a)*r*0.6, y:top.y + (0.3 + f*3.0)*s, z:top.z + Math.sin(a)*r*0.6, s:bs, sy:bs*0.9, ry:rnd()*6, c:c()});
        if (k < n - 1 && rnd() < 0.8){ const b2 = bs*0.75; blobs.push({x:top.x + Math.cos(a + 3)*r, y:top.y + (0.1 + f*3.0)*s, z:top.z + Math.sin(a + 3)*r, s:b2, sy:b2*0.9, ry:rnd()*6, c:c()}); }
      }
    } else {
      blobs.push({x:top.x, y:top.y + 1.2*s, z:top.z, s:1.7*s, sy:1.35*s, ry:rnd()*6, c:pal[tone]});
      const n = 3 + (rnd()*3 | 0);
      for (let k = 0; k < n; k++){ const a = o.ry + k*Math.PI*2/n + rnd()*0.5, r = (1.3 + rnd()*0.5)*s, bs = (1.0 + rnd()*0.4)*s;
        blobs.push({x:top.x + Math.cos(a)*r, y:top.y + (0.3 + rnd()*0.7)*s, z:top.z + Math.sin(a)*r, s:bs, sy:bs*0.85, ry:rnd()*6, c:c()}); }
    }
    if (decals) for (let p = 0; p < 8; p++){ const r = rnd()*3*s, a = rnd()*6.3; decals.push({x:o.x + Math.cos(a)*r, y:o.y + 0.07, z:o.z + Math.sin(a)*r, ry:rnd()*6, s:0.3 + rnd()*0.4}); }
  }
  vary(instanced(scene, trunkGeo(), vmat(), trunks, hi), trunks, () => trunkCol, 0.04);
  vary(instanced(scene, shaded(new THREE.CylinderGeometry(0.07, 0.14, 2, 5)), vmat(), branches, hi), branches, () => trunkCol, 0.04);
  const bg = new THREE.IcosahedronGeometry(1, 1); jitter(bg, 0.22);
  const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) if (bp.getY(i) < 0) bp.setY(i, bp.getY(i)*0.8);
  vary(instanced(scene, shaded(bg, 0.6, 1.12), vmat(glow ? {emissive:glow} : null), blobs, hi), blobs, () => pal[0], 0.04);
}
// tall slim conifer: one long faceted cone, the classic low-poly forest spire; optional snow on its upper faces
function spireGeo(color, snow){
  const g = new THREE.ConeGeometry(1, 1, 6, 3, true); g.translate(0, 0.5, 0); jitter(g, 0.1);
  return shaded(g, 0.5, 1.12, snow ? (y => y > 0.3 && Math.random() < snow*(0.4 + y*0.6)) : null, color);
}
function spires(scene, list, cols, snow, hi, rnd, trunks){
  if (!list.length) return;
  // the colour is in the shape; each tree only gets a little lighter or darker
  cols.forEach((col, v) => { const l = list.filter((_, i) => i % cols.length === v); if (!l.length) return;
    vary(instanced(scene, spireGeo(col, snow), vmat(), l.map(o => { const s = o.s*(0.9 + rnd()*0.3), w = s*(1.05 + rnd()*0.4);
      return {x:o.x, y:o.y + (trunks ? 0.9 : 0.2)*s, z:o.z, sx:w, sy:s*(7 + rnd()*4.5), sz:w, ry:rnd()*6}; }), hi), l, () => 0xf2f2f2, 0.02); });
  if (trunks) vary(instanced(scene, trunkGeo(), vmat(), list.map(o => ({x:o.x, y:o.y + 0.6*o.s, z:o.z, sx:o.s*1.1, sy:1.2*o.s, sz:o.s*1.1})), hi), list, () => 0x4a3428, 0.03);
}
// a pine: five drooping tiers with ragged, spiky edges, merged into one shape; optional snow on the upper faces of each tier
function pineGeo(snow, seed, color){
  // each tier: dark needles, lighter toward the top of the tree; with snow, the upper part of every tier is white
  const pos = [], col = [], base = new THREE.Color(color), white = new THREE.Color(0xeef3fb), H = 8.3;
  const tiers = [[2.7, 2.6, 1.3], [2.25, 2.4, 2.8], [1.8, 2.2, 4.2], [1.3, 2.0, 5.5], [0.8, 1.7, 6.6]];
  tiers.forEach(([r, h, y], t) => {
    const g = new THREE.ConeGeometry(r*(0.9 + ((seed*7 + t*3) % 5)*0.05), h, 9, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++){ const v = (p.getY(i) + h/2)/h;            // 0 at the skirt, 1 at the tip
      if (v < 0.02){ const k = i % 2 ? 1.12 : 0.86; p.setXYZ(i, p.getX(i)*k, p.getY(i) - (i % 2 ? 0.35 : 0), p.getZ(i)*k); }   // drooping spiky skirt
      else if (v < 0.98){ const k = 1 + (Math.random() - .5)*0.12; p.setX(i, p.getX(i)*k); p.setZ(i, p.getZ(i)*k); } }
    g.rotateY(t*0.7 + seed); g.translate(0, y + h/2, 0);
    const ng = g.toNonIndexed(), np = ng.attributes.position;
    for (let i = 0; i < np.count; i += 3){
      const fy = (np.getY(i) + np.getY(i + 1) + np.getY(i + 2))/3, local = (fy - y)/h, k = (0.55 + 0.5*(fy/H))*(0.9 + Math.random()*0.2);
      const c = snow && local > 0.42 - Math.random()*0.15 && Math.random() < snow ? white.clone().multiplyScalar(0.9 + Math.random()*0.1) : base.clone().multiplyScalar(k);
      for (let v = 0; v < 3; v++){ pos.push(np.getX(i + v), np.getY(i + v), np.getZ(i + v)); col.push(c.r, c.g, c.b); }
    }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return geo;
}
function conifers(scene, list, color, snow, hi, rnd){
  if (!list.length) return;
  const variants = [0, 1, 2].map(v => list.filter((_, i) => i % 3 === v));
  // the colours are in the shape itself; each tree only gets a little lighter or darker
  variants.forEach((l, v) => vary(instanced(scene, pineGeo(snow, v + 1, color), vmat(), l.map(o => ({x:o.x, y:o.y, z:o.z, s:o.s*(0.9 + rnd()*0.25), sy:o.s*(0.9 + rnd()*0.35), ry:rnd()*6})), hi), l, () => 0xf0f0f0, 0.02));
  vary(instanced(scene, trunkGeo(), vmat(), list.map(o => ({x:o.x, y:o.y + 0.7*o.s, z:o.z, sx:o.s*1.3, sy:1.4*o.s, sz:o.s*1.3})), hi), list, () => 0x3a2e2a, 0.03);
}
// winter: snowy spires, dark tiered pines with snow on their branches, heavily frosted pines, snow drifts round the trunks
function pineTrees(scene, list, th, hi, rnd){
  const sp = list.filter(o => o.r < 0.2), rest = list.filter(o => o.r >= 0.2);
  spires(scene, sp, [th.pine, 0x2a4a50], 0.55, hi, rnd, true);
  const dark = rest.filter((_, i) => i % 3 !== 0), white = rest.filter((_, i) => i % 3 === 0);
  conifers(scene, dark, th.pine, 0.75, hi, rnd);
  conifers(scene, white, new THREE.Color(th.pine).lerp(new THREE.Color(th.pine2), 0.45).getHex(), 1, hi, rnd);
  const dg = new THREE.IcosahedronGeometry(1, 0); jitter(dg, 0.2);
  instanced(scene, shaded(dg, 0.8, 1.05), vmat({color:th.snowCap}), list.map(o => ({x:o.x, y:o.y, z:o.z, sx:2.4*o.s, sy:0.5*o.s, sz:2.4*o.s, ry:o.ry})));
}
// saguaro cacti with vertical ribs and arms, plus small barrel cacti with flowers
function cacti(scene, list, th, hi, rnd){
  const trunks = [], arms = [], ups = [], caps = [], barrels = [];
  for (const o of list){
    if (o.r < 0.16){ barrels.push({x:o.x, y:o.y + 0.35*o.s, z:o.z, s:o.s*0.6, sy:o.s*0.75}); continue; }
    const s = o.s, h = (3.8 + rnd()*2.6)*s;
    trunks.push({x:o.x, y:o.y + h/2, z:o.z, sx:s, sy:h, sz:s, ry:o.ry});
    caps.push({x:o.x, y:o.y + h, z:o.z, s, ry:o.ry});
    const n = 1 + Math.floor(rnd()*3);
    for (let k = 0; k < n; k++){
      const a = o.ry + k*2.4, ay = o.y + (1.4 + rnd()*1.6)*s, reach = 0.75*s, up = (1.0 + rnd()*1.4)*s;
      const dx = Math.sin(a), dz = Math.cos(a);
      arms.push({x:o.x + dx*reach/2, y:ay, z:o.z + dz*reach/2, sx:s, sy:reach, sz:s, rx:Math.PI/2, ry:a, order:'YXZ'});
      ups.push({x:o.x + dx*reach, y:ay + up/2, z:o.z + dz*reach, sx:s*0.85, sy:up, sz:s*0.85, ry:a});
      caps.push({x:o.x + dx*reach, y:ay + up, z:o.z + dz*reach, s:s*0.85, ry:a});
    }
  }
  // ribbed column: every other vertex around the rim pulled in
  const cyl = new THREE.CylinderGeometry(0.36, 0.4, 1, 16, 2), cp = cyl.attributes.position;
  for (let i = 0; i < cp.count; i++){ const a = Math.atan2(cp.getZ(i), cp.getX(i)), rib = Math.round(a/(Math.PI/8)) % 2 ? 0.84 : 1; cp.setX(i, cp.getX(i)*rib); cp.setZ(i, cp.getZ(i)*rib); }
  const cg = shaded(cyl, 0.65, 1.1), m = vmat(), pick = () => th.cactus;
  vary(instanced(scene, cg, m, trunks, hi), trunks, pick); vary(instanced(scene, cg, m, arms, hi), arms, pick); vary(instanced(scene, cg, m, ups, hi), ups, pick);
  const cap = new THREE.SphereGeometry(0.36, 16, 4, 0, Math.PI*2, 0, Math.PI/2); vary(instanced(scene, shaded(cap, 0.85, 1.1), m, caps, hi), caps, pick);
  const bar = new THREE.IcosahedronGeometry(0.6, 1); jitter(bar, 0.08); vary(instanced(scene, shaded(bar, 0.6, 1.1), vmat(), barrels, hi), barrels, () => 0x5f8a44);
  const fl = new THREE.IcosahedronGeometry(0.14, 0); instanced(scene, fl, lam(0xe84a8a), barrels.map(o => ({x:o.x, y:o.y + 0.45*o.sy, z:o.z, s:1})));
}
// red-rock mesas and buttes with coloured strata beside the road
function mesas(scene, P, N, M, roadDist, farDist, hill, th, hi, rnd, riverDist){
  const layers = th.strata.map(() => []);
  for (let i = 30; i < M; i += 28){
    for (const side of [-1, 1]){
      if (rnd() < 0.35) continue;
      const off = side*(HALF + 28 + rnd()*120), x = P[i].x + N[i].x*off, z = P[i].z + N[i].z*off;
      const r = 10 + rnd()*22; if (farDist(x, z) < r*1.1 + HALF + 12 || riverDist(x, z) < r*1.2 + 16) continue;
      const base = hill(x, z, roadDist(x, z)), H = 14 + rnd()*40, bands = 3 + Math.floor(rnd()*3);
      let y = base - 2, w = r;
      for (let b = 0; b < bands; b++){
        const bh = H/bands*(0.8 + rnd()*0.4);
        layers[(b + i) % layers.length].push({x:x + (rnd() - .5)*2, y:y + bh/2, z:z + (rnd() - .5)*2, sx:w, sy:bh, sz:w*(0.8 + rnd()*0.4), ry:rnd()*6});
        y += bh; w *= 0.88 + rnd()*0.08;
      }
    }
  }
  const g = new THREE.CylinderGeometry(1, 1.06, 1, 7); jitter(g, 0.06);
  layers.forEach((l, i) => instanced(scene, g, lam(th.strata[i]), l, hi));
}

function jitter(g, amt){
  const p = g.attributes.position, seen = new Map();
  for (let i = 0; i < p.count; i++){
    const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
    if (!seen.has(k)) seen.set(k, [(Math.random() - .5)*amt, (Math.random() - .5)*amt, (Math.random() - .5)*amt]);
    const d = seen.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  g.computeVertexNormals();
}
function ribbon(scene, P, N, from, to, o1, o2, y, mat, uv){
  const pos = [], uvs = [], idx = [];
  for (let i = from, k = 0; i < to; i++, k++){
    const p = P[i], n = N[i];
    const yy = y + (ROAD_H ? ROAD_H[i] : 0);
    pos.push(p.x + n.x*o1, yy, p.z + n.z*o1, p.x + n.x*o2, yy, p.z + n.z*o2);
    uvs.push(0, i/8, 2, i/8);
    if (i < to - 1){ const a = k*2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
  mat.side = THREE.DoubleSide;
  const m = new THREE.Mesh(g, mat); scene.add(m); return m;
}
export function instanced(scene, geo, mat, list, shadow){
  if (EXCL){ let w = 0; for (const o of list) if (!EXCL(o.x, o.z)) list[w++] = o; list.length = w; }
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  const d = new THREE.Object3D();
  list.forEach((o, i) => { d.position.set(o.x, o.y || 0, o.z); d.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ'); d.scale.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.count = list.length; im.frustumCulled = false;
  if (shadow){ im.castShadow = true; im.receiveShadow = true; }
  scene.add(im); return im;
}


// ---------- night environments: scenery by style ----------
// street lamps along the road: pole, arm, glowing head, and a pool of light on the road (stretched when wet)
function streetLamps(scene, c, opt){
  const {P, N, T, M, th, rnd, roadDist, wet} = c, every = opt.every || 30, off = opt.off || HALF + 2.9, H = opt.h || 7.5;
  const poles = [], arms = [], heads = [], pools = [];
  for (let i = 20, n = 0; i < M - 10; i += every, n++){
    const side = opt.both ? (n % 2 ? 1 : -1) : (opt.side || 1), x = P[i].x + N[i].x*side*off, z = P[i].z + N[i].z*side*off;
    if (roadDist(x, z) < HALF + 1.2 || (EXCL && EXCL(x, z))) continue;
    const broken = opt.broken && rnd() < opt.broken, ry = Math.atan2(T[i].x, T[i].z);
    poles.push({x, y:H/2, z, sy:H});
    const ax = P[i].x + N[i].x*side*(off - 1.6), az = P[i].z + N[i].z*side*(off - 1.6);
    arms.push({x:ax, y:H - 0.1, z:az, ry:ry + Math.PI/2});
    if (broken) continue;
    const hx = P[i].x + N[i].x*side*(off - 3), hz = P[i].z + N[i].z*side*(off - 3);
    heads.push(hx, H - 0.35, hz);
    pools.push({x:hx, y:0.06, z:hz, s:wet ? 1 : 1, sx:9, sz:wet ? 16 : 9, ry});
  }
  const metal = lam(opt.pole || 0x3a3a44);
  instanced(scene, new THREE.CylinderGeometry(0.11, 0.15, 1, 6), metal, poles);
  instanced(scene, new THREE.BoxGeometry(3.4, 0.14, 0.14), metal, arms);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(heads, 3));
  scene.add(new THREE.Points(hg, new THREE.PointsMaterial({map:TEX.glow, color:th.lamp, size:4.2, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})));
  const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI/2);
  instanced(scene, pg, new THREE.MeshBasicMaterial({map:TEX.glow, color:th.lamp, transparent:true, opacity:wet ? 0.5 : 0.32, depthWrite:false, blending:THREE.AdditiveBlending}), pools);
}
// buildings along both sides of the road: boxes with lit windows, facing the road
function buildings(c, every, hMin, hMax, offMin, offMax){
  const {P, N, T, M, rnd, roadDist} = c, out = [];
  for (let i = 10; i < M; i += every) for (const side of [-1, 1]){
    if (rnd() < 0.15) continue;
    const w = 10 + rnd()*14, d = 9 + rnd()*12, h = hMin + Math.pow(rnd(), 1.6)*(hMax - hMin), o = HALF + offMin + rnd()*(offMax - offMin) + d/2;
    const x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o;
    if (roadDist(x, z) < Math.hypot(w, d)/2 + HALF + 2.5) continue;
    out.push({x, y:h/2, z, sx:w, sy:h, sz:d, ry:Math.atan2(T[i].x, T[i].z), side, i, w, d, h});
  }
  return out;
}
const tinted = (im, list, cols) => { const col = new THREE.Color(); list.forEach((o, n) => { col.set(o.c ?? cols[n % cols.length]); im.setColorAt(n, col); }); if (im.instanceColor) im.instanceColor.needsUpdate = true; return im; };
const facing = (o, c) => ({fx:-c.N[o.i].x*o.side, fz:-c.N[o.i].z*o.side});      // unit vector from a roadside object toward the road

function buildStyle(scene, c){
  const {P, N, T, K, M, th, hi, rnd, roadDist, hill, key} = c, st = th.style;
  const box = new THREE.BoxGeometry(1, 1, 1);
  const wallMat = col => new THREE.MeshLambertMaterial({color:col, emissive:0xffffff, emissiveMap:TEX.windows, flatShading:true});

  if (st === 'city' || st === 'tokyo'){
    const city = st === 'city', B = buildings(c, city ? 18 : 13, city ? 16 : 7, city ? 75 : 22, city ? 7 : 4.5, city ? 26 : 12);
    // a few facade colours
    const groups = [[], [], [], []]; B.forEach((o, n) => groups[n % 4].push(o));
    groups.forEach((g, n) => instanced(scene, box, wallMat(th.bld[n]), g, hi));
    // neon on top of the towers (city) / glowing shop front strips (tokyo)
    const strips = [], bill = TEX.signs.map(() => []), vs = [], vend = [], lantern = [];
    B.forEach(o => { const f = facing(o, c), fx = o.x + f.fx*(o.d/2 + 0.05), fz = o.z + f.fz*(o.d/2 + 0.05), ry = Math.atan2(f.fx, f.fz);
      if (city){
        if (rnd() < 0.6) strips.push({x:fx, y:o.h - 0.4, z:fz, sx:o.w*0.92, sy:0.45, sz:0.25, ry, c:th.neon[rnd()*th.neon.length | 0]});
        if (rnd() < 0.55) bill[rnd()*bill.length | 0].push({x:fx + f.fx*0.1, y:Math.min(o.h - 4, 8 + rnd()*14), z:fz + f.fz*0.1, sx:7, sy:3.5, s:1, ry});
      } else {
        strips.push({x:fx, y:3.2, z:fz, sx:o.w*0.9, sy:0.35, sz:0.3, ry, c:th.neon[rnd()*th.neon.length | 0]});
        const n = 1 + (rnd()*2 | 0);
        for (let k = 0; k < n; k++){ const along = (k ? 1 : -1)*o.w*0.3, ax = Math.cos(ry)*along, az = -Math.sin(ry)*along;
          vs.push({x:fx + ax + f.fx*0.9, y:4.5 + rnd()*3, z:fz + az + f.fz*0.9, sx:0.45, sy:4 + rnd()*3, sz:1.5, ry, c:th.neon[rnd()*th.neon.length | 0]}); }
        if (rnd() < 0.35) bill[rnd()*bill.length | 0].push({x:fx + f.fx*0.1, y:Math.min(o.h - 2, 6 + rnd()*5), z:fz + f.fz*0.1, sx:5, sy:2.5, s:1, ry});
        if (rnd() < 0.3) vend.push({x:fx + f.fx*1.2, y:0.9, z:fz + f.fz*1.2, sx:0.95, sy:1.8, sz:0.75, ry, c:[0xe8f4ff, 0xff4a4a, 0x4aa0ff][rnd()*3 | 0]});
        if (rnd() < 0.5) for (let k = 0; k < 3; k++) lantern.push(fx + f.fx*0.8 + Math.cos(ry)*(k - 1)*1.3, 2.8, fz + f.fz*0.8 - Math.sin(ry)*(k - 1)*1.3);
      } });
    tinted(instanced(scene, box, new THREE.MeshBasicMaterial({color:0xffffff}), strips), strips);
    bill.forEach((l, n) => { if (l.length) instanced(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map:TEX.signs[n], side:THREE.DoubleSide}), l); });
    if (vs.length) tinted(instanced(scene, box, new THREE.MeshBasicMaterial({map:TEX.vsign, color:0xffffff}), vs), vs);
    if (vend.length) tinted(instanced(scene, box, new THREE.MeshBasicMaterial({color:0xffffff}), vend), vend);
    if (lantern.length){ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lantern, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({map:TEX.glow, color:0xff3a2a, size:1.6, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}))); }
    // tokyo: power poles with sagging wires along one side
    if (!city){ const poles = [], wires = [];
      let last = null;
      for (let i = 12; i < M; i += 22){ const o = HALF + 3.4, x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
        if (roadDist(x, z) < HALF + 2){ last = null; continue; }
        poles.push({x, y:4.5, z, sy:9}); if (last){ const dx = x - last.x, dz = z - last.z; wires.push({x:(x + last.x)/2, y:8.4, z:(z + last.z)/2, sz:Math.hypot(dx, dz), ry:Math.atan2(dx, dz)}); }
        last = {x, z}; }
      instanced(scene, new THREE.CylinderGeometry(0.13, 0.17, 1, 6), lam(0x5a5048), poles);
      instanced(scene, new THREE.BoxGeometry(0.03, 0.03, 1), new THREE.MeshBasicMaterial({color:0x111114}), wires);
    }
    streetLamps(scene, c, {every:city ? 26 : 34, both:true, h:city ? 8 : 6.5});
  }

  if (st === 'factory'){
    const B = buildings(c, 30, 7, 14, 6, 30);
    instanced(scene, box, new THREE.MeshLambertMaterial({color:0xffffff, map:TEX.corr, flatShading:true}), B, hi);
    // roofs slightly darker, chimneys with red warning lights, stacked shipping containers
    const roofs = B.map(o => ({x:o.x, y:o.h + 0.15, z:o.z, sx:o.w + 0.6, sy:0.3, sz:o.d + 0.6, ry:o.ry}));
    instanced(scene, box, lam(0x2e2a2a), roofs);
    const chim = [], redL = [], cont = [], fence = [];
    B.forEach(o => { if (rnd() < 0.35){ const h = 18 + rnd()*18; chim.push({x:o.x, y:o.h + h/2, z:o.z, sx:1.6, sy:h, sz:1.6}); redL.push(o.x, o.h + h + 0.6, o.z); } });
    for (let i = 15; i < M; i += 24) for (const side of [-1, 1]){ if (rnd() < 0.5) continue;
      const o = HALF + 6 + rnd()*10, x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o; if (roadDist(x, z) < HALF + 5) continue;
      const ry = Math.atan2(T[i].x, T[i].z) + (rnd() < 0.5 ? 0 : Math.PI/2), stack = 1 + (rnd()*3 | 0);
      for (let k = 0; k < stack; k++) cont.push({x:x + (rnd() - .5)*0.4, y:1.3 + k*2.62, z:z + (rnd() - .5)*0.4, sx:2.44, sy:2.6, sz:6.1, ry:ry + (rnd() - .5)*0.15, c:[0x8a3a2a, 0x2a4a7a, 0x3a6a3a, 0x8a6a2a, 0x5a5a5e][rnd()*5 | 0]}); }
    for (let i = 0; i < M; i += 4) for (const side of [-1, 1]){ const o = HALF + 4.6, x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o;
      if ((i/40 | 0) % 3 === 0 && roadDist(x, z) > HALF + 3.5) fence.push({x, y:1.1, z, sx:0.06, sy:2.2, sz:4.1, ry:Math.atan2(T[i].x, T[i].z)}); }
    instanced(scene, new THREE.CylinderGeometry(0.75, 0.95, 1, 8), lam(0x6a3a2a), chim, hi);
    tinted(instanced(scene, box, new THREE.MeshLambertMaterial({color:0xffffff, map:TEX.corr, flatShading:true}), cont, hi), cont);
    instanced(scene, box, new THREE.MeshBasicMaterial({color:0x3a3a40, transparent:true, opacity:0.55}), fence);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(redL, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({map:TEX.glow, color:0xff2a1a, size:3, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})));
    streetLamps(scene, c, {every:38, both:true, broken:0.35, h:7});
  }

  if (st === 'coast'){
    // palms on land, big rocks on the slopes, a lighthouse on a headland
    const trunks = [], leaves = [], rocks = [];
    for (let n = 0; n < M*0.5; n++){ const i = rnd()*M | 0, side = rnd() < 0.5 ? -1 : 1, o = HALF + 5 + rnd()*30, x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o, d = roadDist(x, z);
      if (d < HALF + 4) continue; const y = hill(x, z, d); if (y < 0.2) continue;
      if (rnd() < 0.6){ const h = 5 + rnd()*3, lean = (rnd() - .5)*0.3; trunks.push({x, y:y + h/2, z, sx:1, sy:h, sz:1, rz:lean});
        const tx = x - Math.sin(lean)*h*0.5, ty = y + h*0.98;
        for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + rnd()*0.4; leaves.push({x:tx + Math.sin(a)*1.3, y:ty - 0.35, z:z + Math.cos(a)*1.3, sx:0.6, sy:0.06, sz:2.9, ry:a, rx:0.45, order:'YXZ'}); } }
      else rocks.push({x, y:y + 0.3, z, sx:1.5 + rnd()*3, sy:1 + rnd()*2, sz:1.5 + rnd()*3, ry:rnd()*6}); }
    instanced(scene, new THREE.CylinderGeometry(0.16, 0.24, 1, 6), lam(th.trunk), trunks, hi);
    instanced(scene, new THREE.BoxGeometry(1, 1, 1), lam(th.palm), leaves, hi);
    const rg = new THREE.DodecahedronGeometry(1, 0); jitter(rg, 0.25);
    instanced(scene, rg, lam(th.rock), rocks, hi);
    const i = M*0.55 | 0, lx = P[i].x + N[i].x*120, lz = P[i].z + N[i].z*120;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3, 22, 10), lam(0xeeeeee)); tower.position.set(lx, 11, lz); scene.add(tower);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 3, 10), lam(0xcc2a2a)); top.position.set(lx, 23.5, lz); scene.add(top);
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:0xfff2c0, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})); beacon.position.set(lx, 26, lz); beacon.scale.setScalar(26); scene.add(beacon);
    c.spin = t => { beacon.material.opacity = 0.4 + 0.6*Math.max(0, Math.sin(t*2)); };
    streetLamps(scene, c, {every:32, side:1, h:7.5});
  }

  if (st === 'volcano'){
    // basalt spikes, lava pools in the low ground, a volcano with a glowing crater
    const spikes = [], pools = [], glow = [];
    for (let n = 0; n < M*0.9; n++){ const i = rnd()*M | 0, side = rnd() < 0.5 ? -1 : 1, o = HALF + 5 + Math.pow(rnd(), 1.4)*110, x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o, d = roadDist(x, z);
      if (d < HALF + 4) continue; const y = hill(x, z, d);
      if (rnd() < 0.7) spikes.push({x, y:y + 1.2, z, sx:1 + rnd()*1.5, sy:2 + rnd()*5, sz:1 + rnd()*1.5, ry:rnd()*6});
      else if (y < 3 && d > HALF + 9){ const s = 2 + rnd()*6; pools.push({x, y:y + 0.08, z, sx:s, sy:1, sz:s*(0.6 + rnd()*0.6), ry:rnd()*6}); glow.push(x, y + 1.2, z); } }
    const sg = new THREE.ConeGeometry(0.8, 1, 5); jitter(sg, 0.12);
    instanced(scene, sg, lam(th.rock), spikes, hi);
    const pg = new THREE.CircleGeometry(1, 7); pg.rotateX(-Math.PI/2);
    instanced(scene, pg, new THREE.MeshBasicMaterial({color:th.lava}), pools);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(glow, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({map:TEX.glow, color:0xff5a1a, size:9, transparent:true, opacity:0.55, depthWrite:false, blending:THREE.AdditiveBlending})));
    const i = M*0.7 | 0, vx = P[i].x + N[i].x*-520, vz = P[i].z + N[i].z*-520;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(40, 260, 210, 9), new THREE.MeshBasicMaterial({color:0x1a0c0c, fog:false})); cone.position.set(vx, 100, vz); scene.add(cone);
    const crater = new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:0xff4a10, fog:false, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})); crater.position.set(vx, 215, vz); crater.scale.set(220, 120, 1); scene.add(crater);
    c.spin = t => { crater.material.opacity = 0.75 + 0.25*Math.sin(t*1.3); };
  }

  if (st === 'parking'){
    // a concrete ceiling over the road, pillars, walls, rows of parked cars and strip lights
    const W = HALF + 17, ceilMat = lam(0x2c2c32);
    const roof = ribbon(scene, P, N, 0, M, -W, W, 6.2, ceilMat); roof.material.side = THREE.DoubleSide;
    const pillars = [], tubes = [], cars = [], cabins = [], lines = [], walls = [], tubeHeads = [], pools = [];
    for (let i = 0; i < M; i += 12) for (const side of [-1, 1]){
      for (const o of [HALF + 3, HALF + 12]){ const x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o;
        if (roadDist(x, z) > HALF + 2) pillars.push({x, y:3.1, z, sx:0.9, sy:6.2, sz:0.9, ry:Math.atan2(T[i].x, T[i].z)}); }
      const wx = P[i].x + N[i].x*side*W, wz = P[i].z + N[i].z*side*W;
      if (roadDist(wx, wz) > W - 2) walls.push({x:wx, y:3.1, z:wz, sx:0.6, sy:6.2, sz:12.4, ry:Math.atan2(T[i].x, T[i].z)});
    }
    for (let i = 4; i < M; i += 3) for (const side of [-1, 1]){
      const o = HALF + 7.5, x = P[i].x + N[i].x*side*o, z = P[i].z + N[i].z*side*o, ry = Math.atan2(T[i].x, T[i].z);
      if (roadDist(x, z) < HALF + 5) continue;
      lines.push({x:P[i].x + N[i].x*side*(HALF + 5), y:0.05, z:P[i].z + N[i].z*side*(HALF + 5), sx:0.12, sy:0.02, sz:2.4, ry:ry + Math.PI/2});
      if (rnd() < 0.55){ const col = [0x8a2a2a, 0x2a3a6a, 0xd8d8dc, 0x1a1a1e, 0x5a5a60, 0x2a5a3a][rnd()*6 | 0];
        cars.push({x, y:0.55, z, sx:4.2, sy:0.8, sz:1.8, ry:ry + Math.PI/2, c:col}); cabins.push({x, y:1.2, z, sx:2.3, sy:0.6, sz:1.6, ry:ry + Math.PI/2, c:col}); }
    }
    for (let i = 6; i < M; i += 9){ tubes.push({x:P[i].x, y:6.1, z:P[i].z, sx:0.25, sy:0.12, sz:2.6, ry:Math.atan2(T[i].x, T[i].z)}); tubeHeads.push(P[i].x, 5.9, P[i].z);
      if (i % 18 === 6) pools.push({x:P[i].x, y:0.06, z:P[i].z, sx:12, sz:12}); }
    instanced(scene, box, new THREE.MeshLambertMaterial({color:0x8a8a92, map:TEX.hazard, flatShading:true}), pillars, hi);
    instanced(scene, box, lam(0x3a3a42), walls);
    tinted(instanced(scene, box, lam(0xffffff), cars, hi), cars);
    tinted(instanced(scene, box, lam(0xffffff), cabins, hi), cabins.map(o => ({c:new THREE.Color(o.c).multiplyScalar(0.55).getHex()})));
    instanced(scene, box, new THREE.MeshBasicMaterial({color:0xe8e8e8}), lines);
    instanced(scene, box, new THREE.MeshBasicMaterial({color:0xf0f6ff}), tubes);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tubeHeads, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({map:TEX.glow, color:th.lamp, size:3.4, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})));
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI/2);
    instanced(scene, pg, new THREE.MeshBasicMaterial({map:TEX.glow, color:th.lamp, transparent:true, opacity:0.22, depthWrite:false, blending:THREE.AdditiveBlending}), pools);
  }
}

// ---------- mountains ----------
// how high snow starts (fraction of a mountain's height); no snow where it is warm
const SNOW = {winter:0.45, spring:0.72, autumn:0.82, coast:0, volcano:0, summer:0};
const ROCK = {summer:[0x6a3424, 0x9a5038, 0xc0704a], volcano:[0x140c0c, 0x2a1616, 0x3a1e1a]};
// one low-poly mountain (unit size, base at y = 0): an uneven cone with ridges; dark foot, lighter rock higher up, snow on top
function peakGeometry(th, key, rnd, fogC){
  const summer = key === 'summer', g = summer ? new THREE.CylinderGeometry(0.42, 0.5, 1, 9, 3) : new THREE.ConeGeometry(0.5, 1, 9, 5);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); const t = v.y, a = Math.atan2(v.z, v.x);
    if (t > 0.01 && t < 0.99){ const k = 1 + Math.sin(a*3 + t*7)*0.16 + Math.sin(a*7 + 1.3)*0.08 + (rnd() - 0.5)*0.12; v.x *= k; v.z *= k; v.y += (rnd() - 0.5)*0.05; }
    if (summer && t > 0.6) v.y = Math.round(v.y*3)/3;                    // stepped mesa terraces
    p.setXYZ(i, v.x, v.y, v.z); }
  const geo = g.toNonIndexed(); geo.computeVertexNormals();
  const rock = ROCK[key] || [th.far, th.far, th.farCap], snow = SNOW[key] ?? (th.style ? 0 : 0.7);
  const foot = new THREE.Color(rock[0]).multiplyScalar(0.6), mid = new THREE.Color(rock[1]), top = new THREE.Color(rock[2]).lerp(new THREE.Color(0xffffff), 0.15), cap = new THREE.Color(0xe8eef8);
  const col = [], c = new THREE.Color(), pp = geo.attributes.position;
  for (let i = 0; i < pp.count; i += 3){
    const y = (pp.getY(i) + pp.getY(i + 1) + pp.getY(i + 2))/3;          // one colour per face (flat, faceted)
    if (snow && y > snow + (rnd() - 0.5)*0.08) c.copy(cap); else if (y < 0.45) c.copy(foot).lerp(mid, y/0.45); else c.copy(mid).lerp(top, (y - 0.45)/0.55);
    c.lerp(fogC, 0.3).multiplyScalar(0.92 + rnd()*0.16);               // haze, and a little variation between faces
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}
// ---------- faceted low-poly landscape: mountains and clouds ----------
// Lighting is baked into the colours, like a low-poly painting: faces turned toward the key light are warm,
// faces turned away are cool blue. The key light comes from the right of the usual driving direction (+z).
const KEY = (() => { const v = [0.75, 0.55, -0.1], l = Math.hypot(...v); return v.map(x => x/l); })();
const hex = h => [(h >> 16 & 255)/255, (h >> 8 & 255)/255, (h & 255)/255];
const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
// per map: lit and shadowed rock, lit and shadowed snow, the forested foot, foothills (lit, shade), snow line, night dimming
const LAND = {
  spring: {lit:0xe8c4c0, shade:0x4c5a90, snowLit:0xfff2f4, snowShade:0x9aa6d4, foot:0x2e4a52, hill:[0x6a9a5a, 0x2c4660], snow:0.7, k:0.82},
  autumn: {lit:0xe2bc90, shade:0x41687e, snowLit:0xfff0dc, snowShade:0x9cb6cc, foot:0x2c4a50, hill:[0x8aa04a, 0x2c4a52], snow:0.68, k:0.82},
  winter: {lit:0xcad6ee, shade:0x2e4c7c, snowLit:0xf6f9ff, snowShade:0x86a2cc, foot:0x24385a, hill:[0xdce6f6, 0x5a76a8], snow:0.42, k:0.8},
  summer: {lit:0xd0915a, shade:0x5c2e26, snowLit:0xf8e8cc, snowShade:0xa08a96, foot:0x6a3426, hill:[0xc07a48, 0x5a2e28], snow:0.86, k:0.86},
  coast:  {lit:0xb8b08a, shade:0x2c4a5c, snowLit:0xf0f0f0, snowShade:0x9ab0c8, foot:0x2a4a40, hill:[0x6a8a5a, 0x2a4a50], snow:0, k:0.7},
  volcano:{lit:0x5a3c34, shade:0x160e12, snowLit:0x8a6a5a, snowShade:0x2a1a1a, foot:0x1a1010, hill:[0x3a2622, 0x120a0c], snow:0, k:0.85},
};
function faceColor(n, t, L, rnd, hz, haze, hill){
  const k = sstep(-0.3, 0.8, n[0]*KEY[0] + n[1]*KEY[1] + n[2]*KEY[2]);
  let c;
  if (hill) c = mix(hex(hill[1]), hex(hill[0]), k);
  else if (L.snow && t > L.snow + (rnd() - .5)*0.14 + Math.max(0, 0.45 - n[1])*0.3) c = mix(hex(L.snowShade), hex(L.snowLit), k);
  else { c = mix(hex(L.shade), hex(L.lit), k); if (t < 0.3) c = mix(c, hex(L.foot).map(v => v*(0.75 + 0.5*k)), (0.3 - t)/0.3*0.75); }
  const v = (0.93 + rnd()*0.14)*L.k;
  return mix(c.map(x => x*v), hz, haze);
}
// one triangle, wound so it faces away from the point (ox, oy, oz) inside the solid, coloured by its slope
function facet(out, a, b, c, o, colour){
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = [u[1]*v[2] - u[2]*v[1], u[2]*v[0] - u[0]*v[2], u[0]*v[1] - u[1]*v[0]];
  const m = [(a[0] + b[0] + c[0])/3, (a[1] + b[1] + c[1])/3, (a[2] + b[2] + c[2])/3];
  if (n[0]*(m[0] - o[0]) + n[1]*(m[1] - o[1]) + n[2]*(m[2] - o[2]) < 0){ [b, c] = [c, b]; n = n.map(x => -x); }
  const l = Math.hypot(...n) || 1, col = colour(n.map(x => x/l), m);
  const lin = col.map(v => v <= 0.04045 ? v/12.92 : Math.pow((v + 0.055)/1.055, 2.4));
  out.pos.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) out.col.push(...lin);
}
// one faceted peak: rings of vertices round an off-centre summit, alternating ridges and gullies, big flat facets
function facetPeak(out, cx, by, cz, R, H, Href, rnd, L, hz, haze, hill){
  const n = 10 + (rnd()*4 | 0), rings = [0, 0.16, 0.33, 0.5, 0.66, 0.8, 0.91], sx = cx + (rnd() - .5)*R*0.3, sz = cz + (rnd() - .5)*R*0.3, a0 = rnd()*6.3;
  // three or four main ridges run down from the summit; the faces between them are broad and flat
  const ridges = Array.from({length:3 + (rnd()*2 | 0)}, () => rnd()*Math.PI*2);
  const V = rings.map((t, j) => Array.from({length:n}, (_, i) => {
    const a = a0 + (i + (j ? (rnd() - .5)*0.5 : 0))/n*Math.PI*2;
    const rg = Math.max(...ridges.map(q => Math.pow(Math.max(0, Math.cos(a - q)), 6)));
    const r = R*(1 - Math.pow(t, 1.15))*(0.8 + 0.35*rg)*(0.9 + rnd()*0.2);
    return [cx + (sx - cx)*t + Math.cos(a)*r, by + H*t*(j ? (0.9 + 0.1*rg)*(0.95 + rnd()*0.1) : 1), cz + (sz - cz)*t + Math.sin(a)*r];
  }));
  const o = [cx, by - H*0.6, cz], col = (nn, m) => faceColor(nn, (m[1] - by)/Href, L, rnd, hz, haze, hill), J = rings.length - 1;
  for (let j = 0; j < J; j++) for (let i = 0; i < n; i++){
    const a = V[j][i], b = V[j][(i + 1) % n], c = V[j + 1][(i + 1) % n], d = V[j + 1][i];
    if (rnd() < 0.5){ facet(out, a, b, c, o, col); facet(out, a, c, d, o, col); } else { facet(out, a, b, d, o, col); facet(out, b, c, d, o, col); }
  }
  const top = [sx, by + H, sz];
  for (let i = 0; i < n; i++) facet(out, V[J][i], V[J][(i + 1) % n], top, o, col);
}
// a mountain: the main peak plus one or two lower shoulders
function mountain(out, cx, by, cz, R, H, rnd, L, hz, haze, hill){
  facetPeak(out, cx, by, cz, R, H, H, rnd, L, hz, haze, hill);
  const s = 1 + (rnd()*2 | 0);
  for (let k = 0; k < s; k++){ const a = rnd()*6.3, d = R*(0.45 + rnd()*0.3), f = 0.5 + rnd()*0.25;
    facetPeak(out, cx + Math.cos(a)*d, by, cz + Math.sin(a)*d, R*(0.55 + rnd()*0.2), H*f, H, rnd, L, hz, haze, hill); }
}
// distant ranges all round the horizon: three rings of mountains, the far ones taller and hazier, low foothills in front.
// They live in the sky group, which follows the camera.
function rangesData(key, rnd, fog){
  const L = LAND[key] || LAND.coast, out = {pos:[], col:[]};
  const layers = [{Rr:880, n:18, R:[230, 320], H:[150, 260], haze:0.5}, {Rr:805, n:24, R:[130, 190], H:[70, 140], haze:0.34},
                  {Rr:740, n:30, R:[80, 130], H:[22, 55], haze:0.22, hill:true}];
  layers.forEach(Y => { for (let i = 0; i < Y.n; i++){
    const a = (i + rnd()*0.6)/Y.n*Math.PI*2, R = Y.R[0] + rnd()*(Y.R[1] - Y.R[0]), H = Y.H[0] + Math.pow(rnd(), 1.5)*(Y.H[1] - Y.H[0]);
    mountain(out, Math.cos(a)*Y.Rr, -45, Math.sin(a)*Y.Rr, R, H + 45, rnd, L, fog, Y.haze, Y.hill ? L.hill : null);
  } });
  return out;
}
// low-poly clouds: a few chunky faceted puffs, warm on top, blue-grey underneath
const ICO_V = (() => { const t = (1 + Math.sqrt(5))/2, v = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]; return v.map(p => { const l = Math.hypot(...p); return p.map(x => x/l); }); })();
const ICO_F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
function cloudsData(key, rnd, fog){
  const L = LAND[key] || LAND.coast, out = {pos:[], col:[]};
  const lit = mix(hex(L.snowLit), [1, 1, 1], 0.3), shade = mix(hex(L.snowShade), fog, 0.25);
  for (let c = 0; c < 11; c++){
    const a = rnd()*Math.PI*2, r = 560 + rnd()*200, y = 170 + rnd()*130, tx = -Math.sin(a), tz = Math.cos(a), w = 28 + rnd()*22, n = 3 + (rnd()*4 | 0);
    for (let b = 0; b < n; b++){
      const f = (b - (n - 1)/2)/n, sx = w*(1 - Math.abs(f)*0.9)*(0.8 + rnd()*0.4), cx = Math.cos(a)*r + tx*f*w*2.6, cz = Math.sin(a)*r + tz*f*w*2.6, cy = y + (rnd() - .3)*w*0.3;
      const V = ICO_V.map(p => [cx + (p[0] + (rnd() - .5)*0.3)*sx*1.25, cy + Math.max(p[1]*0.8, -0.2)*sx, cz + (p[2] + (rnd() - .5)*0.3)*sx*1.25]);
      for (const [i, j, k] of ICO_F) facet(out, V[i], V[j], V[k], [cx, cy, cz], nn => {
        const kk = sstep(-0.2, 0.9, nn[0]*KEY[0] + nn[1]*KEY[1] + nn[2]*KEY[2])*(nn[1] < -0.3 ? 0.3 : 1), v = (0.94 + rnd()*0.1)*L.k;
        return mix(mix(shade, lit, kk).map(x => x*v), fog, 0.3); });
    }
  }
  return out;
}
const srgb = c => [c.r, c.g, c.b].map(v => v <= 0.0031308 ? v*12.92 : 1.055*Math.pow(v, 1/2.4) - 0.055);
function meshFrom(out, mat){
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
function mountainRanges(th, key, rnd, fogC){ const m = meshFrom(rangesData(key, rnd, srgb(fogC)), new THREE.MeshBasicMaterial({vertexColors:true, fog:false})); m.renderOrder = -1; return m; }
function cloudLayer(key, rnd, fogC){ return meshFrom(cloudsData(key, rnd, srgb(fogC)), new THREE.MeshBasicMaterial({vertexColors:true, fog:false})); }
