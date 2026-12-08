// Drift car catalogue and lofted low-poly car models (smooth rounded bodies built from cross-sections).
import * as THREE from 'three';
import { TEX, makeTextures } from './world.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';

// ---------- body styles: top line (hood/trunk height), plan-view half width, cabin roof line ----------
// z runs rear (−) to front (+). Values in metres.
const SHAPES = {
  coupe:   {rear:-2.22, front:2.25, wb:1.32, top:[[-2.22,0.72],[-2.2,0.95],[-2.0,1.0],[-1.35,1.02],[0.95,0.95],[1.7,0.86],[2.12,0.7],[2.25,0.52]],
            width:[[-2.22,0.78],[-2.05,0.88],[-1.35,0.94],[0,0.9],[1.3,0.93],[1.95,0.86],[2.25,0.66]], cabin:[[-1.4,0.99],[-0.55,1.4],[0.3,1.42],[1.0,0.95]]},
  liftback:{rear:-2.1, front:2.2, wb:1.3, top:[[-2.1,0.75],[-2.08,0.98],[-1.95,1.04],[-1.7,1.06],[0.9,0.97],[1.7,0.86],[2.1,0.68],[2.2,0.5]],
            width:[[-2.1,0.8],[-1.9,0.89],[-1.3,0.93],[0,0.9],[1.3,0.93],[1.95,0.86],[2.2,0.66]], cabin:[[-1.75,1.04],[-0.9,1.38],[0.25,1.43],[0.95,0.96]]},
  fastback:{rear:-2.1, front:2.2, wb:1.38, top:[[-2.1,0.72],[-2.08,0.98],[-1.9,1.02],[-1.4,1.0],[0.9,0.93],[1.7,0.82],[2.1,0.62],[2.2,0.46]],
            width:[[-2.1,0.8],[-1.8,0.94],[-1.35,0.99],[-0.4,0.9],[1.3,0.95],[1.9,0.87],[2.2,0.66]], cabin:[[-1.6,0.99],[-0.6,1.36],[0.1,1.4],[0.95,0.93]]},
  boxcoupe:{rear:-2.3, front:2.3, wb:1.45, top:[[-2.3,0.8],[-2.28,1.04],[-2.1,1.08],[-1.45,1.09],[0.95,1.02],[1.9,0.96],[2.22,0.86],[2.3,0.6]],
            width:[[-2.3,0.84],[-2.1,0.92],[-1.4,0.95],[0,0.92],[1.4,0.95],[2.1,0.9],[2.3,0.8]], cabin:[[-1.55,1.07],[-0.85,1.48],[0.35,1.5],[1.05,1.01]]},
  hatch:   {rear:-2.05, front:2.1, wb:1.25, top:[[-2.05,0.82],[-2.03,1.0],[-1.95,1.03],[0.95,1.0],[1.85,0.95],[2.05,0.86],[2.1,0.55]],
            width:[[-2.05,0.82],[-1.8,0.86],[0,0.86],[1.8,0.86],[2.1,0.8]], cabin:[[-1.95,1.02],[-1.82,1.48],[0.0,1.55],[0.92,1.0]]},
  widegt:  {rear:-2.3, front:2.35, wb:1.45, top:[[-2.3,0.78],[-2.28,1.0],[-2.1,1.02],[-1.5,1.0],[0.9,0.92],[1.8,0.8],[2.25,0.62],[2.35,0.45]],
            width:[[-2.3,0.86],[-2.0,0.96],[-1.4,0.99],[0,0.94],[1.4,0.99],[2.0,0.92],[2.35,0.74]], cabin:[[-1.7,1.0],[-0.65,1.38],[0.2,1.4],[0.95,0.93]]},
  sedan:   {rear:-2.25, front:2.25, wb:1.4, top:[[-2.25,0.8],[-2.23,1.04],[-2.05,1.08],[-1.35,1.08],[0.95,1.0],[1.85,0.94],[2.15,0.82],[2.25,0.58]],
            width:[[-2.25,0.82],[-2.0,0.88],[-1.4,0.93],[0,0.9],[1.4,0.93],[2.0,0.86],[2.25,0.74]], cabin:[[-1.4,1.07],[-0.85,1.52],[0.45,1.55],[1.0,1.0]], doors4:true},
  wedge:   {rear:-2.2, front:2.3, wb:1.38, top:[[-2.2,0.74],[-2.18,0.92],[-1.9,0.97],[-1.4,0.95],[0.6,0.88],[1.5,0.78],[2.1,0.58],[2.3,0.42]],
            width:[[-2.2,0.76],[-1.9,0.9],[-1.35,0.97],[-0.3,0.86],[1.35,0.96],[1.95,0.86],[2.3,0.62]], cabin:[[-1.65,0.95],[-0.75,1.32],[0.05,1.35],[0.75,0.88]]},
  widewedge:{rear:-2.3, front:2.45, wb:1.42, top:[[-2.3,0.76],[-2.28,0.92],[-1.95,0.98],[-1.4,0.96],[0.6,0.88],[1.6,0.76],[2.25,0.56],[2.45,0.4]],
            width:[[-2.3,0.86],[-1.95,0.98],[-1.4,1.04],[-0.3,0.9],[1.4,1.02],[2.05,0.92],[2.45,0.66]], cabin:[[-1.7,0.96],[-0.78,1.3],[0.05,1.33],[0.75,0.88]]},
  roadster:{rear:-2.0, front:2.05, wb:1.25, top:[[-2.0,0.72],[-1.98,0.92],[-1.8,0.95],[-0.9,0.93],[0.8,0.9],[1.6,0.82],[1.95,0.66],[2.05,0.5]],
            width:[[-2.0,0.76],[-1.7,0.88],[-1.25,0.91],[0,0.86],[1.25,0.91],[1.8,0.84],[2.05,0.64]], cabin:[[-1.05,0.93],[-0.7,1.3],[0.02,1.32],[0.6,0.9]]},
  roadster2:{rear:-2.1, front:2.2, wb:1.3, top:[[-2.1,0.72],[-2.08,0.92],[-1.85,0.96],[-1.0,0.95],[0.6,0.9],[1.6,0.8],[2.05,0.62],[2.2,0.46]],
            width:[[-2.1,0.78],[-1.8,0.9],[-1.3,0.93],[0,0.87],[1.3,0.93],[1.9,0.86],[2.2,0.64]], cabin:[[-1.15,0.95],[-0.72,1.3],[0.0,1.32],[0.65,0.9]]},
  gt:      {rear:-2.3, front:2.35, wb:1.42, top:[[-2.3,0.72],[-2.28,0.95],[-2.1,1.0],[-1.5,0.98],[0.7,0.92],[1.6,0.84],[2.2,0.62],[2.35,0.46]],
            width:[[-2.3,0.8],[-2.05,0.92],[-1.4,0.97],[0,0.9],[1.4,0.95],[2.05,0.86],[2.35,0.66]], cabin:[[-1.6,0.98],[-0.65,1.36],[0.15,1.38],[0.9,0.91]]},
  muscle:  {rear:-2.35, front:2.35, wb:1.45, top:[[-2.35,0.8],[-2.33,0.98],[-2.2,1.0],[-1.55,1.0],[0.6,0.98],[2.2,0.92],[2.32,0.78],[2.35,0.55]],
            width:[[-2.35,0.84],[-1.4,0.9],[0,0.88],[1.4,0.9],[2.35,0.82]], cabin:[[-1.95,0.99],[-0.55,1.38],[0.1,1.4],[0.8,0.97]]}
};

// stats are 1–10; upgrades add up to +3 each
export const CARS = [
  {id:'hachi', lamp:'warm', name:'Hachi', price:0, shape:'hatch', model:'ae86', color:0xdfdfdf, accent:0x17171c, livery:'', wing:'lip', lights:'popup', tails:'wide', hood:'', rim:'five', rimC:0xc9ccd6,
   stats:{power:4, accel:5, grip:6, angle:8}, desc:'Light and low-powered. Loves to go sideways.'},
  {id:'hayate', lamp:'cool', name:'Kaiser M', price:4500, shape:'sedan', model:'m3', color:0xffffff, accent:0x17171c, livery:'', wing:'lip', lights:'square', tails:'wide', hood:'', rim:'five', rimC:0xd8dbe2,
   stats:{power:6, accel:6, grip:7, angle:7}, desc:'German straight-six coupe. Smooth, balanced and easy to hold.'},
  {id:'kaminari', lamp:'warm', name:'Kaminari FD', price:6000, shape:'wedge', model:'rx7', color:0xffffff, accent:0x17171c, livery:'', wing:'low', lights:'popup', tails:'strip', hood:'', rim:'five', rimC:0xd8dbe2,
   stats:{power:7, accel:7, grip:6, angle:8}, desc:'Twin-rotor screamer with a light tail. Made for long slides.'},
  {id:'dust', lamp:'warm', name:'Rumble 70', price:8500, shape:'muscle', model:'muscle', color:0xe67e00, accent:0x17171c, livery:'', wing:'', lights:'round', tails:'bar', hood:'', rim:'five', rimC:0xd8dbe2,
   stats:{power:9, accel:6, grip:4, angle:9}, desc:'Big-block V8 and a lazy rear end. Smoke for days.'},
  {id:'stallion', lamp:'warm', name:'Ryujin R', price:13000, shape:'boxcoupe', model:'r32', color:0x6a426e, accent:0x17171c, livery:'', wing:'low', lights:'square', tails:'oval', hood:'', rim:'five', rimC:0xd8dbe2,
   stats:{power:8, accel:8, grip:8, angle:6}, desc:'Turbo six and all-wheel grip. Fast everywhere, tidy in a slide.'},
  {id:'tsukuba', lamp:'cool', name:'Tsukuba X', price:14000, shape:'sedan', model:'evo', color:0xb72146, accent:0x17171c, livery:'', wing:'tall', lights:'oval', tails:'oval', hood:'scoop', rim:'mesh', rimC:0xd8dbe2,
   stats:{power:8, accel:9, grip:9, angle:5}, desc:'Turbo rally sedan with huge traction.'}
].sort((a, b) => a.price - b.price);
export const carById = id => CARS.find(c => c.id === id) || CARS[0];
// rarity of each car (badge colour in the garage)
export const RARITY = {hachi:'common', hayate:'uncommon', kaminari:'rare', dust:'epic', stallion:'epic', tsukuba:'legendary'};
export const RARITY_INFO = {common:['Common', '#b8bcc8'], uncommon:['Uncommon', '#5fd068'], rare:['Rare', '#4aa8ff'], epic:['Epic', '#b46bff'], legendary:['Legendary', '#ffb02a']};
// visual parts: [id, name, price]; the first option of each is free and fitted from the factory
export const PARTS = [
  ['finish',  'Paint finish', [['gloss', 'Gloss', 0], ['matte', 'Matte', 300], ['metal', 'Metallic', 500], ['pearl', 'Pearl', 800], ['chrome', 'Chrome', 1500]]],
  ['rims',    'Rims',         [['stock', 'Stock', 0], ['black', 'Black', 300], ['white', 'White', 300], ['bronze', 'Bronze', 500], ['gold', 'Gold', 600], ['neon', 'Neon', 900]]],
  ['spoiler', 'Spoiler',      [['stock', 'Stock', 0], ['duck', 'Ducktail', 400], ['gt', 'GT wing', 900], ['swan', 'Swan neck', 1200]]],
  ['kit',     'Bumpers & kit',[['stock', 'Stock', 0], ['street', 'Street lip + skirts', 600], ['wide', 'Wide body', 1400]]],
  ['head',    'Headlights',   [['stock', 'Stock', 0], ['warm', 'Halogen', 100], ['cool', 'Xenon', 300], ['blue', 'Ice blue', 400], ['yellow', 'Yellow', 300]]],
  ['tail',    'Tail lights',  [['red', 'Red', 0], ['smoke', 'Smoked', 300], ['neon', 'Neon red', 500]]],
  ['tint',    'Window tint',  [['none', 'None', 0], ['light', 'Light', 200], ['dark', 'Limo', 400]]],
  ['glow',    'Underglow',    [['none', 'None', 0], ['blue', 'Blue', 600], ['pink', 'Pink', 600], ['green', 'Green', 600], ['purple', 'Purple', 600], ['red', 'Red', 600]]],
  ['exhaust', 'Exhaust',      [['stock', 'Stock', 0], ['sport', 'Sport dual', 500], ['straight', 'Straight pipe', 900]]],
  ['sticker', 'Stickers',     [['none', 'None', 0], ['num', 'Race number', 200], ['stripe', 'Side stripe', 300], ['drift', 'DRIFT', 300], ['sakura', 'Sakura', 400], ['flame', 'Flames', 500]]]
];
export const partDefault = () => Object.fromEntries(PARTS.map(([k, , o]) => [k, o[0][0]]));
// compact form for the network: one option index per part, e.g. "0.2.1.0.0.0.2.1.2.3"
export const encodeParts = cu => PARTS.map(([k, , o]) => Math.max(0, o.findIndex(x => x[0] === (cu || {})[k]))).join('.');
export const decodeParts = s => { const d = partDefault(); String(s || '').split('.').forEach((v, i) => { const p = PARTS[i]; if (p && p[2][+v]) d[p[0]] = p[2][+v][0]; }); return d; };
const GLOW = {blue:0x2a8cff, pink:0xff3fb0, green:0x2aff8a, purple:0x9a4aff, red:0xff2a2a};
const RIM = {black:[0x1a1a1e, 0], white:[0xf2f2f2, 0], bronze:[0xa8743a, 0], gold:[0xe8b830, 0], neon:[0x3fe0ff, 0x1a8aa8]};
const HEAD = {warm:0xffd9a0, cool:0xe4eeff, blue:0xa8d4ff, yellow:0xffd040};
// cars taken out of the garage (they all shared one model); saves that owned them are refunded at these prices
export const RETIRED = {kumo: 0, kaze: 2500, shiro: 3500, miku: 4000, raijin: 5000, hana: 6500, bandit: 7000, zenith: 8000, tora: 9000, raiden: 10000, tenpu: 11000, arashi: 12000, oni: 15000, yami: 18000};

