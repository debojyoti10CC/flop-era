import { read, site } from '../lib/link.js';

// The page behind a shared link. X reads the tags; people go straight on to the game.
export default function handler(req, res) {
  const run = read(req), home = 'https://' + site(req);
  if (!run) { res.statusCode = 302; res.setHeader('Location', '/'); return res.end(); }
  const who = run.by ? '@' + run.by : 'A friend';
  const whose = !run.owner ? 'this' : run.by.toLowerCase() === run.owner.toLowerCase() ? 'their' : `@${run.owner}'s`;
  const title = `Can you beat ${run.pct}%?`, about = `${who} survived ${run.pct}% of ${whose} flop era. Same road, your turn.`;
  const q = run.query.replace(/&/g, '&amp;'), img = `${home}/api/card?${q}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400');
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Flop Era">
<meta property="og:title" content="${title}"><meta property="og:description" content="${about}">
<meta property="og:url" content="${home}/s?${q}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1286"><meta property="og:image:height" content="675">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${about}"><meta name="twitter:image" content="${img}"><meta name="twitter:image:alt" content="${about}">
<meta name="viewport" content="width=device-width"></head>
<body><a href="/#${q}">Play this road</a><script>location.replace('/#'+${JSON.stringify(run.query)})</script></body></html>`);
}
