import { read, site } from '../lib/link.js';
import { draw } from '../lib/draw.js';
import { person } from '../lib/person.js';

export default async function handler(req, res) {
  const general = () => { res.statusCode = 302; res.setHeader('Location', '/preview.png'); res.setHeader('Cache-Control', 'no-store'); res.end(); };
  const run = read(req);
  if (!run) return general();
  let who, png;
  try {
    who = await person(run.by);
    png = await draw(run, who, site(req)).encode('png');
  } catch (e) { console.error(e); return general(); }
  res.setHeader('Content-Type', 'image/png');
  // Keep finished cards for a month. If the profile lookup failed, try again soon.
  res.setHeader('Cache-Control', !run.by || who?.img ? 'public, max-age=86400, s-maxage=2592000' : 'public, max-age=60, s-maxage=60');
  res.end(png);
}
