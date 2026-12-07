// Arcade drift physics on the flat road plane.
import { HALF } from './world.js';

export const wrapA = a => { while (a > Math.PI) a -= Math.PI*2; while (a < -Math.PI) a += Math.PI*2; return a; };

// turn 1–13 car stats into handling numbers
export function tune(s){
  return {
    top: 29 + s.power*1.25,            // m/s
    accel: 9 + s.accel*1.1,
    turn: 1.0 + s.grip*0.035,          // rad/s while gripping
    grip: 7 + s.grip*0.55,
    dTurn: 1.5 + s.angle*0.085,        // rad/s while drifting
    dGrip: Math.max(1.9, 4.3 - s.angle*0.2),
    dLoss: Math.max(0.14, 0.32 - s.grip*0.014)
  };
}

const CORNERS = [[1.0, 2.25], [-1.0, 2.25], [1.0, -2.25], [-1.0, -2.25]];

export function newCar(){
  return {x:0, z:0, y:0, pitch:0, h:0, va:0, spd:0, steer:0, steerVis:0, drifting:false, slip:0, idx:0, prog:0, skid:[null, null], off:false};
}

export function placeOn(c, track, s, lat){
  const i = track.wrap(Math.round(s)); c.idx = i; c.prog = s;
  c.x = track.P[i].x + track.N[i].x*(lat || 0); c.z = track.P[i].z + track.N[i].z*(lat || 0);
  c.h = Math.atan2(track.T[i].x, track.T[i].z); c.va = c.h; c.slip = 0; c.drifting = false; c.skid = [null, null];
  ground(c, track, i);
}
// road height and slope under the car (flat maps have no height data)
export function ground(c, track, i){
  if (!track.H){ c.y = 0; c.pitch = 0; c.roll = 0; return; }
  const H = track.H, M = track.M, P = track.P, T = track.T, N = track.N;
  const dx = c.x - P[i].x, dz = c.z - P[i].z;
  const along = dx*T[i].x + dz*T[i].z, lat = dx*N[i].x + dz*N[i].z;
  const j = Math.max(0, Math.min(M - 1, i + (along >= 0 ? 1 : -1))), fa = Math.min(1, Math.abs(along));
  // surface height under the car: centre height + the cross-road offset at this lateral position
  const off = (k, l) => {
    if (!track.HG) return 0;
    const u = Math.max(0, Math.min(track.LW - 1.001, l - track.lat0)), u0 = Math.floor(u), t = u - u0, row = k*track.LW;
    return track.HG[row + u0]*(1 - t) + track.HG[row + u0 + 1]*t;
  };
  const hAt = (l) => (H[i] + off(i, l))*(1 - fa) + (H[j] + off(j, l))*fa;
  c.y = hAt(lat);
  const a = Math.max(0, i - 3), b = Math.min(M - 1, i + 3), rel = wrapA(c.h - Math.atan2(T[i].x, T[i].z));
  const slope = (H[b] + off(b, lat) - H[a] - off(a, lat))/Math.max(1, b - a);   // rise per metre along the road
  const cross = (hAt(lat + 0.9) - hAt(lat - 0.9))/1.8;                           // rise per metre across (to the left)
  // tilt the car with the surface, whichever way it is pointing
  // the car points along cos(rel)·T + sin(rel)·N (N = left); its left side points along −sin(rel)·T + cos(rel)·N
  // (limited, so curbs and seams don't flip the car)
  c.pitch = Math.max(-0.22, Math.min(0.22, Math.atan(slope*Math.cos(rel) + cross*Math.sin(rel))));
  c.roll = Math.max(-0.16, Math.min(0.16, Math.atan(cross*Math.cos(rel) - slope*Math.sin(rel))));
}

