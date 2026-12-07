// Saved progress: coins, owned cars, upgrades, paint. Uses Telegram CloudStorage when available
// so progress follows the player between devices, with localStorage as a fallback.
const KEY = 'nightdrift-save-v1';
const tg = () => window.Telegram && window.Telegram.WebApp;
const DEF = () => ({coins:800, owned:['hachi'], sel:'hachi', paint:{}, up:{}, parts:{}, pown:{}, rec:{}, mode:'race', weather:'auto', name:'', quality:'high', cam:'action', ctrl:'buttons', sound:true, best:0, ts:0});

export const save = DEF();

function merge(obj){
  if (!obj || typeof obj !== 'object') return;
  const d = DEF();
  for (const k of Object.keys(d)) if (obj[k] !== undefined && typeof obj[k] === typeof d[k]) save[k] = obj[k];
  if (!Array.isArray(save.owned) || !save.owned.length) save.owned = d.owned;
}

export function load(){
  try { merge(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch(e){}
  return new Promise(resolve => {
    const cs = tg() && tg().CloudStorage;
    if (!cs || !tg().isVersionAtLeast || !tg().isVersionAtLeast('6.9')) return resolve(save);
    const done = setTimeout(() => resolve(save), 2500);
    try {
      cs.getItem(KEY, (err, val) => {
        clearTimeout(done);
        if (!err && val){ try { const o = JSON.parse(val); if ((o.ts || 0) > (save.ts || 0)) merge(o); } catch(e){} }
        resolve(save);
      });
    } catch(e){ clearTimeout(done); resolve(save); }
  });
}

export function persist(){
  save.ts = Date.now();
  const s = JSON.stringify(save);
  try { localStorage.setItem(KEY, s); } catch(e){}
  try { const cs = tg() && tg().CloudStorage; if (cs && tg().isVersionAtLeast('6.9')) cs.setItem(KEY, s, () => {}); } catch(e){}
}
