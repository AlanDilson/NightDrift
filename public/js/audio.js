// Synthesised car sounds (Web Audio): engine with gear changes, tyre screech, gravel, impacts, beeps.
// No sound files needed.
export class Sfx {
  constructor(){ this.ctx = null; this.on = true; this.ready = false; }

  // must be called from a tap/click (mobile browsers only allow audio after a user gesture)
  unlock(){
    if (!this.ctx){
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ctx = new AC(); } catch(e){ return; }
      this.build();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  setOn(v){ this.on = v; if (this.master) this.master.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.05); }

  build(){
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.on ? 0.9 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);

    // white noise source shared by tyres, gravel and impacts
    const buf = c.createBuffer(1, c.sampleRate*2, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
    this.noiseBuf = buf;
    const loop = () => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };

    // engine: two detuned sawtooths + a sub square, through a low-pass that opens with revs
    this.eGain = c.createGain(); this.eGain.gain.value = 0;
    this.eFilter = c.createBiquadFilter(); this.eFilter.type = 'lowpass'; this.eFilter.Q.value = 3;
    this.eA = c.createOscillator(); this.eA.type = 'sawtooth';
    this.eB = c.createOscillator(); this.eB.type = 'sawtooth'; this.eB.detune.value = 14;
    this.eSub = c.createOscillator(); this.eSub.type = 'square';
    const subG = c.createGain(); subG.gain.value = 0.35;
    // a little "rumble" wobble on the engine volume
    const lfo = c.createOscillator(); lfo.frequency.value = 22; const lfoG = c.createGain(); lfoG.gain.value = 0.25;
    this.eMix = c.createGain(); this.eMix.gain.value = 1;
    lfo.connect(lfoG); lfoG.connect(this.eMix.gain);
    this.eA.connect(this.eFilter); this.eB.connect(this.eFilter); this.eSub.connect(subG); subG.connect(this.eFilter);
    this.eFilter.connect(this.eMix); this.eMix.connect(this.eGain); this.eGain.connect(this.master);
    [this.eA, this.eB, this.eSub, lfo].forEach(o => o.start());
    this.lfo = lfo;

    // tyre screech: noise through two resonant band-pass filters
    this.sGain = c.createGain(); this.sGain.gain.value = 0;
    this.sF1 = c.createBiquadFilter(); this.sF1.type = 'bandpass'; this.sF1.Q.value = 9; this.sF1.frequency.value = 1700;
    this.sF2 = c.createBiquadFilter(); this.sF2.type = 'bandpass'; this.sF2.Q.value = 14; this.sF2.frequency.value = 2900;
    const sF2g = c.createGain(); sF2g.gain.value = 0.55;
    const sn = loop(); sn.connect(this.sF1); sn.connect(this.sF2); this.sF2.connect(sF2g);
    const sMix = c.createGain(); sMix.gain.value = 2.2; this.sF1.connect(sMix); sF2g.connect(sMix); sMix.connect(this.sGain); this.sGain.connect(this.master);

    // other cars' screech (quieter, lower)
    this.oGain = c.createGain(); this.oGain.gain.value = 0;
    const oF = c.createBiquadFilter(); oF.type = 'bandpass'; oF.Q.value = 8; oF.frequency.value = 1500;
    const on = loop(); on.connect(oF); const oMix = c.createGain(); oMix.gain.value = 2; oF.connect(oMix); oMix.connect(this.oGain); this.oGain.connect(this.master);

    // gravel / grass rumble when off the road
    this.gGain = c.createGain(); this.gGain.gain.value = 0;
    const gF = c.createBiquadFilter(); gF.type = 'lowpass'; gF.frequency.value = 600;
    const gn = loop(); gn.connect(gF); gF.connect(this.gGain); this.gGain.connect(this.master);

    // wind / road noise rising with speed
    this.wGain = c.createGain(); this.wGain.gain.value = 0;
    const wF = c.createBiquadFilter(); wF.type = 'bandpass'; wF.frequency.value = 500; wF.Q.value = 0.7;
    const wn = loop(); wn.connect(wF); wF.connect(this.wGain); this.wGain.connect(this.master);