export const PAINTS = [0xe9e9f2, 0x16161c, 0x60656f, 0xe0282a, 0xf08a1c, 0xf2c21c, 0xb8e03a, 0x3cb05a, 0x2fb7c9, 0x2a7ae0, 0x2440b0, 0x7a3cc8, 0xd24aa8, 0xff8ac0];

export const UPGRADES = [
  {key:'engine', name:'Engine',    stat:'power', desc:'Top speed'},
  {key:'turbo',  name:'Turbo',     stat:'accel', desc:'Acceleration'},
  {key:'tires',  name:'Tyres',     stat:'grip',  desc:'Grip and control'},
  {key:'angle',  name:'Angle kit', stat:'angle', desc:'Drift angle and rotation'}
];
export const MAX_LVL = 5;
export const upgradeCost = (car, lvl) => Math.round((lvl + 1)*500*(1 + car.price/12000)/50)*50;
export function carStats(car, up){
  const u = up || {}, s = {};
  for (const g of UPGRADES) s[g.stat] = car.stats[g.stat] + (u[g.key] || 0)*0.6;
  return s;
}

// ---------- helpers ----------
const lerpKeys = (keys, z) => {
  if (z <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++){ const a = keys[i], b = keys[i + 1]; if (z <= b[0]){ const t = (z - a[0])/(b[0] - a[0]); const s = t*t*(3 - 2*t); return a[1] + (b[1] - a[1])*(0.35*t + 0.65*s); } }
  return keys[keys.length - 1][1];
};
const UP = new THREE.Vector3(0, 1, 0);
// ---------- shared detail textures ----------
const DT = {};
function canvasT(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function detailTex(){
  if (DT.tread) return DT;
  // tyre tread: two circumferential grooves and angled sipes (u runs around the tyre)
  DT.tread = canvasT(512, 64, (g, w, h) => { g.fillStyle = '#26262b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0c0c0e'; g.fillRect(0, h*0.3, w, 4); g.fillRect(0, h*0.66, w, 4);
    g.strokeStyle = '#111114'; g.lineWidth = 3; for (let x = 0; x < w + 20; x += 14){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 8, h*0.3); g.moveTo(x - 4, h*0.34); g.lineTo(x + 4, h*0.66); g.moveTo(x, h*0.7); g.lineTo(x - 8, h); g.stroke(); } });
  // sidewall lettering around the tyre
  DT.wall = canvasT(512, 512, (g, w, h) => { g.fillStyle = '#1a1a1e'; g.fillRect(0, 0, w, h);
    g.translate(w/2, h/2); g.fillStyle = '#a9abb3'; g.font = 'bold 30px Rubik, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = 'NIGHT DRIFT  ·  SPORT 265/35 R18  ·  NIGHT DRIFT  ·  SPORT 265/35 R18  ·  ';
    for (let i = 0; i < txt.length; i++){ g.save(); g.rotate(i/txt.length*Math.PI*2); g.fillText(txt[i], 0, -h*0.4); g.restore(); } });
  return DT;
}
function plateTex(){
  const n = 'ND ' + String(Math.floor(Math.random()*9000) + 1000);
  return canvasT(256, 64, (g, w, h) => { g.fillStyle = '#f0f0e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1e'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#16161a'; g.font = 'bold 40px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w/2, h/2 + 2); });
}
function beam(a, b, t, mat, parent){ // box spanning point a → b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(t, L, t), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.castShadow = true; parent.add(m); return m;
}
const box = (w, h, d, mat, x, y, z, parent, rx, ry, rz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; parent.add(m); return m; };
const disc = (r, h, seg, mat, parent) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.rotateX(Math.PI/2); const m = new THREE.Mesh(g, mat); parent.add(m); return m; };
const cylX = (r, h, seg, mat, parent) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.rotateZ(Math.PI/2); const m = new THREE.Mesh(g, mat); parent.add(m); return m; };

// loft: rings of 2D points along z → smooth closed mesh with end caps
function loft(zs, ringAt, colorAt, groupOf){
  const pos = [], col = [], idx = [[], []], n = ringAt(zs[0]).length, c = new THREE.Color();
  const rings = zs.map(z => ringAt(z));
  rings.forEach((r, i) => r.forEach(([x, y]) => { pos.push(x, y, zs[i]); colorAt(c, x, y, zs[i]); col.push(c.r, c.g, c.b); }));
  for (let i = 0; i < zs.length - 1; i++) for (let k = 0; k < n; k++){
    const a = i*n + k, b = i*n + (k + 1) % n, cc = (i + 1)*n + k, d = (i + 1)*n + (k + 1) % n;
    const g = groupOf ? groupOf(k, (zs[i] + zs[i + 1])/2) : 0;
    idx[g].push(a, cc, b, b, cc, d);
  }
  // end caps with their own vertices (crisp edge)
  const cap = (ri, flip) => {
    const r = rings[ri], z = zs[ri], start = pos.length/3; let cx = 0, cy = 0;
    r.forEach(([x, y]) => { cx += x; cy += y; }); cx /= n; cy /= n;
    pos.push(cx, cy, z); colorAt(c, cx, cy, z); col.push(c.r, c.g, c.b);
    r.forEach(([x, y]) => { pos.push(x, y, z); colorAt(c, x, y, z); col.push(c.r, c.g, c.b); });
    for (let k = 0; k < n; k++){ const p = start + 1 + k, q = start + 1 + (k + 1) % n; if (flip) idx[0].push(start, q, p); else idx[0].push(start, p, q); }
  };
  cap(0, false); cap(zs.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx[0].concat(idx[1]));
  g.addGroup(0, idx[0].length, 0); if (idx[1].length) g.addGroup(idx[0].length, idx[1].length, 1);
  g.computeVertexNormals();
  return g;
}

