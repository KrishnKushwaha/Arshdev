/**
 * Placeholder artwork so the galleries look finished before real images arrive.
 * Every function returns an SVG data URI. Swap them out in src/data/works.js
 * for real files (e.g. '/works/my-site.jpg' placed in /public/works/).
 */
const enc = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

function rng(seed) {
  let s = 0;
  for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A browser-style website screenshot (16:10). */
export function siteShot(seed, accent, title = '') {
  const r = rng(seed);
  const hero = r() > 0.5;
  const cols = 2 + Math.floor(r() * 2);
  const cards = Array.from({ length: cols }, (_, i) => {
    const w = (1040 - (cols - 1) * 24) / cols;
    const x = 80 + i * (w + 24);
    return `<rect x="${x}" y="470" width="${w}" height="150" rx="14" fill="#fff" fill-opacity=".9"/>
      <rect x="${x + 20}" y="490" width="${w * 0.4}" height="12" rx="6" fill="${accent}" fill-opacity=".55"/>
      <rect x="${x + 20}" y="516" width="${w * 0.75}" height="8" rx="4" fill="#1A1818" fill-opacity=".14"/>
      <rect x="${x + 20}" y="534" width="${w * 0.6}" height="8" rx="4" fill="#1A1818" fill-opacity=".14"/>`;
  }).join('');
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".18"/><stop offset="1" stop-color="${accent}" stop-opacity=".42"/></linearGradient></defs>
  <rect width="1200" height="750" fill="#F4F1EE"/><rect width="1200" height="750" fill="url(#g)"/>
  <rect x="80" y="40" width="120" height="16" rx="8" fill="#1A1818" fill-opacity=".8"/>
  <g fill="#1A1818" fill-opacity=".35"><rect x="760" y="44" width="70" height="9" rx="4"/><rect x="850" y="44" width="70" height="9" rx="4"/><rect x="940" y="44" width="70" height="9" rx="4"/></g>
  <rect x="1040" y="34" width="80" height="30" rx="15" fill="#1A1818"/>
  <text x="80" y="${hero ? 200 : 180}" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="${hero ? 74 : 64}" fill="#1A1818" letter-spacing="-2">${title}</text>
  <rect x="80" y="${hero ? 240 : 220}" width="520" height="14" rx="7" fill="#1A1818" fill-opacity=".2"/>
  <rect x="80" y="${hero ? 266 : 246}" width="420" height="14" rx="7" fill="#1A1818" fill-opacity=".2"/>
  <rect x="80" y="${hero ? 320 : 300}" width="160" height="48" rx="24" fill="${accent}"/>
  <circle cx="${880 + r() * 80}" cy="${230 + r() * 40}" r="${120 + r() * 40}" fill="${accent}" fill-opacity=".55"/>
  <rect x="${760 + r() * 60}" y="${180 + r() * 50}" width="200" height="200" rx="28" fill="#fff" fill-opacity=".6" transform="rotate(${-10 + r() * 20} 900 280)"/>
  ${cards}
</svg>`);
}

/** A cinematic 16:9 video poster. */
export function videoPoster(seed, accent, title = '') {
  const r = rng(seed);
  const hue = Math.floor(r() * 360);
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <defs>
    <radialGradient id="a" cx="${30 + r() * 40}%" cy="${30 + r() * 30}%" r="80%"><stop offset="0" stop-color="hsl(${hue} 60% 62%)"/><stop offset=".45" stop-color="${accent}"/><stop offset="1" stop-color="#0d0b0b"/></radialGradient>
    <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#a)"/>
  <circle cx="${300 + r() * 1000}" cy="${200 + r() * 400}" r="${160 + r() * 140}" fill="#fff" fill-opacity=".08"/>
  <rect width="1600" height="900" fill="url(#b)"/>
  <rect y="0" width="1600" height="70" fill="#000"/><rect y="830" width="1600" height="70" fill="#000"/>
  <text x="90" y="760" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="84" fill="#fff" letter-spacing="-2">${title}</text>
</svg>`);
}

