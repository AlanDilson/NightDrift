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
    hemiS:0x9ab0e8, hemiG:0x3a4a70, sun:0xc4d4ff, sunI:1.4, smoke:0xf0f4ff, tuft:0xdce6f6, terr:1.3 }
};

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
}

const lam = (c, extra) => new THREE.MeshLambertMaterial(Object.assign({color:c, flatShading:true}, extra || {}));

// ---------- world ----------
export function buildWorld(key, quality){
  makeTextures();
  const th = THEMES[key] || THEMES.spring, hi = quality === 'high';
  const asset = th.model ? ASSETS[key] : null;
  if (th.model && !asset) throw new Error('map not loaded: ' + key);
  const track = asset ? trackFromData(asset.track) : buildTrack(th.seed);
  const {P, T, N, K, M} = track;
  const rnd = rng(th.seed*31 + 5);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(th.fog, th.fogNear || 55, th.fogFar || 240);
  scene.background = new THREE.Color(th.fog);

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
    return n*ramp + ramp*ramp*4;
  };

  // terrain covering the whole road
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const p of P){ minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const pad = 420, gw = maxX - minX + pad*2, gd = maxZ - minZ + pad*2, cell = hi ? 10 : 16;
  const gg = new THREE.PlaneGeometry(gw, gd, Math.ceil(gw/cell), Math.ceil(gd/cell)); gg.rotateX(-Math.PI/2); gg.translate((minX + maxX)/2, 0, (minZ + maxZ)/2);
  const gp = gg.attributes.position, gc = [], base = new THREE.Color(th.ground), band = new THREE.Color();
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

  // far backdrop along both sides of the road (pre-hazed, no fog)
  const farA = [], farB = [];
  for (let i = 0; i < M; i += 45) for (const side of [-1, 1]){
    const o = side*(430 + rnd()*220), x = P[i].x + N[i].x*o, z = P[i].z + N[i].z*o;
    const h = 80 + rnd()*150, w = 90 + rnd()*110;
    if (farDist(x, z) < w*0.75 + 160) continue;
    if (key === 'summer'){ farA.push({x, y:h*0.35, z, sx:w*1.4, sy:h*0.7, sz:w*1.2, ry:rnd()*6}); farB.push({x, y:h*0.72, z, sx:w*1.25, sy:4, sz:w*1.05, ry:rnd()*6}); }
    else { farA.push({x, y:h/2 - 10, z, sx:w, sy:h, sz:w, ry:rnd()*6}); farB.push({x, y:h*0.86 - 10, z, sx:w*0.29, sy:h*0.3, sz:w*0.29, ry:rnd()*6}); }
  }
  const farGeo = key === 'summer' ? new THREE.CylinderGeometry(0.42, 0.5, 1, 7) : new THREE.ConeGeometry(0.5, 1, 6);
  instanced(scene, farGeo, new THREE.MeshBasicMaterial({color:th.far, fog:false}), farA);
  instanced(scene, key === 'summer' ? new THREE.CylinderGeometry(0.42, 0.42, 1, 7) : new THREE.ConeGeometry(0.5, 1, 6), new THREE.MeshBasicMaterial({color:th.farCap, fog:false}), farB);

  // road surface and markings
  const roadMat = new THREE.MeshStandardMaterial({color:th.road, map:TEX.asphalt, roughness:0.88, metalness:0});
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

  const W = th.weather, fc = new THREE.Color();
  const pc = W === 'snow' ? (hi ? 1800 : 900) : W === 'dust' ? (hi ? 500 : 250) : (hi ? 900 : 450);
  const partPos = new Float32Array(pc*3);
  for (let i = 0; i < pc; i++){ partPos[i*3] = (rnd() - .5)*140; partPos[i*3 + 1] = W === 'dust' ? rnd()*6 : rnd()*40; partPos[i*3 + 2] = (rnd() - .5)*140; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
  let flakes = null;
  if (W === 'petals' || W === 'leaves'){
    const fg = W === 'petals' ? new THREE.CircleGeometry(0.13, 5) : leafGeometry();
    if (W === 'petals') fg.scale(1, 0.6, 1);
    flakes = new THREE.InstancedMesh(fg, new THREE.MeshLambertMaterial({color:0xffffff, side:THREE.DoubleSide, emissive:0x2a1a1a}), pc);
    flakes.frustumCulled = false; scene.add(flakes);
    flakes.ph = Array.from({length:pc}, () => [rnd()*6, rnd()*6, 0.6 + rnd()*1.4]);
    for (let i = 0; i < pc; i++){ fc.set(th.part[i % th.part.length]); flakes.setColorAt(i, fc); }
    flakes.base = Array.from({length:pc}, (_, i) => new THREE.Color(th.part[i % th.part.length]));
  } else {
    pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pc*3).fill(1), 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({color:th.part[0], vertexColors:true, size:W === 'snow' ? 0.32 : 0.22, transparent:true, opacity:W === 'dust' ? 0.5 : 0.9}));
    pts.frustumCulled = false; scene.add(pts);
  }

  const dummy = new THREE.Object3D();
  // particles inside your headlight beam light up (petals, leaves, snow, dust)
  let beam = null; const lit = new Uint8Array(pc), BRIGHT = 2.4;
  const inBeam = (x, y, z) => { if (!beam) return 0;
    const dx = x - beam.x, dz = z - beam.z, f = dx*beam.fx + dz*beam.fz; if (f < 0.5 || f > 22) return 0;
    const side = Math.abs(dx*beam.fz - dz*beam.fx); if (side > 0.9 + f*0.24 || y > beam.y + 0.4 + f*0.16 || y < beam.y - 0.5) return 0;
    return 1 - f/22; };
  return {
    key, theme:th, scene, track,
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
        if (W === 'snow'){ partPos[i + 1] -= dt*3; partPos[i] += Math.sin(t + j)*dt*0.6; }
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
          else { const ca = pg.attributes.color; ca.array[i] = ca.array[i + 1] = ca.array[i + 2] = k; ca.needsUpdate = true; } }
        if (flakes){
          const ph = flakes.ph[j];
          dummy.position.set(partPos[i], partPos[i + 1], partPos[i + 2]);
          dummy.rotation.set(t*ph[2] + ph[0], t*0.7 + ph[1], Math.sin(t*ph[2] + ph[1])*1.2);
          dummy.scale.setScalar(1); dummy.updateMatrix(); flakes.setMatrixAt(j, dummy.matrix);
        }
      }
      if (flakes) flakes.instanceMatrix.needsUpdate = true; else pg.attributes.position.needsUpdate = true;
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