// ---------- build a car ----------
export function buildCar(def, color, hi, parts){
  const M = (def.model && MODELS[def.model]) || MODEL;
  if (M) return buildFromModel(M, color, hi, def, parts);
  makeTextures();
  const S = SHAPES[def.shape];
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const top = z => lerpKeys(S.top, z), wid = z => lerpKeys(S.width, z);
  const cab = S.cabin, cabRear = cab[0][0], cabFront = cab[cab.length - 1][0], roofA = cab[1][0], roofB = cab[2][0];
  const paintC = new THREE.Color(color), accC = new THREE.Color(def.accent);

  // restrained paint: clear-coat highlight, darker trim, reflective tinted glass
  // automotive paint: metallic base coat under a glossy clear coat that mirrors the surroundings
  const mk = (o) => hi ? new THREE.MeshPhysicalMaterial(Object.assign({metalness:0.38, roughness:0.36, clearcoat:1, clearcoatRoughness:0.045, envMapIntensity:1.0}, o))
                       : new THREE.MeshStandardMaterial(Object.assign({metalness:0.3, roughness:0.32, envMapIntensity:0.9}, o));
  const paint = mk({color:0xffffff, vertexColors:true});
  const paintSolid = mk({color});
  const accent = mk({color:def.accent});
  const dark = new THREE.MeshStandardMaterial({color:0x0c0c10, roughness:0.75, metalness:0.05});
  const trim = new THREE.MeshStandardMaterial({color:0x131317, roughness:0.5, metalness:0.35});
  const seam = new THREE.MeshBasicMaterial({color:0x050507});
  const glass = hi ? new THREE.MeshPhysicalMaterial({color:0x0d1119, roughness:0.05, metalness:0.6, clearcoat:1, clearcoatRoughness:0.05, envMapIntensity:0.75, side:THREE.DoubleSide})
                   : new THREE.MeshStandardMaterial({color:0x0d1119, roughness:0.06, metalness:0.65, envMapIntensity:0.7, side:THREE.DoubleSide});
  const chrome = new THREE.MeshStandardMaterial({color:0xd8dbe2, roughness:0.18, metalness:1, envMapIntensity:0.8});
  const head = new THREE.MeshStandardMaterial({color:0xfff6dc, emissive:0xfff2cc, emissiveIntensity:2.4});
  const lensDark = new THREE.MeshStandardMaterial({color:0x1a1c22, roughness:0.15, metalness:0.7, envMapIntensity:0.8});
  const tail = new THREE.MeshStandardMaterial({color:0xff2a2a, emissive:0xff1a1a, emissiveIntensity:1.6});
  const tailHouse = new THREE.MeshStandardMaterial({color:0x3a0608, roughness:0.2, metalness:0.3});
  const amber = new THREE.MeshStandardMaterial({color:0xff9a2a, emissive:0xff7a10, emissiveIntensity:0.8});

  // livery decides which body vertices take the accent colour
  const L = def.livery;
  const liv = (x, y, z) => {
    const w = wid(z), t = top(z), ax = Math.abs(x), onTop = y > t - 0.07;
    if (L === 'stripe') return ax > w*0.84 && y > 0.6 && y < 0.74;
    if (L === 'panda')  return y < 0.62 || (z > cabFront && onTop);
    if (L === 'hood')   return z > cabFront + 0.05 && onTop && ax < w*0.88;
    if (L === 'wide')   return (z > cabFront + 0.05 && onTop && ax < w*0.85) || (ax > w*0.8 && y > 0.5 && y < 0.76 && z > -1.0 && z < 0.85);
    if (L === 'swoosh') return (y < 0.58 && ax > w*0.82 && z > -1.9) || (onTop && ax > w*0.5 && z > cabFront + 0.1) || (onTop && ax > w*0.55 && z < cabRear - 0.1);
    if (L === 'center') return onTop && ax > 0.08 && ax < 0.32;
    return false;
  };

  // ----- lower body with shaped wheel arches (fenders bulge over bigger wheels) -----
  const WR = 0.45, WW = 0.34, AR = 0.55, AY = 0.31;          // wheel radius/width, arch radius/centre height
  const wbs = [S.wb, -S.wb];
  const archAt = z => { let y = 0; for (const c of wbs){ const d = z - c; if (Math.abs(d) < AR) y = Math.max(y, AY + Math.sqrt(AR*AR - d*d)); } return y; };
  const y0At = z => Math.max(0.3 + (z > S.front - 0.35 ? (z - (S.front - 0.35))*0.4 : 0) + (z < S.rear + 0.3 ? ((S.rear + 0.3) - z)*0.3 : 0), archAt(z));
  const topB = z => Math.max(top(z), archAt(z) + 0.09);       // fender line rises over the arch
  const FR = [[0, 0.86], [0.12, 0.97], [0.3, 1], [0.5, 1], [0.68, 0.99], [0.84, 0.94]];
  const ringBody = z => {
    const w = wid(z), y0 = y0At(z), y1 = Math.max(topB(z), y0 + 0.06), h = y1 - y0, l = [];
    FR.forEach(([f, k]) => l.push([-w*k, y0 + h*f]));
    l.push([-w*0.8, y1], [-w*0.45, y1 + 0.015], [-w*0.15, y1 + 0.02]);
    return l.concat(l.slice().reverse().map(([x, y]) => [-x, y]));
  };
  const zs = []; for (let z = S.rear; z < S.front; z += 0.05) zs.push(z); zs.push(S.front);
  const bodyMesh = new THREE.Mesh(loft(zs, ringBody, (c, x, y, z) => c.copy(liv(x, y, z) ? accC : paintC)), paint);
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true; body.add(bodyMesh);
  box(wid(0)*2 - 0.55, 0.5, (S.front - S.rear) - 0.6, dark, 0, 0.55, (S.front + S.rear)/2, body);   // dark wheel wells / floor
  // arch liners: dark half-rings that make the wheel openings read clearly
  wbs.forEach(cz => [-1, 1].forEach(s => {
    const g = new THREE.CylinderGeometry(AR - 0.02, AR - 0.02, 0.3, 20, 1, true, 0, Math.PI); g.rotateZ(Math.PI/2);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:0x08080a, roughness:0.9, side:THREE.DoubleSide})); m.position.set(s*(wid(cz) - 0.2), AY, cz); body.add(m);
  }));

  // ----- cabin shell (body colour) with separate glass panels framed by it -----
  const soft = L === 'softtop';
  const roofC = soft ? new THREE.Color(0x1b1b20) : (L === 'hood' || L === 'wide' || def.roofAccent) ? accC : paintC;
  const cabP = z => { const yb = top(z) - 0.02, yt = Math.max(lerpKeys(cab, z), yb + 0.03), wb = wid(z)*0.86; return {yb, yt, wb, wt:wb*(soft ? 0.8 : 0.74)}; };
  const ringCab = z => { const {yb, yt, wb, wt} = cabP(z);
    const l = [[-wb, yb], [-(wb*0.6 + wt*0.4), yb + (yt - yb)*0.55], [-wt, yt - 0.03], [-wt*0.55, yt]];
    return l.concat(l.slice().reverse().map(([x, y]) => [-x, y])); };
  const czs = []; for (let z = cabRear; z < cabFront; z += 0.04) czs.push(z); czs.push(cabFront);
  const shellMat = soft ? new THREE.MeshStandardMaterial({color:0x1b1b20, roughness:0.95}) : mk({color:0xffffff, vertexColors:true});
  const shell = new THREE.Mesh(loft(czs, ringCab, (c, x, y) => c.copy(y > cabP(0).yb + 0.25 && Math.abs(x) < cabP(0).wt ? roofC : (soft ? roofC : paintC))), shellMat);
  shell.castShadow = true; body.add(shell);
  // side x of the cabin at height y (piecewise along the ring's side)
  const sideX = (z, y) => { const {yb, yt, wb, wt} = cabP(z), y1 = yb + (yt - yb)*0.55, x1 = wb*0.6 + wt*0.4, y2 = yt - 0.03;
    return y <= y1 ? wb + (x1 - wb)*((y - yb)/((y1 - yb) || 1)) : x1 + (wt - x1)*Math.min(1, (y - y1)/((y2 - y1) || 1)); };
  const topY = (z, x) => { const {yt, wt} = cabP(z), ax = Math.abs(x); return ax <= wt*0.55 ? yt : yt - 0.03*((ax - wt*0.55)/(wt*0.45)); };
  const panel = (pts, rows) => {   // rows of points → strip mesh
    const pos = [], idx = []; const n = rows[0].length;
    rows.forEach(r => r.forEach(p => pos.push(...p)));
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n - 1; k++){ const a = i*n + k, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, glass); body.add(m); return m;
  };
  const zB = S.doors4 ? (roofA + roofB)/2 - 0.05 : roofA + (roofB - roofA)*0.45;
  const zC = S.doors4 ? roofA + 0.18 : null;
  // side windows (split by the B pillar, and the C pillar on 4-door cars)
  [-1, 1].forEach(s => {
    const cuts = [[cabRear + 0.12, zC ?? zB - 0.05], ...(zC ? [[zC + 0.09, zB - 0.05]] : []), [zB + 0.06, cabFront - 0.1]];
    for (const [za, zb] of cuts){
      const rows = [];
      for (let z = za; z <= zb + 1e-6; z += Math.min(0.05, (zb - za)/2)){
        const {yb, yt} = cabP(z), lo = yb + 0.06, hiY = yt - 0.075, kink = yb + (yt - yb)*0.55;
        if (hiY - lo < 0.04) continue;
        // follow the cabin side exactly: bottom, the bend in the side, top
        const ys = [lo, Math.min(hiY - 0.01, Math.max(lo + 0.01, kink)), hiY];
        rows.push(ys.map(y => [s*(sideX(z, y) + 0.014), y, z]));
      }
      if (rows.length > 1) panel(null, rows);
    }
  });
  // windshield and rear window across the top of the cabin, inset from the pillars
  const across = [-0.84, -0.45, 0, 0.45, 0.84];
  const topRows = (za, zb) => { const rows = []; for (let z = za; z <= zb + 1e-6; z += 0.04){ const {wt} = cabP(z); rows.push(across.map(f => [f*wt, topY(z, f*wt) + 0.012, z])); } return rows; };
  if (!soft || true) panel(null, topRows(roofB + 0.02, cabFront - 0.07));
  if (!soft) panel(null, topRows(cabRear + 0.06, roofA - 0.02));
  if (soft){ // roadster: windshield frame in body colour
    const {wt} = cabP(cabFront - 0.05); box(wt*2 + 0.1, 0.04, 0.05, paintSolid, 0, cabP(roofB).yt - 0.02, roofB, body);
  }

  // ----- mirrors, door handles, panel gaps -----
  const surfX = (z, y) => { const w = wid(z), y0 = y0At(z), h = Math.max(topB(z), y0 + 0.06) - y0, f = (y - y0)/h; return w*(f < 0.12 ? 0.86 + f : f < 0.68 ? 1 : f < 0.84 ? 0.99 - (f - 0.68)*0.3 : 0.94); };
  [-1, 1].forEach(s => {
    const mz = cabFront - 0.2, my = top(mz) + 0.13, mx = cabP(mz).wb + 0.02;
    beam([s*mx, my - 0.1, mz], [s*(mx + 0.13), my, mz - 0.02], 0.04, trim, body);
    const hous = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), L === 'wide' || L === 'hood' ? accent : paintSolid); hous.scale.set(0.09, 0.07, 0.11); hous.position.set(s*(mx + 0.17), my, mz - 0.02); hous.castShadow = true; body.add(hous);
    const mg = new THREE.Mesh(new THREE.CircleGeometry(0.065, 12), glass); mg.scale.set(1.1, 0.85, 1); mg.position.set(s*(mx + 0.17), my, mz - 0.13); mg.rotation.y = Math.PI; body.add(mg);
    // door handle at the rear of the front door
    const hz = zB + 0.18, hy = top(hz) - 0.13;
    box(0.025, 0.035, 0.15, trim, s*(surfX(hz, hy) + 0.01), hy, hz, body);
    if (S.doors4){ const hz2 = zC + 0.16; box(0.025, 0.035, 0.14, trim, s*(surfX(hz2, top(hz2) - 0.13) + 0.01), top(hz2) - 0.13, hz2, body); }
    // door seams
    const seams = [Math.min(cabFront + 0.02, S.wb - AR - 0.05), zB - 0.01]; if (S.doors4) seams.push(zC - 0.01);
    seams.forEach(z => { const a = y0At(z) + 0.08, b = topB(z) - 0.03; if (b - a < 0.1) return;
      for (let k = 0; k < 4; k++){ const y1 = a + (b - a)*k/4, y2 = a + (b - a)*(k + 1)/4;
        beam([s*(surfX(z, y1) + 0.004), y1, z], [s*(surfX(z, y2) + 0.004), y2, z], 0.012, seam, body).castShadow = false; } });
  });
  const slope = z => -Math.atan2(top(z + 0.1) - top(z - 0.1), 0.2);
  // hood and trunk shut lines
  [[cabFront + 0.12, 0.78], [S.front - 0.42, 0.8], [cabRear - 0.1, 0.8], [S.rear + 0.22, 0.82]].forEach(([z, k]) => {
    if (z <= S.rear + 0.1 || z >= S.front - 0.1) return;
    const m = box(wid(z)*2*k, 0.006, 0.014, seam, 0, top(z) + 0.022, z, body, slope(z)); m.castShadow = false; });

  // ----- hood details -----
  const onHood = (w, h, d, mat, x, z, lift) => box(w, h, d, mat, x, top(z) + (lift || 0) + h/2 - 0.01, z, body, slope(z));
  const hz = cabFront + 0.45;
  if (def.hood === 'vents') [-0.3, 0.3].forEach(x => { onHood(0.32, 0.03, 0.4, trim, x, hz + 0.2); });
  if (def.hood === 'vent2'){ onHood(0.7, 0.04, 0.42, trim, 0, hz + 0.05); [-0.6, 0.6].forEach(x => onHood(0.18, 0.03, 0.3, trim, x, hz + 0.3)); }
  if (def.hood === 'scoop'){ const sc = onHood(0.66, 0.12, 0.5, paintSolid, 0, hz, 0.02); box(0.5, 0.07, 0.04, dark, 0, sc.position.y + 0.01, hz + 0.25, body); }
  if (def.hood === 'bulge') onHood(0.6, 0.06, 1.0, L === 'center' ? accent : paintSolid, 0, hz + 0.15, 0.01);

  // ----- front: bumper, grille with slats, splitter, shaped headlights -----
  const fz = S.front, fw = wid(fz - 0.15), gz = fz - 0.06, gy0 = y0At(gz), gy1 = topB(gz);
  box(fw*2 - 0.1, 0.05, 0.36, trim, 0, 0.3, fz - 0.12, body);                                       // splitter
  const gh = Math.max(0.08, (gy1 - gy0)*0.45), gyc = gy0 + (gy1 - gy0)*0.42;
  box(fw*1.05, gh, 0.08, dark, 0, gyc, gz + 0.02, body);                                            // grille opening
  for (let k = 1; k <= 2; k++) box(fw*1.0, 0.012, 0.03, trim, 0, gyc - gh/2 + gh*k/3, gz + 0.06, body);   // slats
  if (def.shape !== 'hatch') [-1, 1].forEach(s => box(0.24, 0.08, 0.06, dark, s*fw*0.74, 0.39, fz - 0.03, body));
  const lz = fz - 0.3, lw = wid(lz);
  const shapeGeo = (pts, depth) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth, bevelEnabled:true, bevelThickness:0.006, bevelSize:0.006, bevelSegments:1}); return g; };
  const ellipse = (rx, ry, n) => Array.from({length:n}, (_, i) => [Math.cos(i/n*Math.PI*2)*rx, Math.sin(i/n*Math.PI*2)*ry]);
  // lay a flat 2D lens on the hood surface (x across, second coordinate along the car)
  const hoodLens = (pts, mat, x, z, mirror, sweep, lift) => { const g = shapeGeo(pts, 0.02); g.rotateX(-Math.PI/2); const m = new THREE.Mesh(g, mat);
    m.position.set(x, top(z) + (lift || 0.005), z); m.rotation.set(slope(z), mirror*(sweep || 0), 0); m.scale.x = mirror; body.add(m); return m; };
  const headPts = {
    slim:[[-0.27, 0.04], [0.26, 0.09], [0.27, -0.0], [0.08, -0.07], [-0.27, -0.03]],
    oval:ellipse(0.2, 0.1, 16),
    square:[[-0.19, -0.08], [0.19, -0.08], [0.19, 0.08], [-0.19, 0.08]]
  };
  [-1, 1].forEach(s => {
    const X = s*lw*0.6;
    if (def.lights === 'slim' || def.lights === 'oval'){
      const pts = headPts[def.lights];
      hoodLens(pts.map(([a, b]) => [a*1.12, b*1.25]), lensDark, X, lz, s, 0.28, 0.0);
      hoodLens(pts, head, X, lz, s, 0.28, 0.02);
    }
    if (def.lights === 'square'){ box(0.42, 0.2, 0.05, lensDark, s*fw*0.6, topB(fz) - 0.17, fz + 0.005, body); box(0.36, 0.15, 0.05, head, s*fw*0.6, topB(fz) - 0.17, fz + 0.02, body); }
    if (def.lights === 'round'){ const l = disc(0.12, 0.05, 16, head, body); l.position.set(s*fw*0.62, 0.68, fz + 0.01); const r = disc(0.15, 0.03, 16, chrome, body); r.position.set(s*fw*0.62, 0.68, fz); }
    if (def.lights === 'twin'){ hoodLens(ellipse(0.24, 0.09, 16), lensDark, X, lz, s, 0.2, 0.0); [-0.1, 0.1].forEach(o => { const l = hoodLens(ellipse(0.075, 0.06, 14), head, X + s*o, lz, 1, 0, 0.02); }); }
    if (def.lights === 'popup'){ onHood(0.4, 0.035, 0.34, L === 'hood' ? accent : paintSolid, X, lz - 0.1, 0.006); box(0.34, 0.06, 0.05, lensDark, s*fw*0.6, 0.46, fz + 0.005, body); box(0.28, 0.04, 0.05, head, s*fw*0.6, 0.46, fz + 0.02, body); }
    box(0.12, 0.05, 0.05, amber, s*fw*0.86, 0.4, fz - 0.06, body, 0, -s*0.4);              // indicators
  });

  // ----- rear: shaped tail lights in dark housings, plate, diffuser, exhausts -----
  const rz = S.rear - 0.02, rw = wid(S.rear + 0.05), ty = topB(S.rear + 0.05) - 0.13;
  const rearShape = (pts, mat, x, y, depth, mirror) => { const g = shapeGeo(pts, depth || 0.025); const m = new THREE.Mesh(g, mat); m.position.set(x, y, rz); m.rotation.y = Math.PI; m.scale.x = mirror || 1; body.add(m); return m; };
  const T = def.tails;
  [-1, 1].forEach(s => {
    const X = s*rw*0.58;
    if (T === 'slim'){ rearShape([[-0.3, -0.06], [0.28, -0.04], [0.3, 0.05], [-0.26, 0.06]], tailHouse, X, ty, 0.02, s); rearShape([[-0.27, -0.035], [0.25, -0.02], [0.27, 0.03], [-0.23, 0.035]], tail, X, ty, 0.035, s); }
    if (T === 'boom'){ rearShape([[-0.3, 0.06], [0.0, 0.0], [0.3, 0.06], [0.3, -0.02], [0.0, -0.08], [-0.3, -0.02]], tail, X, ty, 0.03, s); }
    if (T === 'wide'){ rearShape([[-0.32, -0.1], [0.32, -0.1], [0.32, 0.1], [-0.32, 0.1]], tailHouse, s*rw*0.55, ty - 0.03, 0.02); rearShape([[-0.3, -0.01], [0.3, -0.01], [0.3, 0.08], [-0.3, 0.08]], tail, s*rw*0.55, ty - 0.03, 0.035); rearShape([[-0.3, -0.08], [0.3, -0.08], [0.3, -0.03], [-0.3, -0.03]], amber, s*rw*0.55, ty - 0.03, 0.035); }
    if (T === 'bar') rearShape([[-0.3, -0.06], [0.3, -0.06], [0.3, 0.06], [-0.3, 0.06]], tail, s*rw*0.55, ty, 0.03);
    if (T === 'tri') rearShape([[-0.28, -0.05], [0.3, -0.07], [0.22, 0.07], [-0.2, 0.06]], tail, X, ty, 0.03, s);
    if (T === 'oval'){ rearShape(ellipse(0.28, 0.12, 18), tailHouse, X, ty, 0.02); rearShape(ellipse(0.24, 0.09, 18), tail, X, ty, 0.035); }
    const dots = T === 'round2' ? [0.62] : T === 'round3' ? [0.42, 0.58, 0.74] : T === 'round4' ? [0.45, 0.72] : [];
    dots.forEach(k => { const r = T === 'round3' ? 0.07 : 0.11; rearShape(ellipse(r + 0.025, r + 0.025, 18), tailHouse, s*rw*k, ty, 0.02); rearShape(ellipse(r, r, 18), tail, s*rw*k, ty, 0.035); });
  });
  if (T === 'strip'){ rearShape([[-rw*0.92, -0.06], [rw*0.92, -0.06], [rw*0.92, 0.06], [-rw*0.92, 0.06]], tailHouse, 0, ty, 0.02); rearShape([[-rw*0.9, -0.035], [rw*0.9, -0.035], [rw*0.9, 0.035], [-rw*0.9, 0.035]], tail, 0, ty, 0.035); }
  const pm = new THREE.MeshStandardMaterial({map:plateTex(), roughness:0.5, metalness:0.2});
  const plateR = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), pm); plateR.position.set(0, 0.56, S.rear - 0.035); plateR.rotation.y = Math.PI; body.add(plateR);
  box(0.56, 0.16, 0.02, trim, 0, 0.56, S.rear - 0.02, body);
  const plateF = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.115), pm); plateF.position.set(0, Math.max(0.36, y0At(S.front - 0.02) + 0.02), S.front + 0.035); body.add(plateF);
  box(rw*1.5, 0.12, 0.3, trim, 0, 0.33, S.rear + 0.14, body);                                     // diffuser
  for (let k = -2; k <= 2; k++) box(0.02, 0.1, 0.28, dark, k*0.2, 0.31, S.rear + 0.14, body);      // diffuser fins
  const ex = def.shape === 'muscle' ? [-0.55, 0.55] : def.shape === 'boxcoupe' ? [-0.62, -0.42, 0.42, 0.62] : [-0.55, 0.55];
  ex.forEach(x => { const e = disc(0.075, 0.3, 14, chrome, body); e.position.set(x, 0.34, S.rear - 0.04); const i = disc(0.055, 0.31, 12, dark, body); i.position.copy(e.position); });
  [-1, 1].forEach(s => box(0.12, 0.12, S.wb*2 - 2*AR - 0.05, trim, s*(wid(0) - 0.02), 0.34, 0, body));     // side skirts
  if (L === 'wide') [-1, 1].forEach(s => box(0.05, 0.16, 0.5, dark, s*(wid(0.2) + 0.005), 0.64, 0.2, body));

  // ----- wings: sturdy mounts with base plates on the trunk, wing level and centred on them -----
  const wz = S.rear + 0.34, wt = topB(wz), ww = Math.min(rw*2 + 0.15, 2.05);
  const wingMat = def.livery === 'hood' || def.livery === 'wide' || def.wing === 'swan' ? trim : paintSolid;
  const mount = (x, yTop, mat, thick) => {   // base plate + upright from the trunk surface to the wing
    box(0.2, 0.03, 0.26, mat, x, wt + 0.005, wz, body, slope(wz));
    box(thick || 0.1, yTop - wt, 0.16, mat, x, (yTop + wt)/2, wz, body);
  };
  if (def.wing === 'swan'){
    const wy = wt + 0.42;
    box(ww, 0.05, 0.44, wingMat, 0, wy, wz - 0.02, body, -0.06);
    box(ww - 0.1, 0.03, 0.12, wingMat, 0, wy + 0.06, wz - 0.18, body, -0.5);                        // gurney flap
    [-1, 1].forEach(s => { box(0.045, 0.3, 0.58, trim, s*ww/2, wy - 0.02, wz - 0.03, body);          // endplates
      mount(s*0.5, wy + 0.06, trim, 0.06); box(0.06, 0.06, 0.2, trim, s*0.5, wy + 0.05, wz - 0.06, body); });   // swan neck hooks over the top
  }
  if (def.wing === 'low' || def.wing === 'tall'){
    const tall = def.wing === 'tall', wy = wt + (tall ? 0.34 : 0.2), m = tall ? paintSolid : wingMat;
    box(ww - 0.2, 0.06, 0.38, m, 0, wy, wz, body, -0.1);
    [-1, 1].forEach(s => { mount(s*(ww/2 - 0.3), wy - 0.02, m, 0.09); box(0.045, 0.18, 0.42, m, s*(ww/2 - 0.1), wy + 0.02, wz, body); });
  }
  if (def.wing === 'hoop'){
    const wy = wt + 0.28;
    box(ww - 0.3, 0.06, 0.3, paintSolid, 0, wy, wz - 0.02, body, -0.06);
    [-1, 1].forEach(s => { const x = s*(ww/2 - 0.2); box(0.12, wy - wt + 0.03, 0.34, paintSolid, x, (wy + wt)/2, wz, body); });
  }
  if (def.wing === 'duck') box(rw*2 - 0.25, 0.06, 0.26, paintSolid, 0, topB(S.rear + 0.15) + 0.05, S.rear + 0.15, body, 0.35);
  if (def.wing === 'lip') box(wid(cabRear)*1.4, 0.05, 0.3, trim, 0, lerpKeys(cab, roofA) + 0.02, roofA - 0.12, body, 0.12);

  // ----- wheels: thicker tyres, deeper rims, brake disc and caliper; seated in the arches -----
  const wheels = [], spins = [];
  const seg = hi ? 26 : 16;
  const tyreG = new THREE.CylinderGeometry(WR, WR, WW, seg, 1, true); tyreG.rotateZ(Math.PI/2);
  // rounded sidewall: a lathe profile from rim edge out to the tread shoulder
  const swPts = [new THREE.Vector2(0.3, 0), new THREE.Vector2(0.36, 0.012), new THREE.Vector2(0.42, 0.01), new THREE.Vector2(WR, -0.02)];
  const wallG = new THREE.LatheGeometry(swPts, seg); wallG.rotateZ(-Math.PI/2);
  const D = detailTex();
  const tyreM = new THREE.MeshStandardMaterial({color:0x141417, roughness:0.88, side:THREE.DoubleSide});
  const treadM = new THREE.MeshStandardMaterial({map:D.tread, roughness:0.92, side:THREE.DoubleSide});
  const letterM = new THREE.MeshStandardMaterial({map:D.wall, roughness:0.85, transparent:false});
  const letterG = new THREE.RingGeometry(0.315, 0.44, seg*2);
  const rimM = new THREE.MeshStandardMaterial({color:def.rimC, roughness:0.25, metalness:0.9, envMapIntensity:0.8, side:THREE.DoubleSide});
  const lipG = new THREE.CylinderGeometry(0.305, 0.305, WW - 0.02, 22, 1, true); lipG.rotateZ(Math.PI/2);
  const faceG = new THREE.RingGeometry(0.27, 0.305, 22);
  const calM = new THREE.MeshStandardMaterial({color:0xd0262a, roughness:0.35, metalness:0.2});
  const discM = new THREE.MeshStandardMaterial({color:0x7a7c84, roughness:0.3, metalness:0.85});
  const spokes = def.rim === 'mesh' ? 14 : def.rim === 'ten' ? 10 : def.rim === 'six' ? 6 : 5;
  const spokeG = new THREE.BoxGeometry(0.035, 0.22, def.rim === 'mesh' ? 0.025 : def.rim === 'ten' ? 0.045 : 0.08);
  [[1, S.wb], [-1, S.wb], [1, -S.wb], [-1, -S.wb]].forEach(([s, z]) => {
    const x = s*(wid(z) - 0.16);
    const holder = new THREE.Group(); holder.position.set(x, WR, z); root.add(holder);
    const spin = new THREE.Group(); holder.add(spin);
    const tread = new THREE.Mesh(tyreG, treadM); tread.castShadow = true; spin.add(tread);
    const letters = new THREE.Mesh(letterG, letterM); letters.rotation.y = s*Math.PI/2; letters.position.x = s*(WW/2 + 0.016); spin.add(letters);
    const w1 = new THREE.Mesh(wallG, tyreM); w1.position.x = s*WW/2; w1.scale.x = s; spin.add(w1);
    const w2 = new THREE.Mesh(wallG, tyreM); w2.position.x = -s*WW/2; w2.scale.x = -s; spin.add(w2);
    spin.add(new THREE.Mesh(lipG, rimM));
    const face = new THREE.Mesh(faceG, rimM); face.rotation.y = s*Math.PI/2; face.position.x = s*(WW/2 - 0.005); spin.add(face);   // polished rim lip
    const barrel = cylX(0.3, 0.02, 20, dark, spin); barrel.position.x = -s*0.06;
    for (let k = 0; k < spokes; k++){
      const arm = new THREE.Group(); arm.rotation.x = k/spokes*Math.PI*2; arm.position.x = s*(WW/2 - 0.04); spin.add(arm);
      const sp = new THREE.Mesh(spokeG, rimM); sp.position.y = 0.17; sp.rotation.z = s*0.18; arm.add(sp);   // spokes dish outward
      if (def.rim === 'mesh'){ const sp2 = new THREE.Mesh(spokeG, rimM); sp2.position.y = 0.17; sp2.rotation.x = 0.5; arm.add(sp2); }
    }
    const hub = cylX(0.075, 0.08, 12, def.rim === 'mesh' ? rimM : chrome, spin); hub.position.x = s*(WW/2 - 0.05);
    for (let k = 0; k < 5; k++){ const n = cylX(0.012, 0.03, 6, chrome, spin); n.position.set(s*(WW/2 - 0.005), Math.cos(k*1.2566)*0.045, Math.sin(k*1.2566)*0.045); }   // lug nuts
    const bd = cylX(0.25, 0.028, 22, discM, holder); bd.position.x = s*0.02;
    const bh = cylX(0.09, 0.03, 12, dark, holder); bh.position.x = s*0.03;
    box(0.09, 0.2, 0.15, calM, s*0.06, 0.16, z > 0 ? -0.12 : 0.12, holder);
    wheels.push(holder); spins.push(spin);
  });

  // ----- lifelike details: window trim, wipers, third brake light, fog lights, side markers, antenna, fuel cap -----
  const trimC = def.shape === 'muscle' ? chrome : trim;
  [-1, 1].forEach(s => {
    // beltline trim under the side windows
    let prev = null;
    for (let z = cabRear + 0.1; z <= cabFront - 0.1; z += 0.12){
      const y = cabP(z).yb + 0.035, p = [s*(sideX(z, y) + 0.02), y, z];
      if (prev) beam(prev, p, 0.022, trimC, body).castShadow = false;
      prev = p;
    }
    // side marker on the front fender, fuel cap on the right rear fender
    const mz = S.wb + 0.62, my = topB(mz) - 0.12;
    box(0.02, 0.04, 0.1, amber, s*(surfX(mz, my) + 0.008), my, mz, body);
    if (s > 0){ const fzc = -S.wb - 0.62, fy = topB(fzc) - 0.14; const cap = disc(0.075, 0.012, 16, paintSolid, body); cap.rotation.y = Math.PI/2; cap.position.set(surfX(fzc, fy) + 0.008, fy, fzc);
      const ring = disc(0.08, 0.008, 16, seam, body); ring.rotation.y = Math.PI/2; ring.position.set(surfX(fzc, fy) + 0.004, fy, fzc); }
  });
  // wipers resting at the base of the windshield
  {
    const wz = cabFront - 0.13, {wt} = cabP(wz), wy = (x) => topY(wz, x) + 0.03;
    beam([-wt*0.78, wy(-wt*0.78), wz + 0.02], [-0.06, wy(-0.06), wz - 0.03], 0.018, dark, body);
    beam([0.08, wy(0.08), wz + 0.02], [wt*0.8, wy(wt*0.8), wz - 0.05], 0.018, dark, body);
  }
  // third brake light at the top of the rear window
  if (!soft){ const bz = roofA - 0.03; box(0.34, 0.025, 0.04, tail, 0, cabP(bz).yt + 0.018, bz, body); }
  // fog lights in the front bumper
  if (def.shape !== 'hatch') [-1, 1].forEach(s => { const f = disc(0.045, 0.03, 14, new THREE.MeshStandardMaterial({color:0xfff6dc, emissive:0xfff2cc, emissiveIntensity:0.7}), body); f.position.set(s*fw*0.74, 0.39, fz + 0.005); });
  // projector lenses inside the main headlights
  if (def.lights === 'slim' || def.lights === 'oval') [-1, 1].forEach(s => [-0.08, 0.08].forEach(o => {
    const pj = new THREE.Mesh(new THREE.CircleGeometry(0.035, 14), new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffffff, emissiveIntensity:3.5}));
    pj.rotation.x = -Math.PI/2 + slope(lz); pj.position.set(s*lw*0.6 + s*o, top(lz) + 0.05, lz); body.add(pj); }));
  // roof antenna on sedans and the hatch
  if (S.doors4 || def.shape === 'hatch'){ const az = roofA + 0.1; beam([0.25, cabP(az).yt, az], [0.25, cabP(az).yt + 0.38, az - 0.12], 0.012, dark, body); }

  // contact shadow and headlight beam on the road
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(wid(0)*2 + 1.3, S.front - S.rear + 1.2), new THREE.MeshBasicMaterial({map:TEX.blob, transparent:true, depthWrite:false}));
  blob.rotation.x = -Math.PI/2; blob.position.y = 0.055; root.add(blob);
  const lights = addLamps(root, def, S.front, wid(0), 0.62);

  return {root, body, wheels, spins, tail, paint, w:wheelInfo(MODEL), front:S.front, lights};
}

