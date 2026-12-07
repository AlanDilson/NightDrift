// Season maps: long point-to-point sprint roads, scenery, weather, lighting and effects.
import * as THREE from 'three';

export const HALF = 8.5;          // half road width
export const START_AT = 60;       // sample index of the start line
export const FINISH_GAP = 90;     // run-off after the finish line

export const THEMES = {
  spring:{ name:'Spring', sub:'Sakura Pass', seed:7, trees:'sakura', weather:'petals',
    skyTop:0x241d4a, fog:0x5b4a7c, ground:0x3c4a3a, road:0x3d3b4a, shoulder:0, rails:false,
    trunk:0x4a2f34, blossom:[0xf7b8cb, 0xffd3df, 0xec9bb6, 0xfff0f4], bush:0x4f6a44, bush2:0xe884a8, rock:0x8f8da6,
    decal:0xf8c4d2, part:[0xf7b8cb, 0xffd3df, 0xec9bb6, 0xfff0f4], far:0x5a4a7a, farCap:0xc4b0e0,
    hemiS:0xd2bcf2, hemiG:0x34402e, sun:0xffe4ee, sunI:1.3, smoke:0xeae2f0, tuft:0x5c7a4c, terr:1 },
  summer:{ name:'Summer', sub:'Grand Canyon', seed:11, trees:'cactus', weather:'dust',
    skyTop:0x3b2459, fog:0xc07a58, ground:0xb0603a, road:0x4a4446, shoulder:0x9c5434, rails:true,
    cactus:0x4f7a3a, bush:0x8a8048, bush2:0x6f7a3a, rock:0xa0522d, strata:[0x9c4426, 0xb5532e, 0xc86f3c, 0xd9905a, 0xb85a34],
    decal:0x8e4a2a, part:[0xe0b080], far:0x8a4a3e, farCap:0xa05a44,
    hemiS:0xffd0a8, hemiG:0x6a3a2a, sun:0xffb070, sunI:2.4, smoke:0xe8c49a, tuft:0x8a8a48, terr:2.4 },
  autumn:{ name:'Autumn', sub:'Maple Valley', seed:42, trees:'maple', weather:'leaves',
    skyTop:0x2a1a32, fog:0x6b4a46, ground:0x4a3c2a, road:0x3a3740, shoulder:0, rails:true,
    trunk:0x3c2a22, maple:[0xd8532a, 0xe98a2a, 0xf0c03a, 0xb8342a], conifer:0x2f4a3a, bush:0xc4542a, bush2:0x8a6a2a, rock:0x8c8082,
    decal:0xd8742a, part:[0xd8532a, 0xe98a2a, 0xf0c03a, 0xb8342a, 0x9a5a2a], far:0x5a3e48, farCap:0x9a7a80,
    hemiS:0xffc8a8, hemiG:0x2c1e18, sun:0xffc890, sunI:1.6, smoke:0xe6dcd4, tuft:0x8a7a3a, terr:1.2 },
  winter:{ name:'Winter', sub:'Frost Ridge', seed:21, trees:'pine', weather:'snow',
    skyTop:0x0a1228, fog:0x2a3a66, ground:0x8a9ac4, road:0x30364d, shoulder:0xb8c6e4, rails:true,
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
  const orb = new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.glow, color:th.sun, fog:false, depthWrite:false}));
  orb.position.set(-420, key === 'summer' ? 120 : 330, 520); orb.scale.setScalar(key === 'summer' ? 260 : 150); skyG.add(orb);
  if (th.indoor || weather === 'fog' || wet) orb.visible = false;
  if (th.indoor) skyG.visible = false;

  // lights
  scene.add(new THREE.HemisphereLight(th.hemiS, th.hemiG, 1.7));
  const sun = new THREE.DirectionalLight(th.sun, th.sunI);
  if (hi){ sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.near = 1; s.far = 240; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
  scene.add(sun, sun.target);
  const sunOff = key === 'summer' ? new THREE.Vector3(-70, 45, 60) : new THREE.Vector3(-40, 80, 50);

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
  const hill = (x, z, d) => {
    const ramp = Math.min(1, Math.max(0, (d - 22)/56)); if (!ramp) return 0;
    let n = 7*(Math.sin(x*0.013 + 1.3)*Math.cos(z*0.011) + 0.5*Math.sin(x*0.031 + z*0.027)) + 5 + 3*Math.sin(z*0.05 + x*0.004);
    n = Math.max(0, n)*th.terr;
    if (key === 'summer') n = Math.floor(n/4.5)*4.5;          // stepped canyon terraces
    if (th.style === 'coast') return ramp*(n - 5*th.terr)*1.3;   // the land drops into the sea in places
    if (th.indoor) return 0;
    return n*ramp + ramp*ramp*4;
  };

  // terrain covering the whole road
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of P){ minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const pad = 420, gw = maxX - minX + pad*2, gd = maxZ - minZ + pad*2, cell = hi ? 10 : 16;
  const gg = new THREE.PlaneGeometry(gw, gd, Math.ceil(gw/cell), Math.ceil(gd/cell)); gg.rotateX(-Math.PI/2); gg.translate((minX + maxX)/2, 0, (minZ + maxZ)/2);
  const gp = gg.attributes.position, gc = [], base = new THREE.Color(th.ground), band = new THREE.Color();
  if (snowy) base.lerp(new THREE.Color(0xdfe6f2), 0.65);
  for (let i = 0; i < gp.count; i++){
    const x = gp.getX(i), z = gp.getZ(i), d = roadDist(x, z), y = hill(x, z, d);
    gp.setY(i, y);
    if (key === 'summer' && y > 1){ band.set(th.strata[Math.floor(y/4.5) % th.strata.length]); gc.push(band.r, band.g, band.b); continue; }
    const v = 1 + 0.06*Math.sin(x*0.07 + z*0.05) + 0.04*Math.sin(x*0.21 - z*0.17) + y*0.006;
    gc.push(base.r*v, base.g*v, base.b*v);
  }
  gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({vertexColors:true, flatShading:true}));
  ground.receiveShadow = hi; scene.add(ground);
  if (th.water){ const sea = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), new THREE.MeshStandardMaterial({color:th.water, roughness:0.12, metalness:0.6}));
    sea.rotation.x = -Math.PI/2; sea.position.set((minX + maxX)/2, -0.5, (minZ + maxZ)/2); scene.add(sea); }

  // far backdrop along both sides of the road (pre-hazed, no fog)
  const farA = [], farB = [], urban = th.style === 'city' || th.style === 'tokyo' || th.style === 'factory';
  if (!th.indoor) for (let i = 0; i < M; i += urban ? 22 : 45) for (const side of [-1, 1]){
    const o = side*(430 + rnd()*220), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
    const h = 80 + rnd()*150, w = 90 + rnd()*110;
    if (farDist(x, z) < w*0.75 + 160) continue;
    if (urban){ const bh = (th.style === 'city' ? 90 : 40) + rnd()*(th.style === 'city' ? 160 : 50), bw = 30 + rnd()*40; farA.push({x, y:bh/2, z, sx:bw, sy:bh, sz:bw, ry:rnd()*6}); continue; }
    if (key === 'summer'){ farA.push({x, y:h*0.35, z, sx:w*1.4, sy:h*0.7, sz:w*1.2, ry:rnd()*6}); farB.push({x, y:h*0.72, z, sx:w*1.25, sy:4, sz:w*1.05, ry:rnd()*6}); }
    else { farA.push({x, y:h/2 - 10, z, sx:w, sy:h, sz:w, ry:rnd()*6}); farB.push({x, y:h*0.86 - 10, z, sx:w*0.29, sy:h*0.3, sz:w*0.29, ry:rnd()*6}); }
  }
  const farGeo = urban ? new THREE.BoxGeometry(1, 1, 1) : key === 'summer' ? new THREE.CylinderGeometry(0.42, 0.5, 1, 7) : new THREE.ConeGeometry(0.5, 1, 6);
  instanced(scene, farGeo, urban ? new THREE.MeshBasicMaterial({map:TEX.windows, color:0x9a8ab8, fog:false}) : new THREE.MeshBasicMaterial({color:th.far, fog:false}), farA);
  instanced(scene, key === 'summer' ? new THREE.CylinderGeometry(0.42, 0.42, 1, 7) : new THREE.ConeGeometry(0.5, 1, 6), new THREE.MeshBasicMaterial({color:th.farCap, fog:false}), farB);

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
    g.position.set(P[i].x, 0, P[i].z); g.rotation.y = Math.atan2(N[i].x, N[i].z) - Math.PI/2; scene.add(g);
  }

  // guardrails along both sides of the whole road (every map); chevron signs on the outside of bends
  const posts = [], beams = [], beams2 = [], signs = [], signPosts = [], backs = [], refl = [];
  const lastOn = {'-1':null, '1':null};
  for (let i = 0; i < M; i++){ track.limL[i] = HALF + 2.15; track.limR[i] = HALF + 2.15; }
  for (let i = 0; i < M; i++){
    const k = K[i];
    if (i % 3 === 0) for (const side of [-1, 1]){
      const o = side*(HALF + 2.3), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o, last = lastOn[side];
      if (roadDist(x, z) > HALF + 1.5){
        posts.push({x, y:0.5, z, ry:Math.atan2(T[i].x, T[i].z)});
        if (last && i - last.i === 3){
          const dx = x - last.x, dz = z - last.z, ry = Math.atan2(dx, dz), L = Math.hypot(dx, dz) + 0.05, mx = (x + last.x)/2, mz = (z + last.z)/2;
          beams.push({x:mx - N[i].x*side*0.12, y:0.82, z:mz - N[i].z*side*0.12, ry, sz:L});
          beams2.push({x:mx - N[i].x*side*0.12, y:0.62, z:mz - N[i].z*side*0.12, ry, sz:L});
          if (i % 9 === 0) refl.push({x:mx - N[i].x*side*0.2, y:0.72, z:mz - N[i].z*side*0.2, ry});
        }
        lastOn[side] = {x, z, i};
      } else lastOn[side] = null;
    }
    if (Math.abs(k) > 0.007 && i % 13 === 0){
      const side = k > 0 ? -1 : 1, o = side*(HALF + 3.5), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
      if (roadDist(x, z) > HALF + 2){
        const ry = Math.atan2(-T[i].x, -T[i].z);
        signs.push({x, y:1.75, z, ry, sx:k > 0 ? 1 : -1});
        backs.push({x:x + T[i].x*0.03, y:1.75, z:z + T[i].z*0.03, ry});
        signPosts.push({x, y:0.85, z});
      }
    }
  }
  const metal = new THREE.MeshStandardMaterial({color:0xb9bdc9, roughness:0.45, metalness:0.6});
  instanced(scene, new THREE.BoxGeometry(0.16, 1.0, 0.16), metal, posts, hi);
  instanced(scene, new THREE.BoxGeometry(0.1, 0.2, 1), metal, beams, hi);
  instanced(scene, new THREE.BoxGeometry(0.1, 0.12, 1), metal, beams2, hi);
  instanced(scene, new THREE.BoxGeometry(0.06, 0.1, 0.1), new THREE.MeshBasicMaterial({color:0xffb020}), refl);
  instanced(scene, new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), metal, signPosts, hi);
  instanced(scene, new THREE.BoxGeometry(0.96, 0.96, 0.04), lam(0x333338), backs);
  instanced(scene, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({map:TEX.chev, side:THREE.DoubleSide}), signs);

  // ---------- scenery scattered along the road ----------
  const styleCtx = {P, N, T, K, M, th, hi, rnd, roadDist, farDist, hill, key, wet, spin:null};
  if (th.style){ buildStyle(scene, styleCtx); spinFx = styleCtx.spin; }
  else {
  const spots = [];
  const count = Math.round(M*(hi ? 3.2 : 2.0));
  for (let n = 0; n < count; n++){
    const i = Math.floor(rnd()*M), side = rnd() < 0.5 ? -1 : 1, off = HALF + 5 + Math.pow(rnd(), 1.6)*130;
    const x = P[i].x + N[i].x*side*off + (rnd() - .5)*8, z = P[i].z + N[i].z*side*off + (rnd() - .5)*8, d = roadDist(x, z);
    if (d < HALF + 4.5) continue;
    spots.push({x, y:hill(x, z, d), z, d, s:0.8 + rnd()*0.8, ry:rnd()*6, r:rnd()});
  }
  const trees = [], bushes = [], rocks = [], tufts = [], decals = [];
  for (const o of spots){
    if (o.r < 0.42) trees.push(o);
    else if (o.r < 0.58) bushes.push(o);
    else if (o.r < 0.7) rocks.push(o);
    else if (o.d < 34) tufts.push(o);
  }
  // decals on the ground near the road (petals, leaves, snow, sand patches)
  for (let n = 0; n < (hi ? M*2.2 : M*1.1); n++){
    const i = Math.floor(rnd()*M), side = rnd() < 0.5 ? -1 : 1, o = side*(HALF - 1 + rnd()*14);
    decals.push({x:P[i].x + N[i].x*o + (rnd() - .5)*2, y:0.06, z:P[i].z + N[i].z*o + (rnd() - .5)*2, ry:rnd()*6, s:0.25 + rnd()*0.35});
  }
  if (th.weather === 'petals' || th.weather === 'leaves') for (let n = 0; n < (hi ? M*0.9 : M*0.45); n++){
    const i = Math.floor(rnd()*M), o = (rnd() - .5)*2*(HALF - 0.3);
    decals.push({x:P[i].x + N[i].x*o, y:0.05, z:P[i].z + N[i].z*o, ry:rnd()*6, s:0.12 + rnd()*0.16});
  }
  const trunkMat = lam(th.trunk || 0x3c2a22);
  if (th.trees === 'sakura') sakuraTrees(scene, trees, th, hi, rnd, trunkMat, decals);
  if (th.trees === 'maple') mapleTrees(scene, trees, th, hi, rnd, trunkMat, decals);
  if (th.trees === 'pine') pineTrees(scene, trees, th, hi, rnd, trunkMat);
  if (th.trees === 'cactus'){ cacti(scene, trees, th, hi, rnd); mesas(scene, P, N, M, roadDist, farDist, hill, th, hi, rnd); }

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
  }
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
// cherry blossom: leaning trunk, spreading branches, clouds of blossom, petal carpet
function sakuraTrees(scene, list, th, hi, rnd, trunkMat, decals){
  const trunks = [], branches = [], blooms = th.blossom.map(() => []);
  for (const o of list){
    const s = o.s*1.05, lean = (rnd() - .5)*0.2, h = 2.4*s;
    trunks.push({x:o.x, y:o.y + h/2, z:o.z, s, rz:lean, ry:o.ry});
    const top = {x:o.x - Math.sin(lean)*h, y:o.y + h, z:o.z};
    const n = 3 + (rnd() < 0.4 ? 1 : 0);
    for (let k = 0; k < n; k++){
      const a = o.ry + k*(Math.PI*2/n) + rnd()*0.5, tilt = 0.75 + rnd()*0.35, L = (1.7 + rnd()*0.8)*s;
      const dir = {x:Math.sin(a)*Math.sin(tilt), y:Math.cos(tilt), z:Math.cos(a)*Math.sin(tilt)};
      branches.push({x:top.x + dir.x*L/2, y:top.y + dir.y*L/2, z:top.z + dir.z*L/2, rx:tilt, ry:a, order:'YXZ', sx:s, sy:L/2, sz:s});
      const end = {x:top.x + dir.x*L, y:top.y + dir.y*L, z:top.z + dir.z*L};
      for (let b = 0; b < 3; b++){ const c = Math.floor(rnd()*blooms.length), bs = (0.9 + rnd()*0.7)*s; blooms[c].push({x:end.x + (rnd() - .5)*1.2*s, y:end.y + (rnd() - .2)*0.8*s, z:end.z + (rnd() - .5)*1.2*s, s:bs, sy:bs*0.8, ry:rnd()*6}); }
    }
    blooms[0].push({x:top.x, y:top.y + 1.6*s, z:top.z, s:1.5*s, sy:1.15*s, ry:rnd()*6});
    for (let p = 0; p < 10; p++){ const r = rnd()*3.2*s, a = rnd()*6.3; decals.push({x:o.x + Math.cos(a)*r, y:o.y + 0.07, z:o.z + Math.sin(a)*r, ry:rnd()*6, s:0.3 + rnd()*0.4}); }
  }
  instanced(scene, new THREE.CylinderGeometry(0.2, 0.36, 2.4, 7), trunkMat, trunks, hi);
  instanced(scene, new THREE.CylinderGeometry(0.07, 0.15, 2, 5), trunkMat, branches, hi);
  const bg = new THREE.IcosahedronGeometry(1.05, 1); jitter(bg, 0.22);
  blooms.forEach((l, i) => instanced(scene, bg, lam(th.blossom[i], {emissive:new THREE.Color(th.blossom[i]).multiplyScalar(0.08)}), l, hi));
}
// autumn maples (red/orange/yellow) mixed with a few dark conifers
function mapleTrees(scene, list, th, hi, rnd, trunkMat, decals){
  const trunks = [], crowns = th.maple.map(() => []), cons = [];
  for (const o of list){
    if (o.r < 0.08){ cons.push(o); continue; }
    const s = o.s*1.1, c = Math.floor(rnd()*crowns.length);
    trunks.push({x:o.x, y:o.y + 1.5*s, z:o.z, s, ry:o.ry});
    [[0, 3.9, 0, 1.15], [1.1, 3.3, 0.4, 0.8], [-0.9, 3.4, -0.6, 0.85], [0.2, 4.9, -0.2, 0.75], [-0.3, 3.0, 1.0, 0.7]].forEach(([dx, dy, dz, k], j) =>
      crowns[(c + (j === 4 ? 1 : 0)) % crowns.length].push({x:o.x + dx*s, y:o.y + dy*s, z:o.z + dz*s, s:s*k, sy:s*k*0.85, ry:o.ry + dx}));
    for (let p = 0; p < 8; p++){ const r = rnd()*3*s, a = rnd()*6.3; decals.push({x:o.x + Math.cos(a)*r, y:o.y + 0.07, z:o.z + Math.sin(a)*r, ry:rnd()*6, s:0.3 + rnd()*0.4}); }
  }
  instanced(scene, new THREE.CylinderGeometry(0.18, 0.34, 3, 6), trunkMat, trunks, hi);
  const blob = new THREE.IcosahedronGeometry(1.6, 0); jitter(blob, 0.2);
  crowns.forEach((l, i) => instanced(scene, blob, lam(th.maple[i]), l, hi));
  const tiers = [[2.4, 3.4, 2.8], [1.9, 3.0, 4.6], [1.35, 2.8, 6.3]];
  tiers.forEach(([r, h, y]) => { const g = new THREE.ConeGeometry(r, h, 7); jitter(g, 0.12); instanced(scene, g, lam(th.conifer), cons.map(o => ({x:o.x, y:o.y + y*o.s, z:o.z, s:o.s, ry:o.ry})), hi); });
}
// snowy pines: dark pines with snow on every tier, plus fully frosted white pines
function pineTrees(scene, list, th, hi, rnd, trunkMat){
  const dark = list.filter((_, i) => i % 3 !== 0), white = list.filter((_, i) => i % 3 === 0);
  const tiers = [[2.6, 3.4, 2.8], [2.05, 3.0, 4.6], [1.45, 2.8, 6.3], [0.9, 2.2, 7.8]];
  instanced(scene, new THREE.CylinderGeometry(0.22, 0.3, 1.6, 6), trunkMat, list.map(o => ({x:o.x, y:o.y + 0.8*o.s, z:o.z, s:o.s})), hi);
  tiers.forEach(([r, h, y], j) => {
    const g = new THREE.ConeGeometry(r, h, 7); jitter(g, 0.12);
    instanced(scene, g, lam(th.pine), dark.map(o => ({x:o.x, y:o.y + y*o.s, z:o.z, s:o.s, ry:o.ry + j*0.7})), hi);
    instanced(scene, g, lam(th.pine2), white.map(o => ({x:o.x, y:o.y + y*o.s, z:o.z, s:o.s, ry:o.ry + j*0.7})), hi);
    const cg = new THREE.ConeGeometry(r*0.72, h*0.5, 7); jitter(cg, 0.08);
    instanced(scene, cg, lam(th.snowCap), dark.map(o => ({x:o.x, y:o.y + (y + h*0.28)*o.s, z:o.z, s:o.s, ry:o.ry + j*0.7})));
  });
  // snow drifts around the trunks
  const dg = new THREE.IcosahedronGeometry(1, 0); jitter(dg, 0.2);
  instanced(scene, dg, lam(th.snowCap), list.map(o => ({x:o.x, y:o.y, z:o.z, sx:2.4*o.s, sy:0.5*o.s, sz:2.4*o.s, ry:o.ry})));
}
// saguaro cacti with arms, plus small barrel cacti
function cacti(scene, list, th, hi, rnd){
  const trunks = [], arms = [], ups = [], caps = [], barrels = [];
  for (const o of list){
    if (o.r < 0.16){ barrels.push({x:o.x, y:o.y + 0.35*o.s, z:o.z, s:o.s*0.6, sy:o.s*0.75}); continue; }
    const s = o.s, h = (3.8 + rnd()*2.6)*s;
    trunks.push({x:o.x, y:o.y + h/2, z:o.z, sx:s, sy:h, sz:s, ry:o.ry});
    caps.push({x:o.x, y:o.y + h, z:o.z, s});
    const n = 1 + Math.floor(rnd()*3);
    for (let k = 0; k < n; k++){
      const a = o.ry + k*2.4, ay = o.y + (1.4 + rnd()*1.6)*s, reach = 0.75*s, up = (1.0 + rnd()*1.4)*s;
      const dx = Math.sin(a), dz = Math.cos(a);
      arms.push({x:o.x + dx*reach/2, y:ay, z:o.z + dz*reach/2, sx:s, sy:reach, sz:s, rx:Math.PI/2, ry:a, order:'YXZ'});
      ups.push({x:o.x + dx*reach, y:ay + up/2, z:o.z + dz*reach, sx:s*0.85, sy:up, sz:s*0.85, ry:a});
      caps.push({x:o.x + dx*reach, y:ay + up, z:o.z + dz*reach, s:s*0.85});
    }
  }
  const mat = lam(th.cactus), cyl = new THREE.CylinderGeometry(0.34, 0.38, 1, 8);
  instanced(scene, cyl, mat, trunks, hi); instanced(scene, cyl, mat, arms, hi); instanced(scene, cyl, mat, ups, hi);
  const cap = new THREE.SphereGeometry(0.34, 8, 4, 0, Math.PI*2, 0, Math.PI/2); instanced(scene, cap, mat, caps, hi);
  const bar = new THREE.IcosahedronGeometry(0.6, 1); instanced(scene, bar, lam(0x5f8a44), barrels, hi);
  const fl = new THREE.IcosahedronGeometry(0.14, 0); instanced(scene, fl, lam(0xe84a8a), barrels.map(o => ({x:o.x, y:o.y + 0.45*o.sy, z:o.z, s:1})));
}
// red-rock mesas and buttes with coloured strata beside the road
function mesas(scene, P, N, M, roadDist, farDist, hill, th, hi, rnd){
  const layers = th.strata.map(() => []);
  for (let i = 30; i < M; i += 28){
    for (const side of [-1, 1]){
      if (rnd() < 0.35) continue;
      const off = side*(HALF + 28 + rnd()*120), x = P[i].x + N[i].x*off, z = P[i].z + N[i].z*off;
      const r = 10 + rnd()*22; if (farDist(x, z) < r*1.1 + HALF + 12) continue;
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
    pos.push(p.x + n.x*o1, y, p.z + n.z*o1, p.x + n.x*o2, y, p.z + n.z*o2);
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
    if (roadDist(x, z) < HALF + 1.2) continue;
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
