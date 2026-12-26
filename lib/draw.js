// Draws the result card with the game's own code, taken from index.html, so the two can never look different.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const root = process.cwd();
// The card asks for "Nunito", then these fallbacks. Each one is another alphabet of the same font.
for (const [set, family] of [['latin', 'Nunito'], ['latin-ext', 'Trebuchet MS'], ['cyrillic', 'Segoe UI']])
  for (const w of [700, 800, 900]) GlobalFonts.registerFromPath(join(root, 'fonts', `nunito-${set}-${w}-normal.woff2`), family);

const html = readFileSync(join(root, 'index.html'), 'utf8').replace(/\r/g, '');
const cut = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('index.html changed: cannot find ' + from);
  return html.slice(a, b);
};
const code = [
  cut('const pct=(a,p)', '\n'),
  cut('const LEAD=600', '/* ================= physics'),
  cut('const G=720', '\n'),
  cut('const INK=', '\n'),
  cut('const DISP=', 'const COINS='),
  cut('function turf(', '\nfunction draw('),
  cut('function makeCard(', '\nconst A='),
].join('\n');

export const draw = new Function('document', 'run', 'who', 'SITE', `
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,CALM=true,clock=0;
  ${code}
  challenge={};track=buildTrack(run.vals,run.owner,run.peak);
  const car={likes:run.coins},time=run.time,endReason=run.end,player=()=>run.by;
  return makeCard(run.pct,true);
`).bind(null, { createElement: () => createCanvas(1, 1) });

// Letters the font lacks (emoji, some alphabets) would print as empty boxes, so leave them out.
export const readable = s => String(s || '').replace(/[^\u0020-\u007e\u00a0-\u024f\u0400-\u045f\u2013-\u2026]/g, '').replace(/\s+/g, ' ').trim().slice(0, 50);
