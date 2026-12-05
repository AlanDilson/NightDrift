// The garage: a night-time tuning workshop around the car turntable.
import * as THREE from 'three';

function tex(w, h, draw, rx, ry){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rx){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
  return t;
}
const noise = (g, w, h, n, a, b) => { for (let i = 0; i < n; i++){ const v = a + Math.random()*(b - a) | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(Math.random()*w, Math.random()*h, 2, 2); } };

export function buildGarage(hi){
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101014);
  scene.fog = new THREE.Fog(0x101014, 18, 40);
  const room = new THREE.Group(); scene.add(room);
  const W = 26, D = 20, H = 7.5;                       // room size

  // ---------- textures ----------
  const concrete = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#6a6a70'; g.fillRect(0, 0, w, h); noise(g, w, h, 14000, 80, 150);
    for (let i = 0; i < 30; i++){ const r = g.createRadialGradient(Math.random()*w, Math.random()*h, 0, Math.random()*w, Math.random()*h, 60 + Math.random()*80); r.addColorStop(0, 'rgba(30,30,34,.18)'); r.addColorStop(1, 'rgba(30,30,34,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
    g.strokeStyle = 'rgba(25,25,28,.8)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);         // expansion joints
  }, 6, 5);
  const blocks = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a4b52'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, 60, 120);
    g.strokeStyle = 'rgba(28,28,32,.9)'; g.lineWidth = 4;
    for (let y = 0; y <= 8; y++){ g.beginPath(); g.moveTo(0, y*64); g.lineTo(w, y*64); g.stroke();
      for (let x = 0; x <= 4; x++){ const o = (y % 2)*64; g.beginPath(); g.moveTo(x*128 + o, y*64); g.lineTo(x*128 + o, y*64 + 64); g.stroke(); } }
  }, 6, 2);
  const hazard = tex(256, 32, (g, w, h) => { g.fillStyle = '#f2c21c'; g.fillRect(0, 0, w, h); g.fillStyle = '#16161a'; for (let x = -32; x < w; x += 32){ g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, 0); g.lineTo(x + 32, 0); g.lineTo(x + 16, h); g.fill(); } }, 12, 1);
  const pegboard = tex(256, 128, (g, w, h) => { g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a1a'; for (let x = 6; x < w; x += 12) for (let y = 6; y < h; y += 12){ g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); } });
  const neon = tex(1024, 256, (g, w, h) => {
    g.font = 'bold 150px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff5aa8'; g.shadowBlur = 40; g.fillStyle = '#ffd1e8'; g.fillText('NIGHT', w*0.3, h/2);
    g.shadowColor = '#ffd84a'; g.fillStyle = '#fff2b0'; g.fillText('DRIFT', w*0.73, h/2);
  });
  const poster = (a, b, txt) => tex(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 40px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.fillText(txt, w/2, h - 40);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w/2, h*0.45, 90, 34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(w/2 - 70, h*0.42, 140, 18); });

  const M = (o) => new THREE.MeshStandardMaterial(o);
  const add = (geo, mat, x, y, z, ry, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = hi; m.receiveShadow = hi; (parent || room).add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry, parent);

  // ---------- shell: polished concrete floor, block walls, ceiling ----------
  const floor = add(new THREE.PlaneGeometry(W, D), M({map:concrete, color:0x9a9aa2, roughness:0.32, metalness:0.15}), 0, 0, 0); floor.rotation.x = -Math.PI/2;
  const wallMat = M({map:blocks, color:0x9a9cab, roughness:0.9});
  const wallLow = M({color:0x2a2c34, roughness:0.7});
  // each wall faces into the room: normal = (sin ry, 0, cos ry)
  [[0, D/2, Math.PI, W], [0, -D/2, 0, W], [W/2, 0, -Math.PI/2, D], [-W/2, 0, Math.PI/2, D]].forEach(([x, z, ry, len]) => {
    const nx = Math.sin(ry), nz = Math.cos(ry);
    add(new THREE.PlaneGeometry(len, H), wallMat, x, H/2, z, ry);
    add(new THREE.PlaneGeometry(len, 1.2), wallLow, x + nx*0.01, 0.6, z + nz*0.01, ry);
    add(new THREE.PlaneGeometry(len, 0.18), M({map:hazard, roughness:0.6}), x + nx*0.02, 1.25, z + nz*0.02, ry);
  });
  const ceil = add(new THREE.PlaneGeometry(W, D), M({color:0x1a1a1f, roughness:0.9}), 0, H, 0); ceil.rotation.x = Math.PI/2;
  // steel roof beams
  const steel = M({color:0x3a3d46, roughness:0.5, metalness:0.7});
  for (let x = -W/2 + 2; x < W/2; x += 4) box(0.25, 0.5, D, steel, x, H - 0.25, 0);

  // ---------- LED tube lights (emissive, they glow with bloom) + real lights ----------
  const tube = M({color:0xffffff, emissive:0xf4f6ff, emissiveIntensity:3});
  const housing = M({color:0x2a2a30, roughness:0.4, metalness:0.6});
  [[-3, -2.5], [3, -2.5], [-3, 2.5], [3, 2.5], [-9, 0], [9, 0]].forEach(([x, z]) => {
    box(0.42, 0.1, 3.2, housing, x, H - 0.75, z);
    box(0.08, 0.06, 3.0, tube, x - 0.1, H - 0.83, z); box(0.08, 0.06, 3.0, tube, x + 0.1, H - 0.83, z);
    [-1, 1].forEach(s => box(0.02, 0.7, 0.02, steel, x, H - 0.35, z + s*1.4));
  });
  scene.add(new THREE.HemisphereLight(0xbfc4dd, 0x2a2420, 0.9));
  const key = new THREE.SpotLight(0xffffff, 420, 30, 0.7, 0.55, 1.4); key.position.set(2.5, H - 0.9, 3); key.target.position.set(0, 0, 0);
  if (hi){ key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; }
  scene.add(key, key.target);
  const fill = new THREE.SpotLight(0xdfe6ff, 200, 30, 0.8, 0.7, 1.4); fill.position.set(-3, H - 0.9, -2.5); fill.target.position.set(0, 0, 0); scene.add(fill, fill.target);
  const pinkL = new THREE.PointLight(0xff5aa8, 30, 14, 1.6); pinkL.position.set(0, 4.6, -D/2 + 1.2); scene.add(pinkL);
  const amberL = new THREE.PointLight(0xffb040, 18, 12, 1.6); amberL.position.set(W/2 - 2, 2.2, 3); scene.add(amberL);

  // ---------- back wall: neon sign and roll-up door ----------
  const sign = add(new THREE.PlaneGeometry(6.5, 1.6), new THREE.MeshBasicMaterial({map:neon, transparent:true, toneMapped:false}), 0, 4.7, -D/2 + 0.05);
  sign.castShadow = false;
  const doorG = new THREE.Group(); doorG.position.set(-7, 0, -D/2 + 0.06); room.add(doorG);
  const doorM = M({color:0x8a8e98, roughness:0.45, metalness:0.6});
  for (let y = 0.15; y < 4.2; y += 0.3){ box(5, 0.27, 0.06, doorM, 0, y, 0, 0, doorG); box(5, 0.03, 0.1, steel, 0, y + 0.14, 0.01, 0, doorG); }
  [-1, 1].forEach(s => box(0.2, 4.4, 0.2, steel, s*2.6, 2.2, 0, 0, doorG));
  box(5.4, 0.5, 0.5, steel, 0, 4.45, 0.15, 0, doorG);
  // posters
  [[-12, 3.2, 'TOUGE', '#ff5aa8', '#3a1640'], [12, 3.2, 'DRIFT', '#2fb7c9', '#10243a']].forEach(([x, y, t, a, b]) => {
    const p = add(new THREE.PlaneGeometry(1.4, 2), M({map:poster(a, b, t), roughness:0.8}), x, y, -D/2 + 0.04);
  });

  // ---------- left wall: workbench, pegboard with tools, red tool chests ----------
  const red = M({color:0xb3161c, roughness:0.35, metalness:0.4}), redDark = M({color:0x5a0a0e, roughness:0.5}), chromeM = M({color:0xd8dbe2, roughness:0.2, metalness:1});
  const lw = -W/2 + 0.45;
  [[-4.5, 1.2], [-2, 1.0]].forEach(([z, w], i) => {
    const ch = new THREE.Group(); ch.position.set(lw + 0.1, 0, z); room.add(ch);
    box(0.7, 1.1, w*1.6, red, 0, 0.6, 0, 0, ch);
    for (let k = 0; k < 6; k++){ box(0.02, 0.012, w*1.5, redDark, 0.36, 0.25 + k*0.16, 0, 0, ch); box(0.03, 0.025, w*0.6, chromeM, 0.37, 0.3 + k*0.16, 0, 0, ch); }
    box(0.72, 0.04, w*1.62, M({color:0x202026, roughness:0.4}), 0, 1.17, 0, 0, ch);
    [-1, 1].forEach(s => [-1, 1].forEach(t => { const wh = add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), M({color:0x111114}), 0.25*s, 0.05, t*w*0.7, 0, ch); wh.rotation.x = Math.PI/2; }));
    if (i === 0){ box(0.6, 0.5, w*1.5, red, 0, 1.45, 0, 0, ch); for (let k = 0; k < 2; k++) box(0.03, 0.025, w*0.6, chromeM, 0.31, 1.32 + k*0.22, 0, 0, ch); }
  });
  const bench = new THREE.Group(); bench.position.set(lw + 0.1, 0, 2.5); room.add(bench);
  const wood = M({color:0x6a4a30, roughness:0.75});
  box(0.9, 0.08, 3.4, wood, 0, 0.95, 0, 0, bench);
  [-1, 1].forEach(s => [-1, 1].forEach(t => box(0.06, 0.95, 0.06, steel, 0.38*s, 0.47, 1.6*t, 0, bench)));
  box(0.04, 1.4, 3.4, M({map:pegboard, roughness:0.85}), -0.42, 1.8, 0, 0, bench);
  // tools on the pegboard: spanners, hammer, screwdrivers
  const toolM = M({color:0xb8bcc6, roughness:0.3, metalness:0.9});
  for (let k = 0; k < 7; k++) box(0.03, 0.35 + k*0.04, 0.05, toolM, -0.38, 1.7, -1.3 + k*0.18, 0, bench);
  box(0.04, 0.4, 0.06, M({color:0xd8a030}), -0.38, 1.9, 0.4, 0, bench); box(0.06, 0.08, 0.22, toolM, -0.38, 2.1, 0.4, 0, bench);
  for (let k = 0; k < 5; k++){ box(0.04, 0.22, 0.035, M({color:[0xd02020, 0x2050d0, 0xe0b020, 0x20a040, 0x101014][k]}), -0.38, 1.4, 0.9 + k*0.12, 0, bench); }
  // things on the bench: toolbox, jack, oil cans
  box(0.4, 0.25, 0.7, red, 0.05, 1.12, -1, 0, bench);
  [[0.15, 0.6], [0.2, 0.9], [0.05, 1.2]].forEach(([x, z], k) => add(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 14), M({color:[0x2a6ad8, 0xe0b020, 0x20a040][k], roughness:0.4, metalness:0.5}), x, 1.11, z, 0, bench));

  // ---------- right wall: tyre racks, oil drums, two-post lift ----------
  const tyreM = M({color:0x141417, roughness:0.85}), rimM = M({color:0xc9ccd6, roughness:0.25, metalness:0.9});
  const rack = new THREE.Group(); rack.position.set(W/2 - 0.7, 0, -4); room.add(rack);
  [0.6, 1.7, 2.8].forEach(y => box(1.0, 0.05, 4.4, steel, 0, y - 0.45, 0, 0, rack));
  [-1, 1].forEach(s => [-1, 1].forEach(t => box(0.06, 3.0, 0.06, steel, 0.45*s, 1.5, 2.15*t, 0, rack)));
  [0.6, 1.7, 2.8].forEach(y => { for (let k = 0; k < 6; k++){ const t = add(new THREE.TorusGeometry(0.3, 0.13, 8, 18), tyreM, 0, y - 0.02, -1.8 + k*0.72, Math.PI/2, rack); t.rotation.set(0, Math.PI/2, 0);
    if (k % 2 === 0){ const r = add(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), rimM, 0, y - 0.02, -1.8 + k*0.72, 0, rack); r.rotation.z = Math.PI/2; } } });
  // stacked loose tyres
  for (let k = 0; k < 4; k++){ const t = add(new THREE.TorusGeometry(0.32, 0.14, 8, 18), tyreM, W/2 - 1.2, 0.15 + k*0.28, 1.2); t.rotation.x = Math.PI/2; }
  // oil drums
  [[W/2 - 1, 3.2, 0x2a5ad8], [W/2 - 1.1, 4.1, 0xd02a2a], [W/2 - 1.8, 3.6, 0x2a5ad8]].forEach(([x, z, c]) => {
    const d = new THREE.Group(); d.position.set(x, 0, z); room.add(d);
    add(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 18), M({color:c, roughness:0.45, metalness:0.5}), 0, 0.55, 0, 0, d);
    [0.25, 0.85].forEach(y => add(new THREE.TorusGeometry(0.405, 0.02, 4, 20), steel, 0, y, 0, 0, d).rotation.set(Math.PI/2, 0, 0));
  });
  // two-post lift in the back right corner
  const lift = new THREE.Group(); lift.position.set(7, 0, -6.5); room.add(lift);
  const liftM = M({color:0x2a64c8, roughness:0.4, metalness:0.5});
  [-1, 1].forEach(s => { box(0.4, 4.2, 0.4, liftM, s*1.9, 2.1, 0, 0, lift); box(0.6, 0.06, 0.6, steel, s*1.9, 0.03, 0, 0, lift);
    box(0.9, 0.08, 0.12, M({color:0xe0b020}), s*1.4, 0.9, 0.35, 0.3*s, lift); box(0.9, 0.08, 0.12, M({color:0xe0b020}), s*1.4, 0.9, -0.35, -0.3*s, lift); });
  box(4.2, 0.2, 0.25, liftM, 0, 4.25, 0, 0, lift);
  // traffic cones and a floor jack near the turntable
  const coneM = M({color:0xff6a10, roughness:0.6});
  [[-5.5, 4.5], [-4.8, 5.2], [5.4, 5]].forEach(([x, z]) => { add(new THREE.ConeGeometry(0.22, 0.7, 12), coneM, x, 0.38, z); box(0.5, 0.04, 0.5, M({color:0x16161a}), x, 0.02, z); add(new THREE.CylinderGeometry(0.135, 0.165, 0.1, 12), M({color:0xf4f4f4, roughness:0.5}), x, 0.42, z); });
  const jack = new THREE.Group(); jack.position.set(4.2, 0, 3.6); jack.rotation.y = -0.7; room.add(jack);
  box(0.35, 0.15, 1.0, red, 0, 0.15, 0, 0, jack); box(0.04, 0.04, 1.1, chromeM, 0, 0.5, 0.9, 0, jack).rotation.x = -0.6;

  // ---------- turntable with LED ring and painted bay lines ----------
  const turnM = M({color:0x24242c, roughness:0.35, metalness:0.6});
  const turn = add(new THREE.CylinderGeometry(4.2, 4.35, 0.14, 64), turnM, 0, 0.07, 0);
  for (let k = 0; k < 24; k++){ const a = k/24*Math.PI*2; box(0.05, 0.005, 4.0, M({color:0x34343c, roughness:0.4, metalness:0.6}), Math.sin(a)*2, 0.143, Math.cos(a)*2, a); }
  const ringM = new THREE.MeshStandardMaterial({color:0xffd84a, emissive:0xffd84a, emissiveIntensity:2.2});
  const ring = add(new THREE.TorusGeometry(4.3, 0.035, 6, 96), ringM, 0, 0.15, 0); ring.rotation.x = Math.PI/2; ring.castShadow = false;
  const lineM = new THREE.MeshStandardMaterial({color:0xf2c21c, roughness:0.6});
  [-1, 1].forEach(s => box(0.12, 0.004, 9, lineM, s*5.6, 0.003, 0));

  return {scene, room};
}
