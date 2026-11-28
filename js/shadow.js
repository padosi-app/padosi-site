/* Padosi — sun, light and ground shadows for the 3D views.
 * A shadow is the footprint swept away from the sun by height ÷ tan(sun elevation); we draw the convex hull of
 * the footprint and its shifted copy. Light colour and sky follow the time of day. Shared by the extension and
 * the website. Sun position: PG.sunPos (azimuth in compass degrees, elevation in degrees). */
(() => {
  const D2R = Math.PI / 180;
  const MAX_LEN = 380; // metres: very low sun would otherwise throw shadows across the city

  /** Ground offset (metres east, metres north) of the top of something `h` metres tall. */
  function offset(h, sun) {
    if (!sun || sun.el <= 1.5) return null;
    const len = Math.min(MAX_LEN, h / Math.tan(Math.max(2, sun.el) * D2R));
    const dir = (sun.az + 180) * D2R; // shadows point away from the sun
    return [Math.sin(dir) * len, Math.cos(dir) * len];
  }

  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  /** Shadow polygon (lng/lat ring) for a footprint ring and height; `base` lifts it for things that start above ground (tree crowns). */
  function shadowRing(ring, h, sun, base = 0) {
    const off = offset(h, sun);
    if (!off || h <= 0.5) return null;
    const lat0 = ring[0][1], kx = 111320 * Math.cos(lat0 * D2R), ky = 111320;
    const b = base > 0 ? offset(base, sun) : [0, 0];
    const pts = [];
    for (const [lng, lat] of ring) {
      pts.push([lng + b[0] / kx, lat + b[1] / ky]);
      pts.push([lng + off[0] / kx, lat + off[1] / ky]);
    }
    const hl = hull(pts);
    return hl.length >= 3 ? [...hl, hl[0]] : null;
  }

  /** Shadows for a list of features with properties.h (and optional .min); returns a FeatureCollection. */
  function shadows(features, sun, { heightOf = (f) => f.properties.h, baseOf = (f) => f.properties.min || 0 } = {}) {
    const out = [];
    if (!sun || sun.el <= 1.5) return { type: 'FeatureCollection', features: out };
    for (const f of features) {
      const g = f.geometry; if (!g) continue;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      const h = Math.min(320, Number(heightOf(f)) || 0);
      for (const poly of polys) {
        const r = shadowRing(poly[0], h, sun, Math.min(h * 0.9, Number(baseOf(f)) || 0));
        if (r) out.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [r] } });
      }
    }
    return { type: 'FeatureCollection', features: out };
  }

  const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /** Light and sky for the sun's height: warm and low near sunrise and sunset, white at midday. */
  function look(sun) {
    if (!sun || sun.el <= 1.5) return { light: { anchor: 'map', color: '#C9D4F2', intensity: 0.25, position: [1.4, 110, 60] }, sky: { 'sky-color': '#2E3E73', 'horizon-color': '#6B6FA8', 'fog-color': '#B8BEDA' }, shadowOpacity: 0, warm: 1 };
    const t = Math.max(0, Math.min(1, (sun.el - 4) / 36)); // 0 = golden hour, 1 = high sun
    return {
      light: { anchor: 'map', color: mix('#FFC88E', '#FFF7EA', t), intensity: 0.42 + 0.08 * t, position: [1.5, sun.az, Math.min(68, Math.max(12, 90 - sun.el))] },
      sky: { 'sky-color': mix('#F4A36C', '#7FB8FF', t), 'horizon-color': mix('#FFD6A8', '#E8F1FF', t), 'fog-color': mix('#FBE3CC', '#EEF3FB', t) },
      shadowOpacity: 0.2 + 0.08 * (1 - t),
      warm: 1 - t,
    };
  }

  /** Sun for a local clock time today (or in June / December) at a place, India time. */
  function sunAt(hour, lat, lng, season = 'today') {
    const now = new Date();
    const y = now.getFullYear(), m = season === 'june' ? 5 : season === 'december' ? 11 : now.getMonth(), d = season === 'today' ? now.getDate() : 21;
    const utc = Date.UTC(y, m, d, 0, 0) + (hour * 60 - 330) * 6e4;
    return globalThis.PG.sunPos(new Date(utc), lat, lng);
  }
  const fmtHour = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const ap = hh >= 12 ? 'pm' : 'am'; const h12 = ((hh + 11) % 12) + 1; return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${ap}`; };
  const partOfDay = (h) => (h < 11 ? 'Morning' : h < 14 ? 'Midday' : h < 17 ? 'Afternoon' : 'Evening');
  const compass = (az) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(((az % 360) + 360) % 360 / 45) % 8];

  globalThis.PSHADOW = { offset, hull, shadowRing, shadows, look, sunAt, fmtHour, partOfDay, compass };
})();
