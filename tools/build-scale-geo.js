// Gera mapa-dados/scale-geo.json: contornos simplificados para as mostras Nacional e Internacional.
// Fontes (baixadas à parte): malha de UFs do IBGE (qualidade mínima) e Natural Earth 1:50m (países).
// uso: node tools/build-scale-geo.js <br_uf.json> <ibge_estados.json> <ne_50m_admin_0_countries.geojson> mapa-dados/scale-geo.json <rj_municipios.json> <ibge_municipios_rj.json>
const fs = require('fs');
const [, , ufFile, ufMetaFile, neFile, outFile, rjFile, rjMetaFile] = process.argv;
const uf = JSON.parse(fs.readFileSync(ufFile, 'utf8'));
const ufMeta = JSON.parse(fs.readFileSync(ufMetaFile, 'utf8'));
const ne = JSON.parse(fs.readFileSync(neFile, 'utf8'));

const r1 = v => Math.round(v * 10) / 10;
function dp(pts, tol) { // Douglas-Peucker
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol && mi > 0) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// anel fechado: divide no ponto mais distante do início e simplifica as duas metades
function dpRing(pts, tol) {
  let fi = 0, fd = -1; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > fd) { fd = d; fi = i; } }
  if (fi < 2) return pts;
  return dp(pts.slice(0, fi + 1), tol).concat(dp(pts.slice(fi), tol).slice(1));
}
const area = ring => { let s = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]); return s / 2; };
function centroid(ring) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; a += f; cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f; }
  return a ? [cx / (3 * a), cy / (3 * a)] : ring[0];
}
const polys = geom => geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];

function makeLayer(project, tol, minArea) {
  return function shape(geom) {
    let d = '', big = null, bigA = 0; const b = [1e9, 1e9, -1e9, -1e9];
    for (const poly of polys(geom)) {
      const outer = poly[0].map(([lon, lat]) => project(lon, lat));
      const a = Math.abs(area(outer));
      if (a < minArea) continue;
      for (const ringLL of poly) {
        const ring = dpRing(ringLL.map(([lon, lat]) => project(lon, lat)), tol);
        if (ring.length < 4) continue;
        d += 'M' + ring.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z';
      }
      for (const p of outer) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }
      if (a > bigA) { bigA = a; big = outer; }
    }
    if (!d) return null;
    const c = centroid(big);
    return {d, c: [r1(c[0]), r1(c[1])], b: b.map(r1)};
  };
}
const inBox = (geom, [x0, y0, x1, y1]) => polys(geom).some(p => p[0].some(([lon, lat]) => lon >= x0 && lon <= x1 && lat >= y0 && lat <= y1));
const names = p => ({pt: p.NAME_PT, en: p.NAME_EN, it: p.NAME_IT, es: p.NAME_ES, fr: p.NAME_FR, de: p.NAME_DE});

// ---- Brasil por estados (leve inclinação de maquete: eixo y achatado) ----
const BR_K = 26, cos15 = Math.cos(15 * Math.PI / 180);
const projBR = (lon, lat) => [(lon + 74) * cos15 * BR_K, (6 - lat) * BR_K * 0.84];
const shapeBR = makeLayer(projBR, 1.8, 30), shapeNB = makeLayer(projBR, 3.5, 200);
const metaById = new Map(ufMeta.map(m => [String(m.id), m]));
const states = uf.features.map(f => { const m = metaById.get(String(f.properties.codarea)); const s = shapeBR(f.geometry); return s && {id: m.sigla, n: m.nome, ...s}; }).filter(Boolean);
const brNeighbors = ne.features.filter(f => f.properties.ADM0_A3 !== 'BRA' && inBox(f.geometry, [-84, -40, -28, 14]))
  .map(f => { const s = shapeNB(f.geometry); return s && {id: f.properties.ADM0_A3, d: s.d}; }).filter(Boolean);
const brVB = [-40, -40, (74 - 28) * cos15 * BR_K + 80, (6 + 35) * BR_K * 0.84 + 80];

// ---- Mundo (recorte Atlântico: Américas, Europa e África) ----
const W_K = 6.6;
const projW = (lon, lat) => [(lon + 100) * W_K * 0.92, (76 - lat) * W_K * 0.86];
const shapeW = makeLayer(projW, 2.4, 14);
const countries = ne.features.filter(f => inBox(f.geometry, [-100, -58, 50, 76]) && f.properties.POP_EST > 150000)
  .map(f => { const s = shapeW(f.geometry); return s && {id: f.properties.ADM0_A3, n: names(f.properties), ...s}; }).filter(Boolean);
const origin = projW(-43.82, -22.47).map(r1); // Barra do Piraí
const wVB = [0, 0, 150 * W_K * 0.92, 136 * W_K * 0.86];

// ---- Estado do RJ por municípios (Mostra Regional: Sul Fluminense) ----
const rj = JSON.parse(fs.readFileSync(rjFile, "utf8")), rjMeta = JSON.parse(fs.readFileSync(rjMetaFile, "utf8"));
const RJ_K = 260, cos22 = Math.cos(22.5 * Math.PI / 180);
const projRJ = (lon, lat) => [(lon + 45.1) * cos22 * RJ_K, (-20.6 - lat) * RJ_K * 0.84];
const shapeRJ = makeLayer(projRJ, 0.9, 4);
const munMeta = new Map(rjMeta.map(m => [String(m.id), m]));
const munis = rj.features.map(ft => { const m = munMeta.get(String(ft.properties.codarea)); const sh = shapeRJ(ft.geometry); const meso = m && m.microrregiao && m.microrregiao.mesorregiao && m.microrregiao.mesorregiao.nome; return sh && {id: String(ft.properties.codarea), n: m.nome, sul: meso === "Sul Fluminense" ? 1 : 0, ...sh}; }).filter(Boolean);
const rjNeighbors = ufFile && uf.features.filter(ft => ["31", "32", "35"].includes(String(ft.properties.codarea))).map(ft => { const sh = makeLayer(projRJ, 2.5, 50)(ft.geometry); return sh && {id: ft.properties.codarea, d: sh.d}; }).filter(Boolean);
const bpOrigin = projRJ(-43.82, -22.47).map(r1);

const out = {rj: {munis, nb: rjNeighbors, origin: bpOrigin}, br: {vb: brVB.map(r1), states, nb: brNeighbors}, world: {vb: wVB.map(r1), countries, origin}};
fs.writeFileSync(outFile, JSON.stringify(out));
console.log('estados', states.length, 'vizinhos', brNeighbors.length, 'países', countries.length, 'KB', (fs.statSync(outFile).size / 1024).toFixed(1));
