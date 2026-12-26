// Name and photo for a public X handle. X gives up on slow pictures, so this never waits long.
import { loadImage } from '@napi-rs/canvas';
import { readable } from './draw.js';

const get = async (url, ms) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { 'user-agent': 'flop-era' } });
  if (!r.ok) throw new Error('status ' + r.status);
  return r;
};
const photo = async url => {
  const r = await get(url, 2000);
  if (!/^image\/(png|jpe?g|webp)/.test(r.headers.get('content-type') || '') || +r.headers.get('content-length') > 2e6) throw new Error('not a photo');
  return loadImage(Buffer.from(await r.arrayBuffer()));
};

export async function person(at) {
  if (!at) return null;
  const ask = async (base, pick) => { const d = pick(await (await get(base + at, 2200)).json()); if (!d?.at) throw new Error('nobody'); return d; };
  const spare = photo(`https://unavatar.io/x/${at}?fallback=false`).catch(() => null);
  const d = await Promise.any([
    ask('https://api.fxtwitter.com/', j => j.user && { name: j.user.name, at: j.user.screen_name, pic: j.user.avatar_url }),
    ask('https://api.vxtwitter.com/', j => ({ name: j.name, at: j.screen_name, pic: j.profile_image_url })),
  ]).catch(() => null);
  const pic = /^https:\/\/pbs\.twimg\.com\//.test(d?.pic || '') ? d.pic.replace(/_normal(?=\.\w+$)/, '_400x400') : '';
  const img = (pic && await photo(pic).catch(() => null)) || await spare;
  return d || img ? { name: readable(d?.name) || '@' + at, at, img } : null;
}