// returns {wall, spin, railGap}
//  hand  – handbrake: kicks the rear out (starts a drift at lower speed, bigger angle), scrubs speed
//  boost – nitro: higher top speed and much stronger acceleration
export function step(c, input, hand, dt, track, t, frozen, boost){
  const ev = {wall:false, spin:false, railGap:Infinity};
  const prevSteer = c.steer;
  c.steer += (input - c.steer)*Math.min(1, dt*9);
  c.steerVis = -c.steer*0.4;
  if (frozen){ c.spd = 0; return ev; }

  // drift entry: hard steer, handbrake, or a quick flick from one side to the other (feint / Scandinavian flick)
  c.flickT = Math.max(0, (c.flickT || 0) - dt);
  if (Math.abs(prevSteer) > 0.45 && Math.sign(input) !== Math.sign(prevSteer) && Math.abs(input) > 0.5) c.flickT = 0.35;
  if (!c.drifting && c.spd > (hand ? 11 : 15) && (Math.abs(c.steer) > 0.6 || hand || (c.flickT > 0 && Math.abs(c.steer) > 0.3))){
    c.drifting = true; c.h -= Math.sign(c.steer || 1)*(hand ? 0.2 : c.flickT > 0 ? 0.17 : 0.12);
  }
  const slip = wrapA(c.h - c.va); c.slip = slip;
  if (c.drifting && Math.abs(slip) < 0.1 && Math.abs(c.steer) < 0.3) c.drifting = false;
  if (c.spd < 9) c.drifting = false;

  // counter-steer: steering against the slide holds the angle steady and "catches" the car
  const counter = c.drifting && Math.abs(slip) > 0.15 && Math.sign(c.steer) === Math.sign(slip) && Math.abs(c.steer) > 0.2;
  c.h -= c.steer*(c.drifting ? t.dTurn*(counter ? 1.15 : 1) : t.turn)*Math.min(1, c.spd/9)*dt;
  const gk = track.grip || 1;          // rain / snow
  const grip = (c.drifting ? (hand ? t.dGrip*0.5 : counter ? t.dGrip*1.12 : t.dGrip) : t.grip)*gk;
  c.va += wrapA(c.h - c.va)*(1 - Math.exp(-grip*dt));
  // speed loss: a clean 20–50° slide keeps the most speed; tiny or huge angles scrub more
  const a = Math.abs(slip), angLoss = !c.drifting ? 0.6 : (a < 0.35 ? 1 : a < 0.9 ? 0.78 : 1.5)*t.dLoss;
  c.spd *= 1 - a*angLoss*dt;
  if (hand) c.spd *= 1 - 0.5*dt;
  // holding the car over-rotated (past ~60°) for over a third of a second spins it out
  c.overT = c.drifting && a > 1.05 ? (c.overT || 0) + dt : 0;
  if (c.overT > 0.35 && c.spd > 8){ ev.spin = true; c.overT = 0; c.spd *= 0.45; c.va = c.h; c.drifting = false; c.slip = 0; }

  const P = track.P, N = track.N, T = track.T;
  c.idx = track.nearest(c.x, c.z, c.idx);
  let i = c.idx;
  const lat = (c.x - P[i].x)*N[i].x + (c.z - P[i].z)*N[i].z;
  c.off = Math.abs(lat) > (track.hw ? track.hw[i] : HALF) + 0.4;
  const top = c.off ? 14 : t.top*(boost ? 1.25 : 1);
  c.spd += t.accel*(boost ? 2.1 : 1)*dt*(1 - c.spd/top);
  if (c.off) c.spd *= 1 - 0.8*dt;
  if (c.idx >= track.M - 12) c.spd *= 1 - 3*dt;   // brake to a stop at the end of the road
  if (track.H) c.spd = Math.max(0, c.spd - 9.8*Math.sin(c.pitch)*0.45*dt);   // gravity: faster downhill, slower uphill
  c.x += Math.sin(c.va)*c.spd*dt; c.z += Math.cos(c.va)*c.spd*dt;

  // walls / guardrails
  // open sides: keep the car's centre within the (far) limit
  i = c.idx;
  const lat2 = (c.x - P[i].x)*N[i].x + (c.z - P[i].z)*N[i].z;
  const lim = lat2 > 0 ? track.limL[i] : track.limR[i];
  let hit = false, hitJ = i;
  if (lim > HALF + 5 && Math.abs(lat2) > lim){ const s = Math.sign(lat2), push = Math.abs(lat2) - lim; c.x -= N[i].x*s*push; c.z -= N[i].z*s*push; hit = true; }
  // guardrails: no corner of the car body may pass the rail next to it
  const pushCorners = () => {
    let any = false;
    for (const [lx, lz] of CORNERS){
      const x = c.x + Math.cos(c.h)*lx + Math.sin(c.h)*lz, z = c.z - Math.sin(c.h)*lx + Math.cos(c.h)*lz;
      let j = i, bd = Infinity;
      for (let k = i - 14; k <= i + 14; k++){ if (k < 0 || k >= track.M) continue; const d = (P[k].x - x)**2 + (P[k].z - z)**2; if (d < bd){ bd = d; j = k; } }
      const lat = (x - P[j].x)*N[j].x + (z - P[j].z)*N[j].z, rail = lat > 0 ? track.limL[j] : track.limR[j];
      if (rail < HALF + 5 && Math.abs(lat) > rail){ const s = Math.sign(lat), push = Math.abs(lat) - rail + 0.01; c.x -= N[j].x*s*push; c.z -= N[j].z*s*push; any = true; hitJ = j; }
    }
    return any;
  };
  if (pushCorners()) hit = true;
  if (hit){
    // scrape along the barrier: turn the car toward the road direction, lose speed
    const tA = Math.atan2(T[hitJ].x, T[hitJ].z); c.va = tA + wrapA(c.va - tA)*0.2; c.h = c.va + wrapA(c.h - c.va)*0.5;
    if (c.spd > 12){ c.spd *= 0.6; ev.wall = true; } else c.spd *= 0.97;
    for (let pass = 0; pass < 3 && pushCorners(); pass++);   // settle after the turn
  }

  // closest gap between a body corner and a guardrail (for "close to the wall" bonuses)
  for (const [lx, lz] of CORNERS){
    const x = c.x + Math.cos(c.h)*lx + Math.sin(c.h)*lz, z = c.z - Math.sin(c.h)*lx + Math.cos(c.h)*lz, j = c.idx;
    const lat = (x - P[j].x)*N[j].x + (z - P[j].z)*N[j].z, rail = lat > 0 ? track.limL[j] : track.limR[j];
    if (rail < HALF + 5) ev.railGap = Math.min(ev.railGap, rail - Math.abs(lat));
  }
  ground(c, track, c.idx);
  // lap progress (unwrapped sample index)
  let d = c.idx - track.wrap(Math.round(c.prog)); if (d > track.M/2) d -= track.M; if (d < -track.M/2) d += track.M; c.prog += d;
  return ev;
}

// push car a out of car b (two circles per car)
export function collide(a, b){
  let hit = false;
  for (const sa of [-1.2, 1.2]) for (const sb of [-1.2, 1.2]){
    const ax = a.x + Math.sin(a.h)*sa, az = a.z + Math.cos(a.h)*sa, bx = b.x + Math.sin(b.h)*sb, bz = b.z + Math.cos(b.h)*sb;
    const dx = ax - bx, dz = az - bz, d = Math.hypot(dx, dz);
    if (d < 2.2 && d > 0.001){ const p = (2.2 - d)/d*0.5; a.x += dx*p; a.z += dz*p; hit = true; }
  }
  if (hit && a.spd > 8) a.spd *= 0.97;
  return hit;
}
