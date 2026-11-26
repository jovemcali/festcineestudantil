// Contornos dos municípios vizinhos (Nominatim/OpenStreetMap), já nas unidades do mapa.
// Uso: node tools/fetch-neighbors.js mapa-dados/neighbors.json
const fs = require('fs');
const AX = 1441.9338, BX = 63685.9542, AY = -1559.8618, BY = -34748.2800;
const EXT = [-220, -260, 940, 720];          // área do fundo (unidades do mapa)
const NAMES = ['Valença', 'Rio das Flores', 'Vassouras', 'Mendes', 'Engenheiro Paulo de Frontin', 'Piraí', 'Pinheiral', 'Volta Redonda', 'Barra Mansa', 'Paty do Alferes', 'Quatis', 'Rio Claro', 'Miguel Pereira', 'Paracambi'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pr = ([lon, lat]) => [+(AX * lon + BX).toFixed(2), +(AY * lat + BY).toFixed(2)];
function simplify(pts, tol) {
  if (pts.length <= 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let mx = 0, id = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9;
    for (let i = a + 1; i < b; i++) { let t = ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); const ex = ax + t * dx - pts[i][0], ey = ay + t * dy - pts[i][1], d = ex * ex + ey * ey; if (d > mx) { mx = d; id = i; } }
    if (mx > tol * tol) { keep[id] = 1; st.push([a, id], [id, b]); } }
  return pts.filter((_, i) => keep[i]);
}
(async () => {
  const out = [];
  for (const name of NAMES) {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name + ', Rio de Janeiro, Brasil')}&format=json&polygon_geojson=1&polygon_threshold=0.0005&limit=5`;
    const res = await fetch(url, {headers: {'User-Agent': 'map-prototype/1.0'}});
    const list = await res.json();
    const hit = list.find(r => r.osm_type === 'relation' && r.class === 'boundary' && /municipality|city|town/.test(r.addresstype || r.type)) || list.find(r => r.class === 'boundary');
    if (!hit || !hit.geojson) { console.log('sem contorno:', name); await sleep(1200); continue; }
    const g = hit.geojson, polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    const rings = polys.map(p => simplify(p[0].map(pr), 0.4)).filter(r => r.length > 3);
    const all = rings.flat(), bb = [Math.min(...all.map(p => p[0])), Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[0])), Math.max(...all.map(p => p[1]))];
    const touches = bb[2] > EXT[0] && bb[0] < EXT[2] && bb[3] > EXT[1] && bb[1] < EXT[3];
    console.log(name, touches ? 'ok' : 'fora da área', rings.reduce((n, r) => n + r.length, 0), 'pontos');
    if (touches) out.push({name, label: pr([+hit.lon, +hit.lat]), rings});
    await sleep(1200);
  }
  fs.writeFileSync(process.argv[2], JSON.stringify({ext: EXT, cities: out}));
})();
