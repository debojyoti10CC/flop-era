// Reads a shared link. Everything is checked here, so the page and the picture only ever see clean values.
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const handle = s => String(s || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 15);
const num = (v, max) => Math.min(max, Math.max(0, Number(v) || 0));

export function read(req) {
  const q = new URL(req.url, 'http://x').searchParams, g = q.get('g') || '';
  if (g.length < 10 || g.length > 480 || g.length % 2 || /[^0-9A-Za-z]/.test(g)) return null;
  const v = [];
  for (let i = 0; i < g.length; i += 2) v.push((A.indexOf(g[i]) * 62 + A.indexOf(g[i + 1])) / 3843);
  const top = Math.max(...v);
  if (top <= 0) return null;
  const owner = handle(q.get('h')), pct = Math.floor(num(q.get('s'), 100));
  const r = {
    vals: v.map(n => n / top), owner, by: q.has('b') ? handle(q.get('b')) : owner, pct,
    time: num(q.get('k'), 9999), coins: Math.floor(num(q.get('c'), 1e9)), peak: Math.round(num(q.get('p'), 1e10)),
    end: pct === 100 ? 'win' : q.get('e') === 'f' ? 'fuel' : 'crash',
  };
  const out = new URLSearchParams({ g, s: r.pct, k: r.time.toFixed(1), c: r.coins, e: r.end[0] });
  if (owner) out.set('h', owner);
  if (r.by.toLowerCase() !== owner.toLowerCase()) out.set('b', r.by || '-');
  if (r.peak) out.set('p', r.peak);
  r.query = out.toString();
  return r;
}

export const site = req => process.env.VERCEL_PROJECT_PRODUCTION_URL || String(req.headers.host || '').replace(/[^\w.:-]/g, '');
