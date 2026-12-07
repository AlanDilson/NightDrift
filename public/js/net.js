// WebSocket client for online rooms.
export class Net {
  constructor(on){ this.on = on; this.ws = null; this.id = 0; this.queue = []; this.ping = null; }
  get open(){ return this.ws && this.ws.readyState === 1; }
  connect(){
    if (this.ws && this.ws.readyState <= 1) return;
    let ws;
    try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); }
    catch(e){ this.on.close && this.on.close(); return; }
    this.ws = ws; ws.binaryType = 'arraybuffer';
    ws.onopen = () => { for (const m of this.queue) ws.send(m); this.queue = []; this.ping = setInterval(() => this.send({t:'ping'}), 20000); };
    ws.onmessage = e => { if (typeof e.data !== 'string'){ this.on.voice && this.on.voice(e.data); return; } let m; try { m = JSON.parse(e.data); } catch(err){ return; } if (m.t === 'welcome') this.id = m.id; const f = this.on[m.t]; if (f) f(m); };
    ws.onclose = () => { clearInterval(this.ping); if (this.ws === ws){ this.ws = null; this.queue = []; this.on.close && this.on.close(); } };
    ws.onerror = () => {};
  }
  send(obj){ const s = JSON.stringify(obj); if (this.open) this.ws.send(s); else if (this.ws) this.queue.push(s); }
  sendBinary(buf){ if (this.open) this.ws.send(buf); }
  disconnect(){ if (this.ws){ const w = this.ws; this.ws = null; w.close(); } clearInterval(this.ping); }
}
