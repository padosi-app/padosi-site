/* Padosi map signs: hand-drawn pictograms on a 24-unit grid. "CUT" is replaced by the tile colour. */
(() => {
  const W = '#fff';
  const I = {
    metro: `<path d="M6 4.5Q6 2 12 2T18 4.5V16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="${W}"/><rect x="7.6" y="4.6" width="8.8" height="5.8" rx="1.2" fill="CUT"/><circle cx="9" cy="14.2" r="1.2" fill="CUT"/><circle cx="15" cy="14.2" r="1.2" fill="CUT"/><path d="M9 18.5 6.5 22M15 18.5 17.5 22M7.8 20.5h8.4" stroke="${W}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
    rail: `<path d="M1.5 17V9a3 3 0 0 1 3-3H16l6 6v5z" fill="${W}"/><rect x="4" y="8.3" width="3.2" height="3" rx=".5" fill="CUT"/><rect x="9" y="8.3" width="3.2" height="3" rx=".5" fill="CUT"/><path d="M15 8.3h1.2l3 3H15z" fill="CUT"/><circle cx="6" cy="18" r="1.9" fill="${W}"/><circle cx="16.5" cy="18" r="1.9" fill="${W}"/><path d="M1 21.3h22" stroke="${W}" stroke-width="1.4" stroke-linecap="round"/>`,
    bus: `<rect x="4" y="2" width="16" height="16.5" rx="3" fill="${W}"/><rect x="5.8" y="4" width="12.4" height="2" rx=".6" fill="CUT"/><rect x="5.8" y="7" width="12.4" height="5.6" rx="1" fill="CUT"/><circle cx="8" cy="15.4" r="1.2" fill="CUT"/><circle cx="16" cy="15.4" r="1.2" fill="CUT"/><rect x="5.5" y="18" width="3" height="3.6" rx="1" fill="${W}"/><rect x="15.5" y="18" width="3" height="3.6" rx="1" fill="${W}"/><path d="M4 7H2.5v3M20 7h1.5v3" stroke="${W}" stroke-width="1.3" fill="none"/>`,
    taxi: `<path d="M2.5 16.5V9.5Q2.5 5 8 5h6.5q4 0 5 4.5l2 7z" fill="${W}"/><path d="M4.6 10.8V9.6Q4.6 7 8 7h3.6v3.8z" fill="CUT"/><path d="M13.4 7h1.2q2.6 0 3.3 3.8h-4.5z" fill="CUT"/><circle cx="6.5" cy="17.5" r="2.6" fill="${W}"/><circle cx="6.5" cy="17.5" r="1" fill="CUT"/><circle cx="18" cy="17.5" r="2.6" fill="${W}"/><circle cx="18" cy="17.5" r="1" fill="CUT"/>`,
    ev: `<path d="M9.5 2.5v4M14.5 2.5v4" stroke="${W}" stroke-width="2" stroke-linecap="round"/><rect x="6" y="6.5" width="12" height="9" rx="2.5" fill="${W}"/><path d="M13.2 7.8 9.8 12h2.6l-1 3 3.4-4.2h-2.6z" fill="CUT"/><path d="M12 15.5v3.5a2.5 2.5 0 0 0 5 0V18" stroke="${W}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    fuel: `<rect x="3.5" y="3" width="11" height="18.5" rx="1.6" fill="${W}"/><rect x="5.5" y="5.2" width="7" height="4.6" rx=".8" fill="CUT"/><path d="M14.5 9h2a2 2 0 0 1 2 2v6.5a1.6 1.6 0 0 0 3.2 0V8.2L19.5 5" stroke="${W}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    airport: `<path d="M12 1.8c1 0 1.6 1 1.6 2.2v5l8 4.8v2.2l-8-2.4v5l2.3 1.7v1.6L12 21l-3.9 1.1v-1.6l2.3-1.7v-5l-8 2.4v-2.2l8-4.8V4c0-1.2.6-2.2 1.6-2.2z" fill="${W}"/>`,
    grocery: `<path d="M1.5 3.5h3l2.6 11h11l2.4-8H5.6" stroke="${W}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M6.4 8.5h13l-1.6 5H7.6z" fill="${W}"/><circle cx="9" cy="19" r="1.9" fill="${W}"/><circle cx="17" cy="19" r="1.9" fill="${W}"/>`,
    pharmacy: `<rect x="7.5" y="1.8" width="9" height="3.4" rx="1" fill="${W}"/><rect x="5.5" y="6.2" width="13" height="16" rx="2.4" fill="${W}"/><path d="M10.7 10h2.6v3h3v2.6h-3v3h-2.6v-3h-3V13h3z" fill="CUT"/>`,
    atm: `<rect x="2" y="5" width="20" height="14" rx="2.2" fill="${W}"/><path d="M8.5 8.3h7M8.5 11h7M10 8.3c3.4 0 3.4 5.4 0 5.4H8.6l5.2 3.6" stroke="CUT" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    food: `<path d="M8.5 2.5q-1.4 1.8 0 3.6M12 2.2q-1.4 1.8 0 3.6M15.5 2.5q-1.4 1.8 0 3.6" stroke="${W}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M2.5 10h19a9.5 8 0 0 1-19 0z" fill="${W}"/><rect x="8.5" y="19.6" width="7" height="2" rx="1" fill="${W}"/>`,
    gym: `<rect x="1.5" y="9" width="2.8" height="6" rx="1" fill="${W}"/><rect x="4.6" y="6.5" width="3.4" height="11" rx="1.2" fill="${W}"/><rect x="16" y="6.5" width="3.4" height="11" rx="1.2" fill="${W}"/><rect x="19.7" y="9" width="2.8" height="6" rx="1" fill="${W}"/><rect x="8" y="10.8" width="8" height="2.4" fill="${W}"/>`,
    market: `<path d="M5 3h14l2.5 6H2.5z" fill="${W}"/><path d="M9.5 3 8.6 9M14.5 3l.9 6" stroke="CUT" stroke-width="1.4"/><path d="M2.5 9q1.6 2.2 3.2 0 1.6 2.2 3.2 0 1.6 2.2 3.1 0 1.6 2.2 3.2 0 1.6 2.2 3.2 0 1.6 2.2 3.1 0" fill="${W}"/><rect x="4.5" y="11" width="15" height="10.5" rx="1" fill="none" stroke="${W}" stroke-width="1.8"/><rect x="7" y="14.5" width="10" height="3" rx=".6" fill="${W}"/>`,
    mall: `<path d="M9 8V6.2a3 3 0 0 1 6 0V8" stroke="${W}" stroke-width="1.8" fill="none"/><path d="M4.5 8h15l-1.2 13.5H5.7z" fill="${W}"/><path d="M9 11v1.2a3 3 0 0 0 6 0V11" stroke="CUT" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    post: `<rect x="2.5" y="5.5" width="19" height="13" rx="1.8" fill="${W}"/><path d="m3.5 7 8.5 6.2L20.5 7" stroke="CUT" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`,
    hospital: `<rect x="3" y="3" width="18" height="18" rx="3.5" fill="${W}"/><path d="M8 7.5h2.6V11h2.8V7.5H16v9h-2.6v-3.3h-2.8v3.3H8z" fill="CUT"/>`,
    clinic: `<path d="M5.5 2.5v6a4.5 4.5 0 0 0 9 0v-6" stroke="${W}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 13v2.5a4.5 4.5 0 0 0 9 0v-2.2" stroke="${W}" stroke-width="2" fill="none"/><circle cx="19" cy="11" r="2.6" fill="${W}"/><circle cx="19" cy="11" r="1" fill="CUT"/>`,
    school: `<path d="M12 6V1.5" stroke="${W}" stroke-width="1.4"/><path d="M12 1.5h4.5l-1.2 1.3 1.2 1.3H12z" fill="${W}"/><path d="M2.5 11 12 6l9.5 5z" fill="${W}"/><rect x="4.5" y="11" width="15" height="10.5" fill="${W}"/><rect x="10.2" y="15" width="3.6" height="6.5" fill="CUT"/><rect x="6.3" y="13.3" width="2.6" height="2.6" fill="CUT"/><rect x="15.1" y="13.3" width="2.6" height="2.6" fill="CUT"/>`,
    kindergarten: `<rect x="8" y="2.5" width="8" height="8" rx="1.2" fill="${W}"/><rect x="3" y="12" width="8.5" height="9.5" rx="1.2" fill="${W}"/><rect x="12.5" y="12" width="8.5" height="9.5" rx="1.2" fill="${W}"/><path d="M10.4 8.6 12 4.4l1.6 4.2M11 7.2h2" stroke="CUT" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="7.2" cy="16.8" r="2" fill="CUT"/><path d="M14.8 19.2h4l-2-4z" fill="CUT"/>`,
    college: `<path d="M1.5 9 12 4l10.5 5L12 14z" fill="${W}"/><path d="M6 11.5v4.3q6 4 12 0v-4.3L12 14.4z" fill="${W}"/><path d="M21 9.4v6" stroke="${W}" stroke-width="1.4" stroke-linecap="round"/><circle cx="21" cy="16.2" r="1.2" fill="${W}"/>`,
    park: `<circle cx="12" cy="8.5" r="6.5" fill="${W}"/><circle cx="7.5" cy="12" r="3.8" fill="${W}"/><circle cx="16.5" cy="12" r="3.8" fill="${W}"/><rect x="10.8" y="13" width="2.4" height="8.5" rx=".8" fill="${W}"/><path d="M8 21.5h8" stroke="${W}" stroke-width="1.6" stroke-linecap="round"/>`,
    playground: `<path d="M2.5 21.5 6.5 3h11l4 18.5" stroke="${W}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.5 3v11M14.5 3v11" stroke="${W}" stroke-width="1.4"/><rect x="8" y="14" width="8" height="2.4" rx="1" fill="${W}"/>`,
    landfill: `<rect x="9.5" y="2" width="5" height="2.4" rx="1" fill="${W}"/><rect x="4" y="4.2" width="16" height="2.6" rx="1.2" fill="${W}"/><path d="M5.6 8h12.8l-1.2 13.5H6.8z" fill="${W}"/><path d="M9.6 10.8v7.8M14.4 10.8v7.8" stroke="CUT" stroke-width="1.5" stroke-linecap="round"/>`,
    sewage: `<path d="M12 2c-3.8 5.4-5.4 7.8-5.4 10.3a5.4 5.4 0 0 0 10.8 0C17.4 9.8 15.8 7.4 12 2z" fill="${W}"/><path d="M9.2 12.6q1.4 1.2 2.8 0t2.8 0" stroke="CUT" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M1.5 21q2.6-2 5.2 0t5.3 0 5.3 0 5.2 0" stroke="${W}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
    bar: `<path d="M15.5 9.5h2.3a2.4 2.4 0 0 1 2.4 2.4v3.2a2.4 2.4 0 0 1-2.4 2.4h-2.3" stroke="${W}" stroke-width="2" fill="none"/><rect x="4.5" y="7" width="11" height="14.5" rx="1.8" fill="${W}"/><circle cx="6.5" cy="6" r="2.3" fill="${W}"/><circle cx="10" cy="4.6" r="2.6" fill="${W}"/><circle cx="13.6" cy="6" r="2.3" fill="${W}"/><rect x="7.4" y="10.5" width="1.5" height="8" rx=".7" fill="CUT"/><rect x="11.2" y="10.5" width="1.5" height="8" rx=".7" fill="CUT"/>`,
    industrial: `<circle cx="19.5" cy="2.6" r="1.5" fill="${W}"/><path d="M1.5 21.5v-9.8l5.3-3.2v3.2l5.3-3.2v3.2l5.2-3.2V4.5h3.7v17z" fill="${W}"/><rect x="4" y="15" width="2.6" height="2.6" fill="CUT"/><rect x="9.2" y="15" width="2.6" height="2.6" fill="CUT"/><rect x="14.4" y="15" width="2.6" height="2.6" fill="CUT"/>`,
    worship: `<path d="M12 1.8c.9 5.6 3.6 8.3 9.2 9.2-5.6.9-8.3 3.6-9.2 9.2-.9-5.6-3.6-8.3-9.2-9.2 5.6-.9 8.3-3.6 9.2-9.2z" fill="${W}"/><circle cx="12" cy="11" r="2.2" fill="CUT"/>`,
  };
  I.busstation = I.bus;

  /** One map sign as SVG text. big = the nearest of its kind (larger, dark outline, pointer). */
  function svg(kind, color, big) {
    const body = (I[kind] || '').replace(/CUT/g, color);
    if (big) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48"><path d="M14 39 20 47l6-8z" fill="#22303C"/><rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="${color}" stroke="#22303C" stroke-width="2.6"/><svg x="7" y="7" width="26" height="26" viewBox="0 0 24 24">${body}</svg></svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><rect x="1" y="1" width="24" height="24" rx="7" fill="${color}" stroke="#fff" stroke-width="1.6"/><svg x="4.5" y="4.5" width="17" height="17" viewBox="0 0 24 24">${body}</svg></svg>`;
  }

  /** Turn every sign into a map image (2× for sharp edges). Names: sign-<kind> and sign-<kind>-big. */
  async function addAll(map, colorOf) {
    const load = (text, scale) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width * scale;
        c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.getContext('2d').getImageData(0, 0, c.width, c.height));
      };
      img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
    });
    await Promise.all(Object.keys(I).flatMap((k) => [false, true].map(async (big) => {
      try {
        const data = await load(svg(k, colorOf(k), big), 2);
        map.addImage(`sign-${k}${big ? '-big' : ''}`, data, { pixelRatio: 2 });
      } catch {}
    })));
  }

  globalThis.PICON = { kinds: Object.keys(I), svg, addAll };
})();