    this.gearUntil = 0; this.lastGear = 1; this.t = 0;
    this.ready = true;
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend(); else this.ctx.resume(); });
  }

  // called every frame during a race
  update(spd, slip, drifting, off, othersScreech, active){
    if (!this.ready) return;
    const c = this.ctx, now = c.currentTime, k = 0.06;
    if (!active){ this.silence(); return; }
    // gears: each gear covers a speed range, revs climb and drop on shift
    const G = [0, 8, 14, 20, 26, 32, 50];
    let g = 1; while (g < G.length - 1 && spd > G[g]) g++;
    const lo = G[g - 1], hi = G[g], t = Math.min(1, (spd - lo)/(hi - lo));
    let rpm = 0.28 + 0.68*t;
    const slipping = Math.abs(slip) > 0.2 && spd > 8;
    if (slipping) rpm = Math.min(1.05, rpm + 0.18 + Math.abs(slip)*0.15);   // wheelspin in a drift
    if (g !== this.lastGear){ this.gearUntil = now + 0.12; this.lastGear = g; }
    const shifting = now < this.gearUntil;
    const f = 48 + rpm*150;
    this.eA.frequency.setTargetAtTime(f, now, k); this.eB.frequency.setTargetAtTime(f, now, k); this.eSub.frequency.setTargetAtTime(f/2, now, k);
    this.lfo.frequency.setTargetAtTime(14 + rpm*30, now, k);
    this.eFilter.frequency.setTargetAtTime(300 + rpm*1700, now, k);
    this.eGain.gain.setTargetAtTime(shifting ? 0.05 : 0.11 + rpm*0.07, now, shifting ? 0.02 : k);

    const sc = slipping && !off ? Math.min(1, (Math.abs(slip) - 0.15)*1.6)*Math.min(1, spd/16) : 0;
    this.sGain.gain.setTargetAtTime(sc*0.32, now, 0.05);
    const wob = Math.sin(now*23)*60 + Math.sin(now*7.3)*90;
    this.sF1.frequency.setTargetAtTime(1500 + Math.abs(slip)*700 + wob, now, 0.04);
    this.sF2.frequency.setTargetAtTime(2700 + Math.abs(slip)*500 - wob, now, 0.04);
    this.oGain.gain.setTargetAtTime(Math.min(1, othersScreech)*0.12, now, 0.08);
    this.gGain.gain.setTargetAtTime(off ? Math.min(0.35, spd/40) : 0, now, 0.08);
    this.wGain.gain.setTargetAtTime(Math.min(0.08, spd*spd/16000), now, 0.2);
  }
  silence(){
    if (!this.ready) return;
    const now = this.ctx.currentTime;
    [this.eGain, this.sGain, this.oGain, this.gGain, this.wGain].forEach(g => g.gain.setTargetAtTime(0, now, 0.08));
    this.hornsOff();
  }
  idle(){ // engine ticking over on the start line
    if (!this.ready) return;
    const now = this.ctx.currentTime;
    this.eA.frequency.setTargetAtTime(46, now, 0.1); this.eB.frequency.setTargetAtTime(46, now, 0.1); this.eSub.frequency.setTargetAtTime(23, now, 0.1);
    this.eFilter.frequency.setTargetAtTime(380, now, 0.1); this.eGain.gain.setTargetAtTime(0.1, now, 0.1);
    this.sGain.gain.setTargetAtTime(0, now, 0.05);
  }
  rev(){ // blip the throttle during the countdown
    if (!this.ready) return;
    const now = this.ctx.currentTime;
    [this.eA, this.eB].forEach(o => { o.frequency.cancelScheduledValues(now); o.frequency.setValueAtTime(o.frequency.value, now); o.frequency.linearRampToValueAtTime(150, now + 0.15); o.frequency.linearRampToValueAtTime(50, now + 0.6); });
  }
  hit(strength){
    if (!this.ready) return;
    const c = this.ctx, now = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = 'lowpass'; f.frequency.value = 500;
    g.gain.setValueAtTime(0.7*Math.min(1, strength), now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(now); s.stop(now + 0.4);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(90, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.2);
    og.gain.setValueAtTime(0.5*Math.min(1, strength), now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o.connect(og); og.connect(this.master); o.start(now); o.stop(now + 0.3);
  }
  // car horn: two notes a third apart (a classic twin-tone horn), buzzy square waves through a horn-shaped band-pass.
  // Each driver gets their own pitch. hornOn(key, vol, pan) starts it (held), hornOff(key) stops it; vol/pan can be updated.
  hornOn(key, vol = 1, pan = 0, pitch = 1){
    if (!this.ready) return;
    this.horns = this.horns || new Map();
    if (this.horns.has(key)){ this.hornAt(key, vol, pan); return; }
    const c = this.ctx, now = c.currentTime, out = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900*pitch; bp.Q.value = 1.4;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    const oscs = [415, 523].map(f => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f*pitch; o.connect(bp); o.start(now); return o; });
    bp.connect(lp); lp.connect(out); if (p){ p.pan.value = pan; out.connect(p); p.connect(this.master); } else out.connect(this.master);
    out.gain.setValueAtTime(0.0001, now); out.gain.exponentialRampToValueAtTime(Math.max(0.001, 0.32*vol), now + 0.02);
    const h = {out, p, oscs, until:now + 4};   // a held horn never sounds longer than 4 s
    this.horns.set(key, h);
    h.timer = setTimeout(() => this.hornOff(key), 4000);
  }
  hornAt(key, vol, pan){
    const h = this.horns && this.horns.get(key); if (!h) return;
    const now = this.ctx.currentTime;
    h.out.gain.setTargetAtTime(Math.max(0.0001, 0.32*vol), now, 0.05); if (h.p) h.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, 0.05);
  }
  hornOff(key){
    const h = this.horns && this.horns.get(key); if (!h) return;
    this.horns.delete(key); clearTimeout(h.timer);
    const now = this.ctx.currentTime;
    h.out.gain.cancelScheduledValues(now); h.out.gain.setTargetAtTime(0.0001, now, 0.03);
    h.oscs.forEach(o => o.stop(now + 0.2));
  }
  hornsOff(){ if (this.horns) [...this.horns.keys()].forEach(k => this.hornOff(k)); }
  beep(high){
    if (!this.ready) return;
    const c = this.ctx, now = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.value = high ? 1320 : 660;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.18, now + 0.01); g.gain.exponentialRampToValueAtTime(0.001, now + (high ? 0.6 : 0.25));
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.7);
  }
  chime(){ // drift points banked
    if (!this.ready) return;
    const c = this.ctx, now = c.currentTime;
    [880, 1320].forEach((fr, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, now + i*0.07); g.gain.exponentialRampToValueAtTime(0.12, now + i*0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, now + i*0.07 + 0.3);
      o.connect(g); g.connect(this.master); o.start(now + i*0.07); o.stop(now + i*0.07 + 0.35); });
  }
}
