// Junta os pedaços do OSM e gera as camadas do mapa do site, já nas unidades dele (≈71 m por unidade).
// Uso: node tools/build-layers.js data_raw build/layers.json
const fs = require('fs'), path = require('path');
const AX = 1441.9338, BX = 63685.9542, AY = -1559.8618, BY = -34748.2800;
const BB = [105, 15, 615, 445];                     // cityBbox com folga
const Q = 40;                                       // 1/40 de unidade ≈ 1,8 m
const QB = 100;                                     // prédios: 1/100 ≈ 0,7 m
const pr = (lat, lon) => [AX * lon + BX, AY * lat + BY];

const dir = process.argv[2], outFile = process.argv[3];
const els = new Map();
for (const f of fs.readdirSync(dir).filter(f => /^chunk_.*\.json$/.test(f))) {
  for (const e of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).elements) els.set(e.type + e.id, e);
}

function simplify(pts, tol) {
  if (pts.length <= 2) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let mx = 0, id = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-12;
    for (let i = a + 1; i < b; i++) { let t = ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); const ex = ax + t * dx - pts[i][0], ey = ay + t * dy - pts[i][1], d = ex * ex + ey * ey; if (d > mx) { mx = d; id = i; } }
    if (mx > tol * tol) { keep[id] = 1; st.push([a, id], [id, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const inBB = pts => pts.some(([x, y]) => x > BB[0] && x < BB[2] && y > BB[1] && y < BB[3]);
const enc = (pts, q) => { const o = []; let px = 0, py = 0; for (const [x, y] of pts) { const X = Math.round(x * q), Y = Math.round(y * q); if (o.length && X === px && Y === py) continue; o.push(X - px, Y - py); px = X; py = Y; } return o; };
const area = pts => { let s = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) s += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]); return Math.abs(s / 2); };
const gp = g => g.filter(Boolean).map(p => pr(p.lat, p.lon));
function rings(rel, role) {
  const segs = rel.members.filter(m => m.type === 'way' && m.geometry && (m.role === role || (role === 'outer' && !m.role))).map(m => gp(m.geometry));
  const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6, out = [];
  while (segs.length) {
    let r = segs.shift(), ch = true;
    while (ch && !(r.length > 3 && same(r[0], r.at(-1)))) {
      ch = false;
      for (let i = 0; i < segs.length; i++) { const s = segs[i], e = r.at(-1);
        if (same(s[0], e)) r = r.concat(s.slice(1)); else if (same(s.at(-1), e)) r = r.concat(s.slice().reverse().slice(1));
        else if (same(s.at(-1), r[0])) r = s.concat(r.slice(1)); else if (same(s[0], r[0])) r = s.slice().reverse().concat(r.slice(1)); else continue;
        segs.splice(i, 1); ch = true; break; }
    }
    if (r.length > 3) out.push(r);
  }
  return out;
}
function chain(lines, tol = 0.02) {
  const segs = lines.map(l => l.slice()), same = (a, b) => Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) < tol, out = [];
  while (segs.length) {
    let c = segs.shift(), g = true;
    while (g) { g = false;
      for (let i = 0; i < segs.length; i++) { const s = segs[i];
        if (same(s[0], c.at(-1))) c = c.concat(s.slice(1)); else if (same(s.at(-1), c.at(-1))) c = c.concat(s.slice().reverse().slice(1));
        else if (same(s.at(-1), c[0])) c = s.concat(c.slice(1)); else if (same(s[0], c[0])) c = s.slice().reverse().concat(c.slice(1)); else continue;
        segs.splice(i, 1); g = true; break; } }
    out.push(c);
  }
  return out;
}
const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };

const L = { q: Q, qb: QB, roads: { major: [], mid: [], minor: [], track: [] }, rail: [], railOld: [], rivers: [], streams: [], water: [], wood: [], urban: [], park: [], farm: [], buildings: [], places: [] };
const raw = { major: [], mid: [], rail: [], river: [], riverBy: {} };
const cls = h => /^(motorway|trunk|primary|secondary)(_link)?$/.test(h) ? 'major' : /^tertiary(_link)?$/.test(h) ? 'mid'
  : /^(residential|unclassified|living_street|service|road|pedestrian)$/.test(h) ? 'minor' : /^track$/.test(h) ? 'track' : null;
