/* Padosi website hero: a live map of a real neighbourhood. It starts flat like Padosi's 2D view and
 * tilts into 3D (buildings rise to their OpenStreetMap heights) as you scroll, or when you press 3D.
 * Map data © OpenStreetMap contributors, tiles by OpenFreeMap (free, no key). */
(() => {
  const FLAT = { lat: 19.1176, lng: 72.906 }; // Hiranandani Gardens, Powai, Mumbai
  const STYLE = 'https://tiles.openfreemap.org/styles/positron';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const stage = document.querySelector('.stage');
  if (!stage) return;
  const fallback = stage.querySelector('.stage-fallback');
  const hint = stage.querySelector('.hint');
  const buttons = [...stage.querySelectorAll('[data-dim]')];

  const showFallback = () => { fallback.hidden = false; stage.querySelector('.dim').hidden = true; stage.querySelector('.legend').hidden = true; if (hint) hint.hidden = true; };
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!gl || !window.maplibregl) return showFallback();

  // the app's base-map colours
  const BASE = { land: '#F1EEE6', landuse: '#ECE6DA', water: '#8FC3F2', waterLine: '#6FB0EC', green: '#BFE3B0', wood: '#A9D99A', casing: '#BDB8AC', road: '#FFFFFF', motorway: '#FFDF9A', rail: '#9AA3AA', label: '#3E4B56', waterLabel: '#2F6F9F' };
  const H = ['min', ['to-number', ['get', 'render_height'], 5], 160];
  const HCOL = ['interpolate', ['linear'], H, 0, '#F6DCC0', 10, '#F1CDB0', 18, '#DED5F2', 35, '#C8BFF0', 80, '#AFA2E8'];
  const GROUP = { metro: '#6A47F0', rail: '#6A47F0', bus: '#6A47F0', fuel: '#6A47F0', school: '#2F6FD6', college: '#2F6FD6', kindergarten: '#2F6FD6', hospital: '#2F6FD6', clinic: '#2F6FD6', pharmacy: '#1D1B4B', grocery: '#1D1B4B', food: '#1D1B4B', atm: '#1D1B4B', gym: '#1D1B4B', market: '#1D1B4B', post: '#1D1B4B', park: '#1E8F55', playground: '#1E8F55', worship: '#E8711A' };
  const ICON = ['match', ['get', 'class'],
    'railway', ['case', ['in', ['get', 'subclass'], ['literal', ['subway', 'light_rail', 'monorail']]], 'sign-metro', 'sign-rail'],
    'bus', 'sign-bus', 'school', 'sign-school', 'college', 'sign-college', 'kindergarten', 'sign-kindergarten',
    'hospital', 'sign-hospital', 'doctors', 'sign-clinic', 'pharmacy', 'sign-pharmacy', 'grocery', 'sign-grocery',
    'park', 'sign-park', 'playground', 'sign-playground', 'place_of_worship', 'sign-worship',
    'cafe', 'sign-food', 'restaurant', 'sign-food', 'fast_food', 'sign-food', 'bank', 'sign-atm', 'atm', 'sign-atm',
    'fitness_centre', 'sign-gym', 'marketplace', 'sign-market', 'fuel', 'sign-fuel', 'post', 'sign-post', ''];

  function tint(style) {
    style.layers = style.layers.filter((l) => l['source-layer'] !== 'building');
    for (const l of style.layers) {
      const id = l.id, p = (l.paint ||= {});
      if (l.type === 'background') p['background-color'] = BASE.land;
      else if (l.type === 'fill') {
        if (/water/.test(id)) { p['fill-color'] = BASE.water; p['fill-opacity'] = 1; }
        else if (/wood|forest/.test(id)) { p['fill-color'] = BASE.wood; p['fill-opacity'] = 1; }
        else if (/park|grass|landcover|green|garden/.test(id)) { p['fill-color'] = BASE.green; p['fill-opacity'] = 1; }
        else if (/landuse|residential|aeroway/.test(id)) p['fill-color'] = BASE.landuse;
      } else if (l.type === 'line') {
        if (/water|river|stream|canal/.test(id)) p['line-color'] = BASE.waterLine;
        else if (/rail/.test(id)) p['line-color'] = BASE.rail;
        else if (/casing/.test(id)) p['line-color'] = BASE.casing;
        else if (/motorway|trunk/.test(id)) p['line-color'] = BASE.motorway;
        else if (/highway|road|street|minor|major|path|bridge|tunnel/.test(id)) p['line-color'] = BASE.road;
      } else if (l.type === 'symbol' && l.layout?.['text-field']) {
        p['text-color'] = /water/.test(id) ? BASE.waterLabel : BASE.label;
        p['text-halo-color'] = 'rgba(255,255,255,0.92)';
        p['text-halo-width'] = 1.4;
      }
    }
    return style;
  }
  const circle = (c, r) => {
    const k = 111320, cl = Math.cos((c.lat * Math.PI) / 180), ring = [];
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * 2 * Math.PI; ring.push([c.lng + (Math.cos(a) * r) / (k * cl), c.lat + (Math.sin(a) * r) / k]); }
    return { type: 'Feature', properties: { r }, geometry: { type: 'LineString', coordinates: ring } };
  };

  (async () => {
    let style;
    try { style = tint(await (await fetch(STYLE)).json()); } catch { return showFallback(); }
    maplibregl.setWorkerUrl('vendor/maplibre-gl-csp-worker.js');
    const map = new maplibregl.Map({
      container: 'heroMap', style, center: [FLAT.lng, FLAT.lat], zoom: 15.4, bearing: 0, pitch: 0, maxPitch: 70,
      attributionControl: { compact: true, customAttribution: '© OpenStreetMap contributors' },
      scrollZoom: false, dragRotate: false, pitchWithRotate: false, cooperativeGestures: coarse,
    });
    window.__heroMap = map;
    map.touchZoomRotate.disableRotation();
    map.on('error', (e) => console.warn('map:', e?.error?.message || e));
    try { await new Promise((res, rej) => { map.once('load', res); setTimeout(() => rej(new Error('slow')), 15000); }); } catch { map.remove(); return showFallback(); }

    await PICON.addAll(map, (k) => GROUP[k] || '#1D1B4B');
    const src = Object.keys(map.getStyle().sources).find((s) => map.getStyle().sources[s].type === 'vector');
    const firstLabel = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    map.addSource('rings', { type: 'geojson', data: { type: 'FeatureCollection', features: [circle(FLAT, 400), circle(FLAT, 800)] } });
    map.addLayer({ id: 'rings', type: 'line', source: 'rings', paint: { 'line-color': ['match', ['get', 'r'], 400, '#1E8F55', '#79C79B'], 'line-width': 2.6, 'line-dasharray': [1.5, 1.6] } }, firstLabel);
    map.addSource('shadows', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'shadows', type: 'fill', source: 'shadows', paint: { 'fill-color': '#1B1940', 'fill-opacity': 0, 'fill-antialias': false } }, firstLabel);
    map.addLayer({ id: 'b3', type: 'fill-extrusion', source: src, 'source-layer': 'building', minzoom: 13,
      paint: { 'fill-extrusion-color': HCOL, 'fill-extrusion-height': 0, 'fill-extrusion-base': 0, 'fill-extrusion-opacity': 0.96, 'fill-extrusion-vertical-gradient': true } }, firstLabel);
    map.addLayer({ id: 'signs', type: 'symbol', source: src, 'source-layer': 'poi', minzoom: 14, filter: ['!=', ICON, ''],
      layout: { 'icon-image': ICON, 'icon-size': 1, 'icon-allow-overlap': false, 'icon-padding': 2, 'symbol-sort-key': ['to-number', ['get', 'rank'], 99] } });
    // ---- sun: light, sky and ground shadows for a time of day ----
    let hour = 16, shadowTimer = 0;
    const timeUI = stage.querySelector('.suntime'), range = stage.querySelector('#sunRange'), label = stage.querySelector('#sunLabel');
    const sunNow = () => PSHADOW.sunAt(hour, FLAT.lat, FLAT.lng, 'today');
    function drawShadows() {
      const e = t * t * (3 - 2 * t);
      if (e < 0.05) { map.getSource('shadows').setData({ type: 'FeatureCollection', features: [] }); return; }
      const feats = map.querySourceFeatures(src, { sourceLayer: 'building' }).map((f) => ({ geometry: f.geometry, properties: { h: Math.min(160, Number(f.properties.render_height) || 5) * e, min: Math.min(150, Number(f.properties.render_min_height) || 0) * e } }));
      map.getSource('shadows').setData(PSHADOW.shadows(feats, sunNow()));
    }
    function applySun() {
      const sun = sunNow(), lk = PSHADOW.look(sun);
      map.setLight(lk.light);
      map.setSky({ 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.8, 'atmosphere-blend': 0.6, ...lk.sky });
      map.setPaintProperty('shadows', 'fill-opacity', lk.shadowOpacity * Math.min(1, t * 1.5));
      if (label) label.textContent = `${PSHADOW.partOfDay(hour)}, ${PSHADOW.fmtHour(hour)}`;
      if (range && +range.value !== hour) range.value = hour;
      clearTimeout(shadowTimer); shadowTimer = setTimeout(drawShadows, 60);
    }
    range?.addEventListener('input', () => { stopDay(); hour = +range.value; applySun(); });
    map.on('moveend', () => { clearTimeout(shadowTimer); shadowTimer = setTimeout(drawShadows, 120); });
    map.on('sourcedata', (ev) => { if (ev.sourceId === src && ev.isSourceLoaded && t > 0.05) { clearTimeout(shadowTimer); shadowTimer = setTimeout(drawShadows, 200); } });
    // a day passing, once, the first time the map turns 3D
    let dayRaf = 0, dayPlayed = false;
    function stopDay() { cancelAnimationFrame(dayRaf); dayRaf = 0; }
    function playDay() {
      if (dayPlayed || reduce) return;
      dayPlayed = true;
      const t0 = performance.now(), from = 7.5, to = 17.75, dur = 9000;
      const step = (now) => { const k = Math.min(1, (now - t0) / dur); hour = Math.round((from + (to - from) * k) * 4) / 4; applySun(); if (k < 1) dayRaf = requestAnimationFrame(step); else dayRaf = 0; };
      dayRaf = requestAnimationFrame(step);
    }

    const pin = document.createElement('div');
    pin.innerHTML = '<svg class="pin" viewBox="0 0 26 32" aria-label="The flat"><path d="M13 1C7 1 2.5 5.5 2.5 11.2 2.5 18.5 13 31 13 31s10.5-12.5 10.5-19.8C23.5 5.5 19 1 13 1z" fill="#1D1B4B" stroke="#FFB627" stroke-width="2"/><path d="M8 12.5 13 8l5 4.5V17H8z" fill="#FFB627"/></svg>';
    new maplibregl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([FLAT.lng, FLAT.lat]).addTo(map);

    // ---- 2D ↔ 3D ----
    let t = 0; // 0 = flat map, 1 = full 3D
    let userTook = false;
    const apply = (v) => {
      t = Math.max(0, Math.min(1, v));
      const e = t * t * (3 - 2 * t);
      map.setPaintProperty('b3', 'fill-extrusion-height', ['*', H, e]);
      map.setPaintProperty('b3', 'fill-extrusion-base', ['*', ['min', ['to-number', ['get', 'render_min_height'], 0], 150], e]);
      map.jumpTo({ pitch: 62 * e, bearing: -28 * e, zoom: 15.4 + 0.9 * e });
      const three = t > 0.5;
      if (timeUI) timeUI.hidden = !three;
      if (three) playDay();
      map.setPaintProperty('shadows', 'fill-opacity', PSHADOW.look(sunNow()).shadowOpacity * Math.min(1, t * 1.5));
      clearTimeout(shadowTimer); shadowTimer = setTimeout(drawShadows, 80);
      for (const b of buttons) b.setAttribute('aria-pressed', String((b.dataset.dim === '3d') === three));
      if (hint) hint.hidden = !three || coarse;
      if (three) { map.dragRotate.enable(); map.touchZoomRotate.enableRotation(); } else { map.dragRotate.disable(); map.touchZoomRotate.disableRotation(); }
    };
    const tween = (to) => {
      if (reduce) return apply(to);
      const from = t, t0 = performance.now(), dur = 1100;
      const step = (now) => { const k = Math.min(1, (now - t0) / dur); apply(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    for (const b of buttons) b.addEventListener('click', () => { userTook = true; tween(b.dataset.dim === '3d' ? 1 : 0); });
    // scroll drives the tilt until the visitor presses a button or drags the map
    map.on('dragstart', () => { userTook = true; });
    let raf = 0;
    const onScroll = () => {
      if (userTook || reduce || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = stage.getBoundingClientRect(), vh = innerHeight;
        apply((vh * 0.78 - r.top) / (vh * 0.55));
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    applySun();
    if (reduce) apply(0); else onScroll();
  })();
})();
