// Baixa o OSM do município pela API principal (/api/0.6/map), dividindo quadrados grandes demais,
// e grava cada pedaço no mesmo formato do Overpass "out geom" (data_raw/chunk_*.json).
// Uso: node tools/fetch-osm-api.js data_raw
const fs = require('fs'), path = require('path');
const out = process.argv[2];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const attrs = s => { const o = {}; for (const m of s.matchAll(/(\w+)="([^"]*)"/g)) o[m[1]] = m[2].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); return o; };
function parse(xml) {
  const nodes = new Map(), els = [];
  const tagsOf = body => { const t = {}; for (const m of body.matchAll(/<tag ([^>]*)\/>/g)) { const a = attrs(m[1]); t[a.k] = a.v; } return t; };
  for (const m of xml.matchAll(/<node ([^>]*?)(\/>|>([\s\S]*?)<\/node>)/g)) {
    const a = attrs(m[1]); const n = {type: 'node', id: +a.id, lat: +a.lat, lon: +a.lon}; nodes.set(n.id, n);
    if (m[3]) { const t = tagsOf(m[3]); if (Object.keys(t).length) els.push({...n, tags: t}); }
  }
  const ways = new Map();
  for (const m of xml.matchAll(/<way ([^>]*?)>([\s\S]*?)<\/way>/g)) {
    const a = attrs(m[1]); const refs = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map(x => +x[1]);
    const w = {type: 'way', id: +a.id, tags: tagsOf(m[2]), geometry: refs.map(r => nodes.get(r)).map(n => n ? {lat: n.lat, lon: n.lon} : null)};
    ways.set(w.id, w); if (Object.keys(w.tags).length) els.push(w);
  }
  for (const m of xml.matchAll(/<relation ([^>]*?)>([\s\S]*?)<\/relation>/g)) {
    const a = attrs(m[1]); const t = tagsOf(m[2]);
    if (!(t.type === 'multipolygon' && (t.landuse || t.natural || t.leisure || t.building || t.waterway))) continue;
    const members = [...m[2].matchAll(/<member ([^>]*)\/>/g)].map(x => attrs(x[1])).filter(x => x.type === 'way').map(x => ({type: 'way', ref: +x.ref, role: x.role, geometry: ways.get(+x.ref)?.geometry}));
    els.push({type: 'relation', id: +a.id, tags: t, members});
  }
  return els;
}
async function get(s, w, n, e, depth = 0) {
  const name = path.join(out, `chunk_api_${s.toFixed(4)}_${w.toFixed(4)}.json`);
  if (fs.existsSync(name)) { console.log('skip', name); return; }
  const url = `https://api.openstreetmap.org/api/0.6/map?bbox=${w},${s},${e},${n}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    let res; try { res = await fetch(url, {headers: {'User-Agent': 'map-prototype/1.0'}}); } catch (err) { console.log('net', err.message); await sleep(5000 * attempt); continue; }
    if (res.status === 400 || res.status === 509) {
      const txt = await res.text();
      if (/too many nodes|limit/i.test(txt) || res.status === 400) {
        console.log(`split (${txt.slice(0, 80)})`);
        const ms = (s + n) / 2, mw = (w + e) / 2;
        for (const [a, b, c, d] of [[s, w, ms, mw], [s, mw, ms, e], [ms, w, n, mw], [ms, mw, n, e]]) await get(a, b, c, d, depth + 1);
        return;
      }
    }
    if (!res.ok) { console.log('http', res.status); await sleep(8000 * attempt); continue; }
    const xml = await res.text();
    const els = parse(xml);
    fs.writeFileSync(name, JSON.stringify({version: 0.6, elements: els}));
    console.log('ok', name, els.length, 'elements', (xml.length / 1e6).toFixed(1) + 'MB');
    await sleep(1500);
    return;
  }
  console.log('FAILED', s, w, n, e);
}
(async () => {
  const LAT0 = -22.5600, LAT1 = -22.2900, LON0 = -44.0900, LON1 = -43.7450, NS = 4, NW = 4;
  for (let i = 0; i < NS; i++) for (let j = 0; j < NW; j++) {
    const s = LAT0 + (LAT1 - LAT0) * i / NS, n = LAT0 + (LAT1 - LAT0) * (i + 1) / NS, w = LON0 + (LON1 - LON0) * j / NW, e = LON0 + (LON1 - LON0) * (j + 1) / NW;
    await get(+s.toFixed(4), +w.toFixed(4), +n.toFixed(4), +e.toFixed(4));
  }
  console.log('DONE');
})();
