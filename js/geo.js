/* Padosi geo maths. No dependencies; runs in the side panel and in Node tests. */
(() => {
  const G = (globalThis.PG = globalThis.PG || {});
  const R = 6371008.8;
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  /** metres between {lat,lng} points */
  G.dist = (a, b) => {
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  };

  /** local flat projection around an origin, metres */
  G.projector = (o) => {
    const kx = Math.cos(rad(o.lat)) * (Math.PI / 180) * R, ky = (Math.PI / 180) * R;
    return {
      xy: (p) => [(p.lng - o.lng) * kx, (p.lat - o.lat) * ky],
      ll: (x, y) => ({ lat: o.lat + y / ky, lng: o.lng + x / kx }),
    };
  };

  /** point at distance d (m) and bearing b (deg) */
  G.offset = (o, d, b) => {
    const dr = d / R, br = rad(b), la = rad(o.lat), lo = rad(o.lng);
    const la2 = Math.asin(Math.sin(la) * Math.cos(dr) + Math.cos(la) * Math.sin(dr) * Math.cos(br));
    const lo2 = lo + Math.atan2(Math.sin(br) * Math.sin(dr) * Math.cos(la), Math.cos(dr) - Math.sin(la) * Math.sin(la2));
    return { lat: deg(la2), lng: deg(lo2) };
  };

  G.bearing = (a, b) => {
    const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
    const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
    return (deg(Math.atan2(y, x)) + 360) % 360;
  };

  const segDist = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };

  /** shortest distance (m) from origin o to a polyline [{lat,lng}] */
  G.distToLine = (o, line) => {
    if (!line?.length) return Infinity;
    const pr = G.projector(o);
    let best = Infinity, prev = pr.xy(line[0]);
    if (line.length === 1) return Math.hypot(prev[0], prev[1]);
    for (let i = 1; i < line.length; i++) {
      const cur = pr.xy(line[i]);
      best = Math.min(best, segDist(0, 0, prev[0], prev[1], cur[0], cur[1]));
      prev = cur;
    }
    return best;
  };

  /** point in polygon (ring of [x,y]) */
  const inRing = (x, y, ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-12) + xi) inside = !inside;
    }
    return inside;
  };

  /** distance from o to a polygon (0 if inside) */
  G.distToPolygon = (o, ring) => {
    const pr = G.projector(o);
    const xy = ring.map(pr.xy);
    if (inRing(0, 0, xy)) return 0;
    return G.distToLine(o, ring);
  };

  /** polygon area in m² */
  G.area = (ring) => {
    if (!ring?.length) return 0;
    const pr = G.projector(ring[0]);
    const xy = ring.map(pr.xy);
    let s = 0;
    for (let i = 0, j = xy.length - 1; i < xy.length; j = i++) s += (xy[j][0] + xy[i][0]) * (xy[j][1] - xy[i][1]);
    return Math.abs(s / 2);
  };

  /** share (0..1) of a circle of radius r covered by any of the polygons — grid sampling */
  G.coverShare = (o, polys, r = 500, step = 25) => {
    const pr = G.projector(o);
    const P = polys.map((ring) => {
      const xy = ring.map(pr.xy);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of xy) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      return { xy, x0, y0, x1, y1 };
    }).filter((p) => p.x1 > -r && p.x0 < r && p.y1 > -r && p.y0 < r);
    let n = 0, hit = 0;
    for (let x = -r; x <= r; x += step) for (let y = -r; y <= r; y += step) {
      if (x * x + y * y > r * r) continue;
      n++;
      for (const p of P) if (x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1 && inRing(x, y, p.xy)) { hit++; break; }
    }
    return n ? hit / n : 0;
  };

  /** walking minutes for a straight-line distance (streets add ~30%, 80 m per minute) */
  G.walkMin = (m) => Math.max(1, Math.round((m * 1.3) / 80));
  /** rough driving minutes without live traffic: slow inside the city, faster on long highway runs */
  G.driveMin = (m) => {
    const km = (m * 1.35) / 1000;
    const kmh = km < 5 ? 22 : km < 15 ? 28 : 40;
    return Math.max(2, Math.round((km / kmh) * 60));
  };

  G.fmtDist = (m) => (m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9950 ? 1 : 0)} km`);
  G.fmtMin = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`);

  // ---------- sun ----------
  /** sun azimuth (deg from north, clockwise) and elevation (deg) — NOAA simplified, good to ~1° */
  G.sunPos = (date, lat, lng) => {
    const d = date.getTime() / 864e5 + 2440587.5 - 2451545.0;
    const g = rad((357.529 + 0.98560028 * d) % 360);
    const q = (280.459 + 0.98564736 * d) % 360;
    const L = rad((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360);
    const e = rad(23.439 - 0.00000036 * d);
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    const lst = rad(((gmst * 15 + lng) % 360 + 360) % 360);
    const ha = lst - ra;
    const la = rad(lat);
    const el = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
    return { az: (deg(az) + 360) % 360, el: deg(el) };
  };

  /** sun path for a day (local IST 5:00–19:30 every 30 min), only points above the horizon */
  G.sunDay = (lat, lng, year, month, day) => {
    const out = [];
    for (let m = 5 * 60; m <= 19.5 * 60; m += 30) {
      const utc = Date.UTC(year, month - 1, day, 0, 0) + (m - 330) * 6e4; // IST = UTC+5:30
      const p = G.sunPos(new Date(utc), lat, lng);
      if (p.el > 0) out.push({ ...p, hour: m / 60 });
    }
    return out;
  };

  const FACINGS = { north: 0, 'north-east': 45, northeast: 45, east: 90, 'south-east': 135, southeast: 135, south: 180, 'south-west': 225, southwest: 225, west: 270, 'north-west': 315, northwest: 315 };
  /** "East facing", "facing: North-East" → bearing */
  G.parseFacing = (text) => {
    const m = String(text || '').toLowerCase().match(/\b(north[- ]?east|north[- ]?west|south[- ]?east|south[- ]?west|north|south|east|west)\b[\s-]*facing|facing\s*[:\-]?\s*(north[- ]?east|north[- ]?west|south[- ]?east|south[- ]?west|north|south|east|west)\b/);
    if (!m) return null;
    const k = (m[1] || m[2]).replace(' ', '-');
    return { label: k.replace(/(^|-)\w/g, (c) => c.toUpperCase()), bearing: FACINGS[k] ?? FACINGS[k.replace('-', '')] };
  };

  // ---------- Indian AQI (CPCB) from PM2.5 / PM10 ----------
  const BP = {
    pm25: [[0, 30, 0, 50], [31, 60, 51, 100], [61, 90, 101, 200], [91, 120, 201, 300], [121, 250, 301, 400], [251, 500, 401, 500]],
    pm10: [[0, 50, 0, 50], [51, 100, 51, 100], [101, 250, 101, 200], [251, 350, 201, 300], [351, 430, 301, 400], [431, 1000, 401, 500]],
  };
  const sub = (v, t) => {
    if (v == null || isNaN(v)) return null;
    v = Math.round(v);
    for (const [bl, bh, il, ih] of BP[t]) if (v >= bl && v <= bh) return Math.round(il + ((ih - il) * (v - bl)) / (bh - bl));
    return 500;
  };
  G.indianAQI = (pm25, pm10) => {
    const s = [sub(pm25, 'pm25'), sub(pm10, 'pm10')].filter((x) => x != null);
    if (!s.length) return null;
    const v = Math.max(...s);
    const cat = v <= 50 ? 'Good' : v <= 100 ? 'Satisfactory' : v <= 200 ? 'Moderate' : v <= 300 ? 'Poor' : v <= 400 ? 'Very poor' : 'Severe';
    return { value: v, category: cat };
  };
})();
