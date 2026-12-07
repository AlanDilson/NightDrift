// Walkie-talkie: push-to-talk voice between players in an online race.
// While the talk button is held, the microphone is sampled at 16 kHz, packed as 8-bit µ-law
// (16 KB/s, phone-call quality) and sent over the game's WebSocket; the server passes it to the
// other racers, who hear it through a small radio filter (thin, slightly crunchy, like a handheld).
const RATE = 16000;

// G.711 µ-law: 16-bit sample <-> 8-bit code
function muEnc(x){
  let s = Math.max(-1, Math.min(1, x))*32635, sign = s < 0 ? 0x80 : 0; if (sign) s = -s;
  s += 132; let exp = 7; for (let m = 0x4000; (s & m) === 0 && exp > 0; m >>= 1) exp--;
  return ~(sign | (exp << 4) | ((s >> (exp + 3)) & 0x0f)) & 0xff;
}
const MU = new Float32Array(256);
for (let i = 0; i < 256; i++){ const u = ~i & 0xff, sign = u & 0x80, exp = (u >> 4) & 7, man = u & 0x0f;
  const v = (((man << 3) + 132) << exp) - 132; MU[i] = (sign ? -v : v)/32768; }

export class Radio {
  constructor(sfx, send){ this.sfx = sfx; this.send = send; this.stream = null; this.talking = false; this.peers = new Map(); this.pos = 0; this.acc = 0; this.accN = 0; this.out = []; }
  get ready(){ return !!this.stream; }

  // opens the microphone (asks permission the first time); resolves true when it is live
  async open(){
    const ctx = this.sfx.ctx; if (!ctx) return false;
    if (this.stream) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try { this.stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true, channelCount:1}}); }
    catch(e){ return false; }
    this.src = ctx.createMediaStreamSource(this.stream);
    this.proc = ctx.createScriptProcessor(2048, 1, 1);
    const sink = ctx.createGain(); sink.gain.value = 0;            // keeps the processor running without playing your own voice back
    this.src.connect(this.proc); this.proc.connect(sink); sink.connect(ctx.destination);
    this.proc.onaudioprocess = e => this.capture(e.inputBuffer.getChannelData(0), ctx.sampleRate);
    return true;
  }
  // resample to 16 kHz by averaging, encode, send in packets of ~85 ms
  capture(inp, sr){
    if (!this.talking) return;
    const step = sr/RATE;
    for (let i = 0; i < inp.length; i++){
      this.acc += inp[i]; this.accN++; this.pos += 1;
      if (this.pos >= step){ this.pos -= step; this.out.push(muEnc(this.acc/this.accN*1.6)); this.acc = 0; this.accN = 0; }
    }
    if (this.out.length >= 1360){ this.send(new Uint8Array(this.out).buffer); this.out = []; }
  }
  talk(on){
    this.talking = on;
    if (!on && this.out.length){ this.send(new Uint8Array(this.out).buffer); this.out = []; }
  }
  // voice from another player: queue it right after what is already playing for them
  play(id, bytes){
    const ctx = this.sfx.ctx; if (!ctx || !this.sfx.master || !bytes.length) return;
    let p = this.peers.get(id);
    if (!p){
      // radio sound: cut lows and highs, a little drive, then into the game's mix
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3300;
      const ws = ctx.createWaveShaper(), curve = new Float32Array(256);
      for (let i = 0; i < 256; i++){ const x = i/128 - 1; curve[i] = Math.tanh(x*2.2)/Math.tanh(2.2); }
      ws.curve = curve;
      const g = ctx.createGain(); g.gain.value = 1.5;
      hp.connect(lp); lp.connect(ws); ws.connect(g); g.connect(this.sfx.master);
      p = {input:hp, next:0}; this.peers.set(id, p);
    }
    const buf = ctx.createBuffer(1, bytes.length, RATE), d = buf.getChannelData(0);
    for (let i = 0; i < bytes.length; i++) d[i] = MU[bytes[i]];
    const now = ctx.currentTime;
    if (p.next < now + 0.04 || p.next > now + 1.2) p.next = now + 0.15;   // small buffer against network jitter
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(p.input); s.start(p.next); p.next += buf.duration;
  }
  // after the race: let go of the microphone so the phone's mic indicator turns off
  close(){
    this.talking = false; this.out = [];
    if (this.stream){ this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
    try { this.src && this.src.disconnect(); this.proc && this.proc.disconnect(); } catch(e){}
    this.src = this.proc = null;
  }
}