/** Graphic design artwork: logo marks, posters and social creatives. */
export function designArt(seed, accent, kind = 'logo', title = '') {
  const r = rng(seed);
  const bg = r() > 0.5 ? '#F4EFE9' : '#1A1818';
  const ink = bg === '#1A1818' ? '#F4EFE9' : '#1A1818';
  let body = '';
  if (kind === 'logo') {
    const n = 3 + Math.floor(r() * 4);
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return `${600 + Math.cos(a) * 170},${430 + Math.sin(a) * 170}`;
    }).join(' ');
    body = `<polygon points="${pts}" fill="${accent}"/><circle cx="600" cy="430" r="70" fill="${bg}"/>
      <text x="600" y="760" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="76" fill="${ink}" letter-spacing="-1">${title}</text>`;
  } else if (kind === 'poster') {
    body = `<rect x="120" y="120" width="960" height="960" fill="${accent}"/>
      <circle cx="${400 + r() * 400}" cy="${400 + r() * 300}" r="${200 + r() * 120}" fill="${bg}" fill-opacity=".9"/>
      <text x="140" y="1180" font-family="Onest,Arial,sans-serif" font-weight="800" font-size="120" fill="${ink}" letter-spacing="-4">${title}</text>`;
  } else {
    body = Array.from({ length: 9 }, (_, i) => {
      const x = 100 + (i % 3) * 340, y = 160 + Math.floor(i / 3) * 340;
      const on = r() > 0.45;
      return `<rect x="${x}" y="${y}" width="320" height="320" rx="24" fill="${on ? accent : ink}" fill-opacity="${on ? 1 : 0.08}"/>`;
    }).join('') + `<text x="100" y="120" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="64" fill="${ink}">${title}</text>`;
  }
  const h = kind === 'poster' ? 1500 : 1200;
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${h}"><rect width="1200" height="${h}" fill="${bg}"/>${body}</svg>`);
}

/** A phone app screen (9:19.5). */
export function appScreen(seed, accent, title = '', variant = 0) {
  const r = rng(seed + variant);
  const rows = Array.from({ length: 4 }, (_, i) => `
    <rect x="40" y="${560 + i * 150}" width="640" height="128" rx="28" fill="#fff"/>
    <rect x="64" y="${584 + i * 150}" width="80" height="80" rx="22" fill="${accent}" fill-opacity="${0.35 + r() * 0.6}"/>
    <rect x="168" y="${600 + i * 150}" width="${200 + r() * 200}" height="18" rx="9" fill="#1A1818" fill-opacity=".75"/>
    <rect x="168" y="${634 + i * 150}" width="${120 + r() * 200}" height="14" rx="7" fill="#1A1818" fill-opacity=".25"/>`).join('');
  const chart = Array.from({ length: 7 }, (_, i) => {
    const hh = 60 + r() * 150;
    return `<rect x="${90 + i * 82}" y="${470 - hh}" width="44" height="${hh}" rx="12" fill="#fff" fill-opacity="${i === 4 ? 1 : 0.45}"/>`;
  }).join('');
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1560">
  <rect width="720" height="1560" fill="#F2EFEB"/>
  <rect width="720" height="520" fill="${accent}"/>
  <text x="40" y="170" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="60" fill="#fff" letter-spacing="-1">${variant === 0 ? title : variant === 1 ? 'Overview' : 'Activity'}</text>
  <rect x="40" y="200" width="260" height="18" rx="9" fill="#fff" fill-opacity=".5"/>
  ${chart}
  ${rows}
  <rect x="40" y="1420" width="640" height="100" rx="50" fill="#1A1818"/>
  <g fill="#fff" fill-opacity=".85"><circle cx="160" cy="1470" r="14"/><circle cx="300" cy="1470" r="14"/><circle cx="420" cy="1470" r="14"/><circle cx="560" cy="1470" r="14"/></g>
</svg>`);
}