// the headlights' light on the road, low-poly: flat triangles in three bands (bright core, middle, faint edge),
// each band and each step down the road a little dimmer, every facet a slightly different shade.
// The bands sit side by side and never overlap, so nothing doubles up into stripes.
const beamCache = new Map();
function beamGeometry(lx){
  const key = Math.round(lx*20);
  if (beamCache.has(key)) return beamCache.get(key);
  const Z = [0, 1.4, 3.6, 7, 11, 15.5];                         // steps forward from the bumper (m)
  const fade = [1, 0.95, 0.8, 0.58, 0.34, 0.12];
  const tierW = [0.42, 0.74, 1], tierL = [0.52, 0.36, 0.2];    // band edges (share of the half-width) and brightness
  let seed = key*7919 + 13; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  // half-width at each step: starts just outside the lamps, opens to about 3.3 m
  const hw = Z.map(z => lx + 0.2 + 0.18*z + (z > 0 ? (rnd() - 0.5)*0.25 : 0));
  const pos = [], col = [], base = [1, 0.95, 0.83];
  const tri = (a, b, c, lvl) => { pos.push(...a, ...b, ...c); const k = lvl*(0.8 + rnd()*0.4); for (let v = 0; v < 3; v++) col.push(base[0]*k, base[1]*k, base[2]*k); };
  for (let s = 0; s < Z.length - 1; s++){
    const z0 = Z[s], z1 = Z[s + 1], f = (fade[s] + fade[s + 1])/2;
    for (let t = 0; t < 3; t++){
      const i0 = t ? tierW[t - 1] : 0, o0 = tierW[t];
      for (const side of t ? [-1, 1] : [1]){
        // a strip from inner edge to outer edge of this band (the core spans both sides)
        const a0 = t ? side*i0*hw[s] : -o0*hw[s], b0 = side*o0*hw[s], a1 = t ? side*i0*hw[s + 1] : -o0*hw[s + 1], b1 = side*o0*hw[s + 1];
        const A = [a0, 0, z0], B = [b0, 0, z0], C = [b1, 0, z1], D = [a1, 0, z1];
        const lvl = tierL[t]*f;
        if ((side > 0) === (t > 0) || !t){ tri(A, C, B, lvl); tri(A, D, C, lvl); } else { tri(A, B, C, lvl); tri(A, C, D, lvl); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  beamCache.set(key, g); return g;
}
// Light shafts in the air from one headlamp, low-poly: a four-sided cone from the lamp opening forward,
// cut into bands along its length that step down in brightness (flat, no smooth gradient).
// Two nested cones per lamp: a narrow bright core and a wide faint outer beam. The part below the road is hidden by the road.
const coneCache = new Map();
function coneGeometry(lx, lampY){
  const key = Math.round(lx*20) + ':' + Math.round(lampY*20);
  if (coneCache.has(key)) return coneCache.get(key);
  const pos = [], col = [];
  const cone = (spread, rise, len, lvl, toe) => {
    const Z = [0, 0.1, 0.24, 0.42, 0.64, 1].map(f => f*len), F = [1, 0.78, 0.56, 0.36, 0.18];
    // cross-section (half-width, top, bottom) at distance z: tiny at the lamp, opening forward
    const sec = z => { const t = z/len, hw = 0.12 + spread*t, cx = lx*(1 + toe*t);
      return [[cx - hw, lampY + 0.06 + rise*t], [cx + hw, lampY + 0.06 + rise*t], [cx + hw, lampY - 0.08 - (lampY + 1.2)*t], [cx - hw, lampY - 0.08 - (lampY + 1.2)*t]]; };
    for (let s = 0; s < Z.length - 1; s++){
      const a = sec(Z[s]), b = sec(Z[s + 1]), k = lvl*F[s];
      for (let e = 0; e < 4; e++){                       // top, right, bottom, left faces of this band
        const p0 = [...a[e], Z[s]], p1 = [...a[(e + 1) % 4], Z[s]], p2 = [...b[(e + 1) % 4], Z[s + 1]], p3 = [...b[e], Z[s + 1]];
        const v = [p0, p1, p2, p0, p2, p3].map(p => [p[0], p[1], p[2]]);
        const kk = k*(e === 2 ? 0.5 : 1);                 // underside dimmer (mostly hidden by the road anyway)
        v.forEach(p => { pos.push(...p); col.push(kk, kk, kk); });
      }
    }
  };
  cone(1.9, 0.45, 15, 0.5, 3.6);     // core, aimed a little outward so the two beams cross in front of the car
  cone(3.6, 1.0, 17, 0.2, 4.6);      // wide outer beam
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  coneCache.set(key, g); return g;
}
const coneMats = {};
// warm halogen for the older cars, cool xenon for the newer ones
export const LAMP = {warm:0xffd9a0, cool:0xe4eeff};
const beamMats = {}, glowMats = {};
// headlights: the beam on the road plus a glow at each lamp (what you see of a rival's lights). lights.set(false) turns both off.
function addLamps(root, def, front, half, lampY, cu){
  const col = (cu && HEAD[cu.head]) || LAMP[def.lamp] || LAMP.warm;
  if (!beamMats[col]) beamMats[col] = new THREE.MeshBasicMaterial({color:col, vertexColors:true, transparent:true, opacity:0.65, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide});
  if (!glowMats[col]) glowMats[col] = new THREE.SpriteMaterial({map:TEX.glow, color:col, transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false});
  const beam = new THREE.Mesh(beamGeometry(half*0.6), beamMats[col]); beam.position.set(0, 0.07, front - 0.05); beam.renderOrder = 1; root.add(beam);
  const glows = [-1, 1].map(s => { const g = new THREE.Sprite(glowMats[col]); g.position.set(s*half*0.66, lampY, front + 0.06); g.scale.setScalar(0.75); root.add(g); return g; });
  if (!coneMats[col]) coneMats[col] = new THREE.MeshBasicMaterial({color:col, vertexColors:true, transparent:true, opacity:0.4, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:true});
  const cones = [-1, 1].map(s => { const m = new THREE.Mesh(coneGeometry(s*half*0.66, lampY), coneMats[col]); m.position.z = front + 0.05; m.renderOrder = 2; root.add(m); return m; });
  // red tail-light glow at the back corners
  const ts = (cu && cu.tail) || 'red', tk = 'tail-' + ts;
  if (!glowMats[tk]) glowMats[tk] = new THREE.SpriteMaterial({map:TEX.glow, color:ts === 'smoke' ? 0x9a1a10 : ts === 'neon' ? 0xff1048 : 0xff2a1a, transparent:true, opacity:ts === 'smoke' ? 0.55 : 0.95, blending:THREE.AdditiveBlending, depthWrite:false});
  const tails = [-1, 1].map(s => { const g = new THREE.Sprite(glowMats[tk]); g.position.set(s*half*0.72, lampY + 0.08, -front - 0.04); g.scale.setScalar(ts === 'neon' ? 0.75 : 0.55); root.add(g); return g; });
  return {color:col, on:true, set(on){ this.on = on; beam.visible = on; [...glows, ...cones, ...tails].forEach(m => m.visible = on); }};
}
// ---------- imported 3D model (replaces the built-in bodies for every car when present) ----------
// Prepared once: turned to face +z, scaled to game size, wheels split out and centred so they can spin and steer.
let MODEL = null;
export const hasModel = () => !!MODEL;
// where the rear tyres touch the road (for smoke and skid marks) and how big the wheels are
export function wheelInfo(M = MODEL){
  if (!M || M.wheels.length < 4) return {x:0.86, z:-1.4, r:0.45};
  const rear = M.wheels[M.wheels.length - 1];
  return {x:Math.abs(rear.c.x), z:rear.c.z, r:rear.r};
}
// fetch a .glb; hosts that cannot serve .glb get the same file packed in a script (models/<name>-glb.js)
async function glbScene(name){
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  let buf = null;
  try { const r = await fetch('models/' + name + '.glb'); if (r.ok) buf = await r.arrayBuffer(); } catch(e){}
  if (!buf){
    const mod = await import('../models/' + name + '-glb.js');
    const bin = atob(mod.default); buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); buf = buf.buffer;
  }
  return new GLTFLoader().parseAsync(buf, '');
}
export async function loadCarModel(){
  MODEL = null;
  // the other imported cars (already prepared offline: body + four centred wheels, facing +z, real size)
  await Promise.all([...new Set(CARS.map(c => c.model).filter(Boolean))].map(async name => {
    try { MODELS[name] = readPrepared((await glbScene(name))); }
    catch(e){ console.warn('Car model ' + name + ' not loaded:', e); }
  }));
  return Object.keys(MODELS).length > 0;
}
const MODELS = {};
function readPrepared(gltf){
  const body = [], wheels = []; let map = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    map = map || o.material.map;
    // compact models come indexed without normals: unshare the corners and rebuild flat (low-poly) shading
    const flat = geo => { if (geo.attributes.normal) return geo; const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return g; };
    if (/^wheel/.test(o.name)){
      const g = flat(o.geometry); g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3());
      wheels.push({g, c:o.position.clone(), r:Math.max(s.y, s.z)/2, w:s.x});
    } else { const g = flat(o.geometry).clone(); g.applyMatrix4(o.matrixWorld); body.push({g}); }
  });
  wheels.sort((a, b) => b.c.z - a.c.z);
  const bb = new THREE.Box3(); body.forEach(p => { p.g.computeBoundingBox(); bb.union(p.g.boundingBox); });
  const ex = (gltf.parser && gltf.parser.json.asset.extras) || {}, paint = ex.paint || {};
  return {body, hood:[], wheels, map, len:bb.max.z - bb.min.z, half:(bb.max.x - bb.min.x)/2, base:paint.base || null, keepWhite:paint.keep || [], only:paint.only || null};
}
function prepareModel(scene){
  scene.updateMatrixWorld(true);
  const parts = [];
  scene.traverse(o => { if (o.isMesh){ const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); parts.push({g, mat:o.material}); } });
  if (!parts.length) throw new Error('no meshes');
  // overall size and orientation: the longest horizontal axis is the car's length
  const box3 = new THREE.Box3(); parts.forEach(p => { p.g.computeBoundingBox(); box3.union(p.g.boundingBox); });
  const size = box3.getSize(new THREE.Vector3());
  if (size.x > size.z) parts.forEach(p => p.g.rotateY(Math.PI/2));
  // this model's nose points to −z; turn it to +z (the game's forward)
  if (FLIP_MODEL) parts.forEach(p => p.g.rotateY(Math.PI));
  const bb = new THREE.Box3(); parts.forEach(p => { p.g.computeBoundingBox(); bb.union(p.g.boundingBox); });
  const len = bb.max.z - bb.min.z, k = 4.3/len;                      // game cars are about 4.3 m long
  const ctr = bb.getCenter(new THREE.Vector3());
  parts.forEach(p => { p.g.translate(-ctr.x, -bb.min.y, -ctr.z); p.g.scale(k, k, k); p.g.computeBoundingBox(); });
  // wheels are the small round parts; the rest is the body
  const wheelParts = parts.filter(p => { const s = p.g.boundingBox.getSize(new THREE.Vector3()); return s.z < 1.0 && s.y < 1.0 && s.x < 0.6; });
  const bodyParts = parts.filter(p => !wheelParts.includes(p));
  const wheels = wheelParts.map(p => { const c = p.g.boundingBox.getCenter(new THREE.Vector3()), s = p.g.boundingBox.getSize(new THREE.Vector3());
    const g = p.g.clone(); g.translate(-c.x, -c.y, -c.z); return {g, c, r:Math.max(s.y, s.z)/2, w:s.x, mat:p.mat}; });
  // complete the set of four: any missing corner gets a mirrored copy, and the matching body triangles are cut out
  if (wheels.length && wheels.length < 4){
    const axles = [...new Set(wheels.map(w => Math.round(w.c.z*10)/10))];
    const have = (x, z) => wheels.some(w => Math.sign(w.c.x) === Math.sign(x) && Math.abs(w.c.z - z) < 0.2);
    const ref = wheels[0];
    for (const z of axles.length === 2 ? axles : [ref.c.z, -ref.c.z]) for (const sx of [-1, 1]){
      if (have(sx, z)) continue;
      const src = wheels.find(w => Math.abs(w.c.z - z) < 0.2) || ref;
      const c = new THREE.Vector3(sx*Math.abs(src.c.x), src.c.y, z);
      const g = src.g.clone(); if (Math.sign(src.c.x) !== sx){ g.scale(-1, 1, 1); }
      // remove body triangles that belong to the merged wheel at this corner
      bodyParts.forEach(p => { p.g = cutBox(p.g, c, src.r + 0.03, src.w/2 + 0.04); });
      wheels.push({g, c, r:src.r, w:src.w, mat:src.mat});
    }
  }
  wheels.sort((a, b) => b.c.z - a.c.z);                                 // front wheels first
  const map = (bodyParts[0] && bodyParts[0].mat && bodyParts[0].mat.map) || null;
  // two-tone livery: the hood panel (upward faces between the windshield and the nose, inside the fenders) is split off to be painted black
  const hood = [];
  bodyParts.forEach(p => { const [rest, h] = splitTris(p.g, (c, n) => c.z > 0.55 && c.z < 2.06 && c.y > 0.66 && c.y < 1.0 && Math.abs(n.y) > 0.75 && Math.abs(c.x) < 0.66); p.g = rest; if (h) hood.push(h); });
  return {body:bodyParts, hood, wheels, map, len:4.3, half:(bb.max.x - bb.min.x)*k/2, base:null, keepWhite:[[0.2, 0.15, 0.32, 0.21], [0.65, 0.31, 0.78, 0.43]]};
}
// split a geometry into (triangles failing, triangles passing) a test on each triangle's centre and normal
function splitTris(g, test){
  g = g.index ? g.toNonIndexed() : g;
  const pos = g.attributes.position, yes = [], no = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < pos.count; t += 3){
    a.fromBufferAttribute(pos, t); b.fromBufferAttribute(pos, t + 1); c.fromBufferAttribute(pos, t + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    const ctr = a.clone().add(b).add(c).multiplyScalar(1/3);
    (test(ctr, n) ? yes : no).push(t);
  }
  const pick = list => { if (!list.length) return null; const out = new THREE.BufferGeometry();
    for (const name of Object.keys(g.attributes)){ const at = g.attributes[name], k = at.itemSize, arr = new Float32Array(list.length*3*k);
      list.forEach((t, i) => { for (let v = 0; v < 3; v++) for (let j = 0; j < k; j++) arr[(i*3 + v)*k + j] = at.array[(t + v)*k + j]; });
      out.setAttribute(name, new THREE.BufferAttribute(arr, k)); }
    out.computeBoundingBox(); return out; };
  return [pick(no) || g, pick(yes)];
}
// drop triangles whose centre lies inside a wheel-sized box
function cutBox(g, c, r, hw){
  g = g.index ? g.toNonIndexed() : g;
  const pos = g.attributes.position, keep = [];
  for (let t = 0; t < pos.count; t += 3){
    let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++){ x += pos.getX(t + k); y += pos.getY(t + k); z += pos.getZ(t + k); }
    x /= 3; y /= 3; z /= 3;
    if (!(Math.abs(x - c.x) < hw && Math.abs(y - c.y) < r && Math.abs(z - c.z) < r)) keep.push(t);
  }
  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(g.attributes)){
    const a = g.attributes[name], n = a.itemSize, arr = new Float32Array(keep.length*3*n);
    keep.forEach((t, i) => { for (let k = 0; k < 3; k++) for (let j = 0; j < n; j++) arr[(i*3 + k)*n + j] = a.array[(t + k)*n + j]; });
    out.setAttribute(name, new THREE.BufferAttribute(arr, n));
  }
  out.computeBoundingBox(); return out;
}
const FLIP_MODEL = true;
// recolour the white paint in the texture to the chosen colour (keeps shading, black parts, glass and lights)
// Each model's own paint colour (white for the hatchback, red, blue, yellow…) is swapped for the chosen colour;
// shading, stripes, black trim, glass and lights stay as they are.
const paintCache = new Map();
function paintedMap(M, color, tint){
  const src = M.map;
  if (!src || !src.image) return src;
  const factory = !!M.base && color === ((M.base[0] << 16) | (M.base[1] << 8) | M.base[2]);
  tint = tint && tint !== 'none' ? tint : '';
  if (factory && !tint) return src;   // factory paint: the texture as it is
  const key = src.uuid + ':' + color + ':' + tint;
  if (paintCache.has(key)) return paintCache.get(key);
  const im = src.image, w = im.width, h = im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, w, h), p = d.data, c = new THREE.Color(color);
  const cr = c.r*255, cg = c.g*255, cb = c.b*255;
  const keepWhite = (M.keepWhite || []).map(([x0, y0, x1, y1]) => [x0*w, y0*h, x1*w, y1*h]);
  // models with flat colour swatches say exactly which areas are body paint
  let onlyMask = null;
  if (M.only){ onlyMask = new Uint8Array(w*h); for (const [x0, y0, x1, y1] of M.only){ for (let y = Math.floor(y0*h); y < Math.ceil(y1*h); y++) for (let x = Math.floor(x0*w); x < Math.ceil(x1*w); x++) onlyMask[y*w + x] = 1; } }
  // is the model's paint a colour, or white?
  const base = M.base, hsv = (r, gg, b) => { const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn;
    let hu = 0; if (dl){ hu = mx === r ? ((gg - b)/dl) % 6 : mx === gg ? (b - r)/dl + 2 : (r - gg)/dl + 4; hu *= 60; if (hu < 0) hu += 360; }
    return [hu, mx ? dl/mx : 0, mx]; };
  const bh = base ? hsv(...base) : null, coloured = bh && bh[1] > 0.3;
  // window tint: glass-coloured pixels inside the cabin area of the texture (picked before repainting)
  let glass = null;
  if (tint){ const mask = cabinMask(M, w, h); glass = new Uint8Array(w*h);
    for (let i = 0, j = 0; i < p.length; i += 4, j++){ if (!mask[j]) continue; const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      if (0.3*r + 0.59*gg + 0.11*b < 165 && (mx - mn) < 0.45*Math.max(mx, 1) && b >= r - 12) glass[j] = 1; } }
  for (let i = 0; i < p.length && !factory; i += 4){
    if (onlyMask && !onlyMask[i >> 2]) continue;
    const r = p[i], gg = p[i + 1], b = p[i + 2];
    let s = -1;
    if (coloured){
      const [hu, sa, v] = hsv(r, gg, b), dh = Math.min(Math.abs(hu - bh[0]), 360 - Math.abs(hu - bh[0]));
      if (dh < 20 && sa > bh[1]*0.45 && v > 30) s = Math.min(1.15, v/bh[2]);
    } else {
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      if (mn > 150 && mx - mn < 28) s = mx/255;
    }
    if (s < 0) continue;
    if (keepWhite.length){ const px = (i >> 2) % w, py = Math.floor((i >> 2)/w);
      if (keepWhite.some(([x0, y0, x1, y1]) => px >= x0 && px <= x1 && py >= y0 && py <= y1)) continue; }
    p[i] = Math.min(255, cr*s*1.04); p[i + 1] = Math.min(255, cg*s*1.04); p[i + 2] = Math.min(255, cb*s*1.04);
  }
  if (glass){ const k = tint === 'dark' ? 0.28 : 0.55; for (let j = 0, i = 0; j < glass.length; j++, i += 4) if (glass[j]){ p[i] = p[i]*k; p[i + 1] = p[i + 1]*k + 2; p[i + 2] = p[i + 2]*k + 6; } }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = src.flipY; t.anisotropy = 4;
  paintCache.set(key, t); return t;
}
// which texels belong to the upper body (cabin: roof pillars and windows), drawn from the model's own triangles
function cabinMask(M, w, h){
  if (M.mask && M.mask.w === w) return M.mask.a;
  const ms = measure(M), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#fff';
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (const part of M.body){ const geo = part.g, pos = geo.attributes.position, uv = geo.attributes.uv; if (!uv) continue;
    const idx = geo.index ? geo.index.array : null, cnt = idx ? idx.length : pos.count;
    for (let t = 0; t < cnt; t += 3){ const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, cc = idx ? idx[t + 2] : t + 2;
      A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); C.fromBufferAttribute(pos, cc);
      if ((A.y + B.y + C.y)/3 < ms.top*0.62) continue;
      n.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A)).normalize(); if (n.y > 0.9) continue;
      g.beginPath(); g.moveTo((uv.getX(a) % 1)*w, (uv.getY(a) % 1)*h); g.lineTo((uv.getX(b) % 1)*w, (uv.getY(b) % 1)*h); g.lineTo((uv.getX(cc) % 1)*w, (uv.getY(cc) % 1)*h); g.closePath(); g.fill(); } }
  const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w*h); for (let i = 0; i < a.length; i++) a[i] = d[i*4 + 3] > 0 ? 1 : 0;
  M.mask = {w, a}; return a;
}
// a few measurements of a model, for fitting parts: roof height, rear deck height, door-panel width
function measure(M){
  if (M.ms) return M.ms;
  let top = 0, deck = 0, side = 0; const v = new THREE.Vector3(), L = M.len;
  for (const part of M.body){ const pos = part.g.attributes.position;
    for (let i = 0; i < pos.count; i++){ v.fromBufferAttribute(pos, i); top = Math.max(top, v.y);
      if (v.z < -L/2 + L*0.16) deck = Math.max(deck, v.y);
      if (v.y > 0.4 && v.y < 0.75 && Math.abs(v.z) < L*0.2) side = Math.max(side, Math.abs(v.x)); } }
  return M.ms = {top, deck:deck || top*0.75, side:side || M.half*0.95};
}
// side stickers, drawn once each
const stickerTex = {};
function sticker(kind, num){
  const key = kind + num; if (stickerTex[key]) return stickerTex[key];
  const W = kind === 'stripe' ? 512 : 256, H = kind === 'stripe' ? 32 : kind === 'drift' || kind === 'flame' ? 96 : 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  if (kind === 'num'){ g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#111'; g.stroke();
    g.fillStyle = '#111'; g.font = 'bold 150px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 138); }
  if (kind === 'stripe'){ g.fillStyle = '#111'; g.fillRect(0, 4, W, 10); g.fillStyle = '#ffd84a'; g.fillRect(0, 18, W, 8); }
  if (kind === 'drift'){ g.font = 'italic bold 78px "Russo One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#111'; g.strokeText('DRIFT', 128, 50); g.fillStyle = '#ff3f8a'; g.fillText('DRIFT', 128, 50); }
  if (kind === 'sakura'){ for (let k = 0; k < 6; k++){ const x = 40 + Math.random()*176, y = 40 + Math.random()*176, s = 18 + Math.random()*24;
      g.fillStyle = ['#ffb7cf', '#ff8fb5', '#ffd6e4'][k % 3]; for (let p = 0; p < 5; p++){ const a = p/5*Math.PI*2; g.beginPath(); g.ellipse(x + Math.cos(a)*s*0.6, y + Math.sin(a)*s*0.6, s*0.5, s*0.32, a, 0, 7); g.fill(); }
      g.fillStyle = '#c2185b'; g.beginPath(); g.arc(x, y, s*0.18, 0, 7); g.fill(); } }
  if (kind === 'flame'){ const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#ffe23a'); gr.addColorStop(0.5, '#ff7a1a'); gr.addColorStop(1, '#e8231a'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 30); for (let k = 0; k < 6; k++){ const x = 30 + k*38; g.quadraticCurveTo(x, 0, x + 30, 18 + (k % 2)*10); } g.lineTo(W, 48); for (let k = 5; k >= 0; k--){ const x = 30 + k*38; g.quadraticCurveTo(x + 10, 96, x - 8, 62 - (k % 2)*8); } g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return stickerTex[key] = t;
}
// paint finishes: [roughness, metalness, clearcoat, clearcoat roughness]
const FINISH = {gloss:[0.38, 0.15, 1, 0.06], matte:[0.85, 0, 0, 0.5], metal:[0.26, 0.62, 1, 0.06], pearl:[0.22, 0.32, 1, 0.03], chrome:[0.05, 1, 1, 0.02]};
// ---------- window glass in Hachi's style: glossy teal-blue, lighter at the top, with diagonal reflections ----------
// Each model's window faces are found by their swatch colour in the cabin area and get their own glass material.
// Body faces lying right on top of a window (the models' inner sides) are removed, so nothing flickers through.
// The R32 has open windows: its interior is removed and a glass shell is fitted just inside the window line.
const GLASS = {m3:{cols:[[0, 0, 0]]}, muscle:{cols:[[230, 230, 230]]}, rx7:{cols:[[153, 162, 182], [176, 182, 197], [199, 206, 223]]},
  evo:{cols:[[9, 9, 9], [0, 0, 0]]}, r32:{cols:[[41, 41, 40], [44, 44, 44]], shell:{zl:-1.32, zh:0.74}}};
let glassTex = null;
function glassTexture(){
  if (glassTex) return glassTex;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#5fb4dc'); gr.addColorStop(0.45, '#2a7aa6'); gr.addColorStop(1, '#14466a');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(210,240,255,0.16)'; g.fillRect(22, 0, 12, 128); g.fillStyle = 'rgba(210,240,255,0.1)'; g.fillRect(44, 0, 5, 128); g.fillRect(92, 0, 8, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return glassTex = t;
}
function glassOf(M, def){
  if (M.glass !== undefined) return M.glass;
  const spec = GLASS[def.model]; M.glass = null;
  const im = M.map && M.map.image; if (!spec || !im) return null;
  const ms = measure(M), top = ms.top, L = M.len, v = new THREE.Vector3();
  // glass UVs: along the car plus a little height, so the reflection bands run diagonally; height for the gradient
  const project = g => { const p = g.attributes.position, uv = [];
    for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); uv.push((v.z + L/2)/L*1.6 + v.y*0.9, (v.y - top*0.55)/(top*0.45)); }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  const w = im.width, h = im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0); const px = cx.getImageData(0, 0, w, h).data;
  // R32: the cabin volume (everything inside it is interior and goes) and the glass shell
  let room = null, shellGeo = null; const sh = spec.shell;
  if (sh){
    const all = []; for (const part of M.body){ const pos = part.g.attributes.position; for (let i = 0; i < pos.count; i++) all.push(new THREE.Vector3().fromBufferAttribute(pos, i)); }
    const xl = p => 0.82 - (p.y - 0.88)*0.7;
    const cab = all.filter(p => p.y > (p.z < -0.95 ? 0.8 : 0.86) && p.z > sh.zl && p.z < sh.zh && Math.abs(p.x) < xl(p));
    const vol = all.filter(p => p.y > 0.35 && p.z > sh.zl - 0.1 && p.z < sh.zh + 0.15 && Math.abs(p.x) < Math.min(0.84, xl(p) + 0.06));
    if (cab.length > 8 && vol.length > 8){
      room = new ConvexHull().setFromPoints(vol);
      const c0 = cab.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1/cab.length);
      const g = new ConvexGeometry(cab.map(p => p.clone().sub(c0).multiplyScalar(0.975).add(c0)));
      // keep the sides, windscreen and rear window; the near-flat top is under the roof anyway
      const p = g.attributes.position, out = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3();
      for (let t = 0; t < p.count; t += 3){ A.fromBufferAttribute(p, t); B.fromBufferAttribute(p, t + 1); C.fromBufferAttribute(p, t + 2);
        n.crossVectors(e.subVectors(B, A), C.clone().sub(A)).normalize(); if (n.y < 0.8) out.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z); }
      shellGeo = new THREE.BufferGeometry(); shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); shellGeo.computeVertexNormals();
    }
  }
  const inRoom = q => room.faces.every(f => f.distanceToPoint(q) < -0.02);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), cen = new THREE.Vector3();
  const parts = [];
  for (const part of M.body){
    const src = part.g.index ? part.g.toNonIndexed() : part.g, pos = src.attributes.position, uv = src.attributes.uv;
    const keep = [], glass = [];
    for (let t = 0; t < pos.count; t += 3){
      A.fromBufferAttribute(pos, t); B.fromBufferAttribute(pos, t + 1); C.fromBufferAttribute(pos, t + 2); cen.copy(A).add(B).add(C).divideScalar(3);
      if (room && inRoom(A) && inRoom(B) && inRoom(C)) continue;                       // R32 interior: removed
      n.crossVectors(e1.subVectors(B, A), e2.subVectors(C, A)).normalize();
      const where = sh ? cen.z > sh.zl - 0.25 && cen.z < sh.zh + 0.25 && ((cen.y > 0.75 && Math.abs(cen.x) < 0.93) || (cen.y > 0.45 && Math.abs(cen.x) < 0.85))
                       : cen.y > top*0.6 && (Math.abs(n.y) < 0.92 || cen.z < L*0.1);       // flat faces only from mid-car back (not hood vents)
      let isGlass = false;
      if (where && uv){
        const u = (uv.getX(t) + uv.getX(t + 1) + uv.getX(t + 2))/3, vv = (uv.getY(t) + uv.getY(t + 1) + uv.getY(t + 2))/3;
        const X = Math.min(w - 1, Math.max(0, Math.floor((u - Math.floor(u))*w))), Y = Math.min(h - 1, Math.max(0, Math.floor((vv - Math.floor(vv))*h))), k = (Y*w + X)*4;
        isGlass = spec.cols.some(([r, g, b]) => Math.abs(px[k] - r) <= 12 && Math.abs(px[k + 1] - g) <= 12 && Math.abs(px[k + 2] - b) <= 12);
      }
      (isGlass ? glass : keep).push({t, c:cen.clone(), n:n.clone()});
    }
    parts.push({src, keep, glass});
  }
  // body faces lying on a window (same place, same plane): removed, so they can't flicker through the glass
  const grid = new Map(), cell = 0.05, gk = (x, y, z) => Math.floor(x/cell) + ',' + Math.floor(y/cell) + ',' + Math.floor(z/cell);
  for (const p of parts) for (const f of p.glass){ const k = gk(f.c.x, f.c.y, f.c.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(f); }
  const onGlass = f => { if (f.c.y < top*0.5) return false;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++){ const l = grid.get(gk(f.c.x + a*cell, f.c.y + b*cell, f.c.z + d*cell)); if (l) for (const q of l)
      if (q.c.distanceTo(f.c) < 0.03 && Math.abs(q.n.dot(f.n)) > 0.95 && Math.abs(e1.subVectors(f.c, q.c).dot(q.n)) < 0.012) return true; }
    return false; };
  const pick = (src, list) => { const g = new THREE.BufferGeometry();
    for (const name of Object.keys(src.attributes)){ const a = src.attributes[name], sz = a.itemSize, out = new a.array.constructor(list.length*3*sz);   // same type (UVs may be packed integers)
      list.forEach((f, j) => { for (let q = 0; q < 3*sz; q++) out[j*3*sz + q] = a.array[f.t*sz + q]; }); g.setAttribute(name, new THREE.BufferAttribute(out, sz, a.normalized)); }
    return g; };
  const bodies = [], glassParts = [];
  for (const p of parts){ bodies.push(pick(p.src, p.keep.filter(f => !onGlass(f)))); if (p.glass.length) glassParts.push(pick(p.src, p.glass)); }
  if (shellGeo) glassParts.push(shellGeo);
  if (!glassParts.length) return null;
  return M.glass = {body:bodies, glass:glassParts.map(project)};
}
function buildFromModel(MODEL, color, hi, def, parts){
  makeTextures();
  const cu = Object.assign(partDefault(), parts || {}), ms = measure(MODEL);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const map = paintedMap(MODEL, color, cu.tint);
  const [ro, me, cc, ccr] = FINISH[cu.finish] || FINISH.gloss;
  // the model's faces are not all wound the same way (it was made to be seen double-sided), so draw both sides
  const paint = hi ? new THREE.MeshPhysicalMaterial({map, roughness:ro, metalness:me, clearcoat:cc, clearcoatRoughness:ccr, envMapIntensity:cu.finish === 'chrome' ? 1.6 : 0.9, side:THREE.DoubleSide,
                       iridescence:cu.finish === 'pearl' ? 0.8 : 0, iridescenceIOR:1.5})
                   : new THREE.MeshStandardMaterial({map, roughness:ro, metalness:Math.min(0.9, me), envMapIntensity:0.8, side:THREE.DoubleSide});
  // parts in the body colour use a plain material with the same finish (they have no texture of their own)
  const solid = new THREE.MeshStandardMaterial({color, roughness:ro, metalness:Math.min(0.9, me), envMapIntensity:0.9});
  const carbon = new THREE.MeshStandardMaterial({color:0x121215, roughness:0.45, metalness:0.3});
  const G = glassOf(MODEL, def);
  (G && G.body ? G.body : MODEL.body.map(p => p.g)).forEach(g => { const m = new THREE.Mesh(g, paint); m.castShadow = true; m.receiveShadow = true; body.add(m); });
  if (G){
    const tintCol = cu.tint === 'dark' ? 0x3a3a3a : cu.tint === 'light' ? 0x8a8a8a : 0xffffff;
    const gm = hi ? new THREE.MeshPhysicalMaterial({map:glassTexture(), color:tintCol, roughness:0.08, metalness:0.35, clearcoat:1, clearcoatRoughness:0.04, envMapIntensity:1.1, side:THREE.DoubleSide})
                  : new THREE.MeshStandardMaterial({map:glassTexture(), color:tintCol, roughness:0.12, metalness:0.35, envMapIntensity:1, side:THREE.DoubleSide});
    [].concat(G.glass).forEach(g => { const m = new THREE.Mesh(g, gm); m.castShadow = true; body.add(m); });
  }
  // black hood (satin, a little less glossy than the paint)
  const hoodMat = hi ? new THREE.MeshPhysicalMaterial({color:0x141417, roughness:0.45, metalness:0.2, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:0.7, side:THREE.DoubleSide})
                     : new THREE.MeshStandardMaterial({color:0x141417, roughness:0.45, metalness:0.2, envMapIntensity:0.6, side:THREE.DoubleSide});
  MODEL.hood.forEach(g => { const m = new THREE.Mesh(g, hoodMat); m.castShadow = true; m.receiveShadow = true; body.add(m); });
  const rim = RIM[cu.rims];
  const wheelMat = new THREE.MeshStandardMaterial({map:MODEL.map, color:rim ? rim[0] : 0xffffff, emissive:rim ? rim[1] : 0, roughness:rim ? 0.4 : 0.7, metalness:rim ? 0.6 : 0.2, side:THREE.DoubleSide});
  const wheels = [], spins = [], wide = cu.kit === 'wide';
  MODEL.wheels.forEach(w => {
    const holder = new THREE.Group(); holder.position.copy(w.c); if (wide) holder.position.x *= 1.07; root.add(holder);
    const spin = new THREE.Group(); holder.add(spin);
    const m = new THREE.Mesh(w.g, wheelMat); m.castShadow = true; spin.add(m);
    wheels.push(holder); spins.push(spin);
  });
  // brake-light glow over the textured tail lights, and the usual shadow + headlight beam
  const tail = new THREE.MeshStandardMaterial({color:0xff2a2a, emissive:0xff1a1a, emissiveIntensity:1.6, transparent:true, opacity:0.0});
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(MODEL.half*2 + 1.2, MODEL.len + 1.2), new THREE.MeshBasicMaterial({map:TEX.blob, transparent:true, depthWrite:false}));
  blob.rotation.x = -Math.PI/2; blob.position.y = 0.055; root.add(blob);
  const lights = addLamps(root, def, MODEL.len/2, MODEL.half, MODEL.lampY || 0.62, cu);
  const exhausts = addParts(body, MODEL, ms, cu, {solid, carbon, color, def});
  const nitro = addFlames(body, exhausts, MODEL.len);
  return {root, body, wheels, spins, tail, paint, w:wheelInfo(MODEL), front:MODEL.len/2, lights, exhausts, parts:cu, nitro};
}
// Nitro: big low-poly flames out of every tailpipe — orange outer flame, blue core, white-hot centre —
// with a glow at the pipe and on the road. nitro(on, dt) switches them and makes them flicker.
const flameMats = {};
function addFlames(body, tips, L){
  if (!flameMats.outer){
    const m = (color, opacity) => new THREE.MeshBasicMaterial({color, transparent:true, opacity, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide});
    flameMats.outer = m(0xff7a1a, 0.7); flameMats.core = m(0x2f7dff, 0.9); flameMats.hot = m(0xe8f2ff, 0.95);
    flameMats.glow = new THREE.SpriteMaterial({map:TEX.glow, color:0x6ab4ff, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false});
    flameMats.halo = new THREE.SpriteMaterial({map:TEX.glow, color:0xff8a2a, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending, depthWrite:false});
    flameMats.road = new THREE.MeshBasicMaterial({map:TEX.glow, color:0xff8a3a, transparent:true, opacity:0.7, blending:THREE.AdditiveBlending, depthWrite:false});
  }
  const cone = (r, h, mat) => { const g = new THREE.ConeGeometry(r, h, 6, 1, true); g.rotateX(-Math.PI/2); g.translate(0, 0, -h/2); const m = new THREE.Mesh(g, mat); m.renderOrder = 3; return m; };
  const jets = tips.map(t => {
    const g = new THREE.Group(); g.position.set(t.x, t.y, t.z + 0.08);
    const outer = cone(0.32, 2.4, flameMats.outer), core = cone(0.2, 1.6, flameMats.core), hot = cone(0.1, 0.8, flameMats.hot);
    const glow = new THREE.Sprite(flameMats.glow); glow.scale.setScalar(1.8);
    const halo = new THREE.Sprite(flameMats.halo); halo.scale.set(2.2, 1.4, 1); halo.position.z = -1.1;       // orange glow along the flame
    g.add(outer, core, hot, glow, halo); g.visible = false; body.add(g); return {g, outer, core, hot, glow, halo};
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), flameMats.road); road.rotation.x = -Math.PI/2; road.position.set(0, 0.05, -L/2 - 1.2); road.visible = false; body.add(road);
  let t = 0;
  return (on, dt) => {
    t += dt || 0.016;
    for (const j of jets){ j.g.visible = on;
      if (!on) continue;
      const f = 0.85 + Math.random()*0.35, w = 0.9 + Math.sin(t*41 + j.g.position.x*9)*0.12;
      j.outer.scale.set(w, w, f); j.core.scale.set(1, 1, 0.8 + Math.random()*0.4); j.hot.scale.set(1, 1, 0.7 + Math.random()*0.5);
      j.glow.scale.setScalar(1.9 + Math.random()*0.7); j.halo.scale.set(2 + Math.random()*0.8, 1.2 + Math.random()*0.4, 1); }
    road.visible = on; if (on) road.material.opacity = 0.5 + Math.random()*0.3;
  };
}
// bolt-on parts: spoiler, body kit, exhaust tips, underglow, side stickers. Returns exhaust tip positions.
function addParts(body, M, ms, cu, mat){
  const L = M.len, rear = -L/2, side = ms.side, B = (w, h, d, m, x, y, z, rx) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (rx) b.rotation.x = rx; b.castShadow = true; body.add(b); return b; };
  const W = Math.min(M.half, side + 0.05)*0.92, deck = ms.deck;
  if (cu.spoiler === 'duck') B(W*2, 0.06, 0.34, mat.solid, 0, deck + 0.04, rear + 0.3, -0.32);
  if (cu.spoiler === 'gt' || cu.spoiler === 'swan'){
    const swan = cu.spoiler === 'swan', h = swan ? 0.46 : 0.34, z = rear + (swan ? 0.38 : 0.3);
    B(W*2.02, 0.05, 0.44, mat.carbon, 0, deck + h, z, swan ? 0.06 : 0.12);
    [-1, 1].forEach(s => { B(0.04, 0.2, 0.52, mat.carbon, s*W*1.01, deck + h + 0.02, z, 0);
      const up = B(0.05, h, 0.12, mat.carbon, s*W*0.55, deck + h/2, z + (swan ? 0.08 : 0.04), swan ? -0.45 : 0); });
  }
  if (cu.kit === 'street' || cu.kit === 'wide'){
    const wb = M.wheels.length >= 4 ? M.wheels[0].c.z - M.wheels[M.wheels.length - 1].c.z : L*0.6, mid = M.wheels.length >= 4 ? (M.wheels[0].c.z + M.wheels[M.wheels.length - 1].c.z)/2 : 0;
    B(side*1.9, 0.05, 0.3, mat.carbon, 0, 0.12, L/2 - 0.08);                                // front lip
    [-1, 1].forEach(s => B(0.1, 0.13, wb*0.72, mat.solid, s*(side + 0.03), 0.22, mid));      // side skirts
    B(side*1.4, 0.06, 0.26, mat.carbon, 0, 0.19, rear + 0.08);                              // diffuser
    for (let k = -1.5; k <= 1.5; k++) B(0.03, 0.1, 0.26, mat.carbon, k*side*0.3, 0.24, rear + 0.08);
    if (cu.kit === 'wide') M.wheels.forEach(w => [-1, 1].forEach(s => { if (Math.sign(w.c.x) !== s) return;
      B(0.16, 0.12, w.r*2.3, mat.solid, s*(side + 0.08), w.c.y + w.r*0.78, w.c.z); }));
  }
  // exhaust tips
  const tips = cu.exhaust === 'sport' ? [-0.32, 0.32] : cu.exhaust === 'straight' ? [0] : [-side*0.55];
  const r = cu.exhaust === 'straight' ? 0.08 : cu.exhaust === 'sport' ? 0.055 : 0.045, chrome = new THREE.MeshStandardMaterial({color:0xd8d8e0, roughness:0.15, metalness:1});
  const exhausts = tips.map(x => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 10, 1, true), chrome); t.rotation.x = Math.PI/2; t.position.set(x, 0.26, rear + 0.02); body.add(t);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(r*0.85, 10), new THREE.MeshBasicMaterial({color:0x050505})); inner.position.set(x, 0.26, rear + 0.05); inner.rotation.y = Math.PI; body.add(inner);
    return {x, y:0.26, z:rear - 0.1}; });
  // underglow
  if (GLOW[cu.glow]){ const g = new THREE.Mesh(new THREE.PlaneGeometry(side*2 + 1.4, L*0.95), new THREE.MeshBasicMaterial({map:TEX.glow, color:GLOW[cu.glow], transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false}));
    g.rotation.x = -Math.PI/2; g.position.y = 0.04; g.renderOrder = 1; body.add(g); }
  // side stickers (both doors)
  if (cu.sticker !== 'none'){
    const num = String(10 + ((mat.def.id || 'x').split('').reduce((a, ch) => a*7 + ch.charCodeAt(0), 3) % 89));
    const S = {num:[0.72, 0.72, 0.15, 0.5], stripe:[L*0.82, 0.1, 0, 0.42], drift:[1.25, 0.47, 0, 0.55], sakura:[0.9, 0.9, -0.2, 0.55], flame:[1.6, 0.6, L*0.16, 0.45]}[cu.sticker];
    if (S){ const tex = sticker(cu.sticker, num), m = new THREE.MeshStandardMaterial({map:tex, transparent:true, roughness:0.4, metalness:0.1, polygonOffset:true, polygonOffsetFactor:-2, depthWrite:false});
      [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.PlaneGeometry(S[0], S[1]), m); p.position.set(s*(side + 0.012), ms.top*S[3], S[2]); p.rotation.y = s*Math.PI/2; p.renderOrder = 1; body.add(p); }); }
  }
  return exhausts;
}
