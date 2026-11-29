/* A drawn neighbourhood in isometric view: the 2D map on the ground (roads, park, lake, walking rings)
 * with 3D buildings and trees standing on it. Same colours as the app. Deterministic, no data needed. */
(() => {
  const COS = Math.cos(Math.PI / 6), SIN = 0.5, S = 9; // metres → px scale is S per grid unit
  const P = (x, y, z = 0) => [(x - y) * COS * S, (x + y) * SIN * S - z * S];
  const pts = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, v * f))); return `rgb(${c.join(',')})`; };
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  function scene(opts = {}) {
    const N = 40, out = [];
    // ground
    out.push(`<polygon points="${pts([P(0, 0), P(N, 0), P(N, N), P(0, N)])}" fill="#ECEAE3"/>`);
    out.push(`<polygon points="${pts([P(0, N), P(N, N), P(N, N, -1.2), P(0, N, -1.2)])}" fill="#D9D5CA"/><polygon points="${pts([P(N, 0), P(N, N), P(N, N, -1.2), P(N, 0, -1.2)])}" fill="#CFCABD"/>`);
    // lake and park (2D map layer)
    out.push(`<polygon points="${pts([P(27, 2), P(38, 2), P(38, 11), P(31, 13), P(27, 9)])}" fill="#A9CFEE"/>`);
    out.push(`<polygon points="${pts([P(3, 27), P(12, 27), P(12, 37), P(3, 37)])}" fill="#CFE3C6"/>`);
    // roads
    const road = (x0, y0, x1, y1, w, col = '#FFFFFF') => out.push(`<polygon points="${pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])}" fill="${col}" stroke="#BDB8AC" stroke-width=".8"/>`);
    road(0, 18.5, N, 21.5, 3, '#FFDF9A');
    road(18.5, 0, 21.5, N, 3);
    road(0, 9, N, 10.2, 1.2); road(9, 0, 10.2, N, 1.2); road(30, 0, 31.2, N, 1.2); road(0, 30, N, 31.2, 1.2);
    // walking rings around the flat (dashed, on the ground)
    const cx = 25, cy = 25;
    for (const [r, col] of [[6, '#1E8F55'], [11, '#79C79B']]) { const [x, y] = P(cx, cy); out.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * Math.SQRT2 * COS * S).toFixed(1)}" ry="${(r * Math.SQRT2 * SIN * S).toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="6 6"/>`); }
    // metro line (on the ground)
    const [mx0, my0] = P(0, 14), [mx1, my1] = P(N, 14);
    out.push(`<line x1="${mx0}" y1="${my0}" x2="${mx1}" y2="${my1}" stroke="#6A47F0" stroke-width="4" stroke-linecap="round"/>`);
    // things that stand up: buildings and trees, sorted back to front
    const items = [];
    const blocks = [[1, 1], [11, 1], [22, 1], [1, 11], [11, 11], [22, 11], [32, 22], [11, 22], [22, 22], [32, 32], [22, 32], [13, 32]];
    for (const [bx, by] of blocks) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = bx + i * 4 + 0.4, y = by + j * 3.6 + 0.4;
      if (x > 26 && x < 39 && y < 13) continue; // lake
      const tall = rnd() < 0.18;
      items.push({ k: 'b', x, y, w: 3.2, d: 2.8, h: tall ? 9 + rnd() * 9 : 1.4 + rnd() * 2.6 });
    }
    items.push({ k: 'b', x: 23.6, y: 23.8, w: 3, d: 2.6, h: 6.2, flat: true });
    for (let i = 0; i < 26; i++) items.push({ k: 't', x: 3.6 + rnd() * 8, y: 27.6 + rnd() * 8.8, h: 1.6 + rnd() * 1.2 });
    for (let i = 0; i < 14; i++) items.push({ k: 't', x: 0.5 + rnd() * 39, y: [11.2, 21.8, 31.6][i % 3] + rnd() * 0.6, h: 1.4 + rnd() });
    items.sort((a, b) => a.x + a.y - (b.x + b.y));
    // the 3D view's paints (MOTION.md): white, lavender, sky, mint, blush, blue-grey, one per building
    const PAINT = ['#FFFFFF', '#D3CBFF', '#BCD8FA', '#C0EBD2', '#FAC6D6', '#D2DAEA'];
    const HC = (it) => PAINT[Math.floor(it.x * 7 + it.y * 13) % 6];
    for (const it of items) {
      if (it.k === 't') {
        const [x, y] = P(it.x, it.y, 0), [tx, ty] = P(it.x, it.y, it.h);
        out.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="#6E5236" stroke-width="2"/><circle cx="${tx.toFixed(1)}" cy="${(ty - 3).toFixed(1)}" r="${(5 + it.h * 1.4).toFixed(1)}" fill="#3C7F35"/><circle cx="${(tx - 2).toFixed(1)}" cy="${(ty - 5).toFixed(1)}" r="${(2.4 + it.h * 0.6).toFixed(1)}" fill="#5E9E45"/>`);
        continue;
      }
      const { x, y, w, d, h } = it, col = it.flat ? '#FFB627' : HC(it);
      out.push(`<polygon points="${pts([P(x, y + d), P(x + w, y + d), P(x + w, y + d, h), P(x, y + d, h)])}" fill="${shade(col, 0.82)}"/>`);
      out.push(`<polygon points="${pts([P(x + w, y), P(x + w, y + d), P(x + w, y + d, h), P(x + w, y, h)])}" fill="${shade(col, 0.68)}"/>`);
      out.push(`<polygon points="${pts([P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)])}" fill="${col}"/>`);
      if (it.flat) { const [px, py] = P(x + w / 2, y + d / 2, h); out.push(`<g transform="translate(${(px - 13).toFixed(1)} ${(py - 40).toFixed(1)})"><path d="M13 1C7 1 2.5 5.5 2.5 11.2 2.5 18.5 13 31 13 31s10.5-12.5 10.5-19.8C23.5 5.5 19 1 13 1z" fill="#1D1B4B" stroke="#FFB627" stroke-width="2"/><path d="M8 12.5 13 8l5 4.5V17H8z" fill="#FFB627"/></g>`); }
    }
    // sun
    if (opts.sun !== false) out.push(`<circle cx="${(P(N, 0)[0] - 40).toFixed(1)}" cy="-150" r="22" fill="#FFB627"/><circle cx="${(P(N, 0)[0] - 40).toFixed(1)}" cy="-150" r="34" fill="#FFB627" opacity=".25"/>`);
    const minX = P(0, N)[0] - 10, maxX = P(N, 0)[0] + 10;
    return `<svg viewBox="${minX.toFixed(0)} -200 ${(maxX - minX).toFixed(0)} ${(N * S + 230).toFixed(0)}" role="img" aria-label="${opts.label || 'A neighbourhood drawn in 3D: roads, a lake, a park, walking rings, buildings and trees, with the flat highlighted'}">${out.join('')}</svg>`;
  }
  for (const el of document.querySelectorAll('[data-iso]')) { seed = 7; el.innerHTML = scene({ label: el.dataset.label }); }
})();