const poly = t => (t.natural === 'water' || t.waterway === 'riverbank' || t.landuse === 'reservoir' || t.landuse === 'basin') ? 'water'
  : (t.natural === 'wood' || t.landuse === 'forest' || t.natural === 'scrub' || t.natural === 'wetland') ? 'wood'
  : /^(residential|commercial|retail|industrial|railway|construction|education|religious|institutional)$/.test(t.landuse || '') ? 'urban'
  : (/^(park|pitch|stadium)$/.test(t.leisure || '') || /^(recreation_ground|cemetery|grass|village_green)$/.test(t.landuse || '')) ? 'park'
  : /^(farmland|farmyard|orchard|meadow)$/.test(t.landuse || '') ? 'farm' : null;
const riverW = n => /Para[ií]ba/i.test(n || '') ? 2.3 : /Pira[ií]/i.test(n || '') ? 0.55 : 0.4;   // larguras aproximadas em unidades

for (const e of els.values()) {
  const t = e.tags || {};
  if (e.type === 'node' && t.place && t.name) { const [x, y] = pr(e.lat, e.lon); if (inBB([[x, y]])) L.places.push([t.name, t.place, +x.toFixed(2), +y.toFixed(2)]); continue; }
  const pc = poly(t);
  if (t.building || pc) {
    let rs = e.type === 'way' && e.geometry ? [gp(e.geometry)] : e.type === 'relation' ? rings(e, 'outer') : [];
    for (const r of rs) {
      if (r.length < 4 || !inBB(r)) continue;
      const a = area(r);
      if (t.building) { if (a * 71 * 71 < 10) continue; const s = simplify(r, 0.008).slice(0, -1); if (s.length < 3) continue; L.buildings.push([parseInt(t['building:levels']) || 0, ...enc(s, QB)]); }
      else { if (a < 0.03) continue; L[pc].push(enc(simplify(r, pc === 'water' ? 0.015 : 0.03), Q)); }
    }
    continue;
  }
  if (e.type !== 'way' || !e.geometry) continue;
  const p = gp(e.geometry); if (!inBB(p)) continue;
  if (t.highway) { const c = cls(t.highway); if (!c) continue; const s = simplify(p, 0.02); L.roads[c].push(enc(s, Q)); if (c === 'major' || c === 'mid') raw[c].push(s); }
  else if (t.railway) { const s = simplify(p, 0.02); (t.railway === 'rail' ? L.rail : L.railOld).push(enc(s, Q)); if (t.railway === 'rail') raw.rail.push(s); }
  else if (t.waterway) {
    const s = simplify(p, 0.03);
    if (t.waterway === 'river' || t.waterway === 'canal') { L.rivers.push([Math.round(riverW(t.name) * 100), ...enc(s, Q)]); (raw.riverBy[riverW(t.name)] = raw.riverBy[riverW(t.name)] || []).push(s); raw.river.push(s); }
    else L.streams.push(enc(s, Q));
  }
}
// prédios da base aberta da Microsoft (imagens de satélite), onde o OSM não tem prédio
const msFile = process.argv[4], siteFile = process.argv[5];
// contorno do município (os distritos do site), para descartar prédios dos vizinhos
let muni = null;
if (siteFile) {
  const ln = fs.readFileSync(siteFile, 'utf8').split('\n').find(l => l.startsWith('const schoolMapData = ')).trim();
  const sd = JSON.parse(ln.replace(/^const schoolMapData = /, '').replace(/;\s*$/, ''));
  muni = [];
  for (const d of sd.districts) for (const part of d.path.split('M').filter(Boolean)) muni.push(part.replace(/Z/gi, '').split('L').map(q => q.split(',').map(Number)));
}
const inMuni = (x, y) => { let c = false; for (const r of muni) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; };
if (msFile) {
  const zlib = require('zlib');
  const osmBoxes = L.buildings.map(b => { let x = 0, y = 0, a = 1e9, c = -1e9, d = 1e9, e = -1e9; for (let i = 1; i < b.length; i += 2) { x += b[i]; y += b[i + 1]; a = Math.min(a, x); c = Math.max(c, x); d = Math.min(d, y); e = Math.max(e, y); } return [a / QB, d / QB, c / QB, e / QB]; });
  const grid = new Map(); osmBoxes.forEach(bx => { const k = Math.floor(bx[0]) * 1000 + Math.floor(bx[1]); (grid.get(k) || grid.set(k, []).get(k)).push(bx); });
  const txt = zlib.gunzipSync(fs.readFileSync(msFile)).toString('utf8');
  let added = 0, skipped = 0;
  for (const line of txt.split('\n')) {
    if (!line) continue;
    const f = JSON.parse(line); if ((f.properties.confidence ?? 1) < 0.6) continue;
    const ring = f.geometry.coordinates[0].map(([lon, lat]) => pr(lat, lon));
    let cx = 0, cy = 0; for (const [x, y] of ring) { cx += x; cy += y; } cx /= ring.length; cy /= ring.length;
    if (cx < BB[0] || cx > BB[2] || cy < BB[1] || cy > BB[3]) continue;
    if (muni && !inMuni(cx, cy)) continue;
    if (area(ring) * 71 * 71 < 20) continue;
    const near = grid.get(Math.floor(cx) * 1000 + Math.floor(cy)) || [];
    if (near.some(b => cx >= b[0] && cx <= b[2] && cy >= b[1] && cy <= b[3])) { skipped++; continue; }
    const s = simplify(ring, 0.022).slice(0, -1); if (s.length < 3) continue;
    const h = f.properties.height > 0 ? Math.max(1, Math.round(f.properties.height / 3)) : 0;
    L.buildings.push([h, ...enc(s, QB)]); added++;
  }
  console.log('Microsoft:', added, 'prédios somados;', skipped, 'já estavam no OSM');
}
// nada de prédio dentro d'água: máscara de água do satélite (build/water.bin) e polígonos de água do OSM
{
  const lcFile = path.join(path.dirname(outFile), 'landcover.json');
  const lc = fs.existsSync(lcFile) ? JSON.parse(fs.readFileSync(lcFile, 'utf8')) : null;
  const wa = lc ? fs.readFileSync(path.join(path.dirname(outFile), 'water.bin')) : null;
  const dec = (a, q, s = 0) => { const o = []; let x = 0, y = 0; for (let i = s; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / q, y / q]); } return o; };
  const waterPolys = L.water.map(a => dec(a, Q)).map(r => ({r, b: [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))]}));
  const pip = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const before = L.buildings.length;
  L.buildings = L.buildings.filter(b => {
    const pts = dec(b, QB, 1); const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    if (wa) { const i = Math.floor((cx - lc.bbox[0]) * lc.pxu), j = Math.floor((cy - lc.bbox[1]) * lc.pxu); if (i >= 0 && j >= 0 && i < lc.w && j < lc.h && wa[j * lc.w + i]) return false; }
    for (const w of waterPolys) if (cx >= w.b[0] && cx <= w.b[2] && cy >= w.b[1] && cy <= w.b[3] && pip(w.r, cx, cy)) return false;
    return true;
  });
  console.log('na água (removidos):', before - L.buildings.length);
}
// trilhas da "vida": carros nas vias principais, trem na ferrovia ativa, brilho nos rios
const r2 = a => a.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]);
// as trilhas ficam só dentro do município: corta onde saem
const inside = c => { if (!muni) return [c]; const out = []; let cur = []; for (const q of c) { if (inMuni(q[0], q[1])) cur.push(q); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; };
const densify = c => { const o = [c[0]]; for (let i = 1; i < c.length; i++) { const [ax, ay] = c[i - 1], [bx, by] = c[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.5); for (let k = 1; k <= n; k++) o.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); } return o; };
const clipTracks = list => list.flatMap(c => inside(densify(c)));
L.carTracks = clipTracks(chain(raw.major.concat(raw.mid))).filter(c => len(c) > 4).sort((a, b) => len(b) - len(a)).slice(0, 60).map(c => r2(simplify(c, 0.05)));
L.trainTracks = clipTracks(chain(raw.rail)).filter(c => len(c) > 6).sort((a, b) => len(b) - len(a)).slice(0, 4).map(c => r2(simplify(c, 0.04)));
{ const rt = [], rw = [];
  for (const [w, list] of Object.entries(raw.riverBy)) for (const c of clipTracks(chain(list)).filter(c => len(c) > 3)) { rt.push(r2(simplify(c, 0.06))); rw.push(+w); }
  const order = rt.map((_, i) => i).sort((a, b) => rw[b] - rw[a] || len(rt[b]) - len(rt[a])).slice(0, 12);
  L.riverTracks = order.map(i => rt[i]); L.riverWidths = order.map(i => rw[i]); }

const json = JSON.stringify(L);
fs.writeFileSync(outFile, json);
const cnt = k => Array.isArray(L[k]) ? L[k].length : Object.entries(L[k]).map(([a, b]) => a + ':' + b.length).join('/');
console.log((json.length / 1e6).toFixed(2) + ' MB', ['roads', 'rail', 'railOld', 'rivers', 'streams', 'water', 'wood', 'urban', 'park', 'farm', 'buildings', 'places', 'carTracks', 'trainTracks', 'riverTracks'].map(k => k + '=' + cnt(k)).join(' '));
for (const k of ['buildings', 'wood', 'roads', 'water']) console.log(k, (JSON.stringify(L[k]).length / 1e6).toFixed(2), 'MB');
