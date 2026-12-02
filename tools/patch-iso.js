// Aplica a maquete isométrica no site, partindo SEMPRE do arquivo original (backup).
// Uso: node tools/patch-iso.js <original.html> <saída.html> build tools/engine-iso.js
const fs = require('fs'), path = require('path');
const [, , siteIn, siteOut, B, engineFile] = process.argv;
let html = fs.readFileSync(siteIn, 'utf8');
const must = (c, m) => { if (!c) { console.error('FALHOU: ' + m); process.exit(1); } };
const rep = (from, to) => { must(html.includes(from), 'trecho não encontrado: ' + from.slice(0, 80)); html = html.replace(from, to); };
const between = (startMark, endMark, to, keepEnd = true) => {
  const a = html.indexOf(startMark); const b = html.indexOf(endMark, a);
  must(a > 0 && b > a, 'bloco não encontrado: ' + startMark.slice(0, 60));
  html = html.slice(0, a) + to + (keepEnd ? html.slice(b) : html.slice(b + endMark.length));
};

// 1. dados
const lines = html.split('\n');
const li = lines.findIndex(l => l.startsWith('const schoolMapData = '));
const d = JSON.parse(lines[li].replace(/^const schoolMapData = /, '').replace(/;\s*$/, ''));
const L = JSON.parse(fs.readFileSync(path.join(B, 'layers.json'), 'utf8'));
const lc = JSON.parse(fs.readFileSync(path.join(B, 'landcover.json'), 'utf8'));
const {carTracks, trainTracks, riverTracks, wood, urban, park, farm, places, ...osm} = L;
d.districts.forEach(x => { if (x.id === 'ipiabas') x.emoji = '✈️'; });
const nd = {cityBbox: d.cityBbox, districts: d.districts, osm,
  ground: {src: fs.readFileSync(path.join(B, 'ground.webp.txt'), 'utf8').trim(), trees: fs.readFileSync(path.join(B, 'trees.webp.txt'), 'utf8').trim(), bbox: lc.bbox},
  region: {src: fs.readFileSync(path.join(B, 'bg.webp.txt'), 'utf8').trim(), bbox: JSON.parse(fs.readFileSync(path.join(B, 'bg.json'), 'utf8')).bbox, cities: JSON.parse(fs.readFileSync(path.join(B, 'neighbors.json'), 'utf8')).cities},
  trainTracks, carTracks, riverTracks, landmarks: d.landmarks, schools: d.schools};
for (const k of Object.keys(d)) if (!(k in nd) && !['terrainDay', 'urbanTiles', 'layers'].includes(k)) nd[k] = d[k];
// encontro dos rios: ponto do Piraí mais perto do Paraíba do Sul, no centro
{
  const dec = (a, q, s0) => { const o = []; let x = 0, y = 0; for (let i = s0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / q, y / q]); } return o; };
  const piraí = osm.rivers.filter(r => r[0] === 55).flatMap(r => dec(r, osm.q, 1)), paraiba = osm.rivers.filter(r => r[0] === 230).flatMap(r => dec(r, osm.q, 1));
  let best = null, bd = 1e9;
  for (const p of piraí) { if (p[0] < 470 || p[0] > 510 || p[1] < 280 || p[1] > 320) continue; for (const q of paraiba) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; best = [+((p[0] + q[0]) / 2).toFixed(2), +((p[1] + q[1]) / 2).toFixed(2)]; } } }
  if (best) nd.confluence = best;
  console.log('encontro dos rios', best, 'dist', bd.toFixed(2));
}
// CIEPs: o prédio principal real (o mais próximo, comprido, de 60 a 140 m), para desenhar na orientação certa
{
  const blds = L.buildings.map(b => { let x = 0, y = 0; const P = []; for (let i = 1; i < b.length; i += 2) { x += b[i]; y += b[i + 1]; P.push([x / L.qb, y / L.qb]); }
    const cx = P.reduce((t, q) => t + q[0], 0) / P.length, cy = P.reduce((t, q) => t + q[1], 0) / P.length;
    let sxx = 0, syy = 0, sxy = 0; for (const q of P) { const dx = q[0] - cx, dy = q[1] - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy); let lo = 1e9, hi = -1e9, lo2 = 1e9, hi2 = -1e9;
    for (const q of P) { const dx = q[0] - cx, dy = q[1] - cy, u = dx * Math.cos(ang) + dy * Math.sin(ang), v = -dx * Math.sin(ang) + dy * Math.cos(ang); lo = Math.min(lo, u); hi = Math.max(hi, u); lo2 = Math.min(lo2, v); hi2 = Math.max(hi2, v); }
    return {c: [cx + Math.cos(ang) * (lo + hi) / 2 - Math.sin(ang) * (lo2 + hi2) / 2, cy + Math.sin(ang) * (lo + hi) / 2 + Math.cos(ang) * (lo2 + hi2) / 2], ang, len: hi - lo, wid: hi2 - lo2}; })
    .filter(b => b.len * 71 >= 60 && b.len * 71 <= 140 && b.len / b.wid >= 2.4);
  const used = new Set();
  nd.schools.filter(sc => /\bCIEP\b/i.test(sc.name)).forEach(sc => {
    let best = null, bd = 1.3;
    for (const b of blds) { const dd = Math.hypot(b.c[0] - sc.point[0], b.c[1] - sc.point[1]); if (dd < bd && !used.has(b)) { bd = dd; best = b; } }
    if (best) { used.add(best); sc.footprint = {c: best.c.map(v => +v.toFixed(3)), ang: +best.ang.toFixed(3), len: +best.len.toFixed(3), wid: +best.wid.toFixed(3)}; sc.point = sc.footprint.c.slice(); }   // o ponto da escola passa a ser o centro do prédio
    console.log('CIEP', sc.name, best ? `prédio ${Math.round(best.len * 71)}x${Math.round(best.wid * 71)} m, ${Math.round(best.ang * 180 / Math.PI)}°` : 'sem prédio');
  });
}
// JSON.parse de uma string é bem mais rápido de interpretar do que um objeto literal gigante
lines[li] = "const schoolMapData = JSON.parse('" + JSON.stringify(nd).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/<\/(script)/gi, '<\\/$1') + "');";
html = lines.join('\n');

// 2. motor
between('  // Compile vector Path2Ds once for crisp native-DPR rendering at ANY zoom!', '  bakeDiorama(null);\n', fs.readFileSync(engineFile, 'utf8'), false);
rep('const {cityBbox, districts, terrainDay, urbanTiles, layers, trainTracks, carTracks, riverTracks, landmarks} = schoolMapData;',
    'const {cityBbox, districts, trainTracks, carTracks, riverTracks, landmarks} = schoolMapData;');

// 2b. miniaturas, referências e vida: entram depois das trilhas compiladas (precisam delas)
rep(`  // State
  let activeDistrict = null;`, fs.readFileSync(path.join(path.dirname(engineFile), 'engine-life.js'), 'utf8') + fs.readFileSync(path.join(path.dirname(engineFile), 'engine-scale.js'), 'utf8').replace('__SCALE_GEO__', () => fs.readFileSync(path.join(B, 'scale-geo.json'), 'utf8')) + fs.readFileSync(path.join(path.dirname(engineFile), 'school-icons.js'), 'utf8') + `
  // State
  let activeDistrict = null;`);
// clique: distrito certo mesmo com o motor novo
rep(`      if (bctx.isPointInPath(districtPaths.get(d.id), wx * BAKE_SCALE, wy * BAKE_SCALE)) return d;`,
    `      if (hitCtx.isPointInPath(districtPaths.get(d.id), wx, wy)) return d;`);
// clicar no mapa: outro distrito abre ele; o mesmo distrito aproxima; fora do município volta ao todo
rep(`        } else {
          focusDistrict(null);
        }`,
`        } else if (hit && hit.id !== activeDistrict.id) {
          focusDistrict(hit);
        } else if (hit) {
          targetCam = {cx: wx, cy: wy, zoom: Math.min(34, targetCam.zoom * 1.7)};
        } else {
          focusDistrict(null);
        }`);
// escolas e palcos viram miniaturas
rep('btn.innerHTML = `<span class="tb-pin-body">${won ? trophySvg : clapperSvg}</span>`;',
    'btn.innerHTML = `<span class="tb-pin-body tb-mini ${pinClass(school)}" style="${pinStyle(school)}">${schoolMini(school, won)}</span><span class="tb-tag" style="${tagStyle(school)}"><span class="tg-s">${shortName(school)}</span><span class="tg-f">${(won ? "🏆 " : "") + school.name}</span></span>`;');
rep('btn.innerHTML = `<span class="tb-landmark-body">${lm.emoji}</span>`;',
    'btn.innerHTML = `<span class="tb-landmark-body tb-mini" style="--sc:#f1b84b">${landmarkMini(lm.emoji)}</span>`;');
rep(`<div class="tiny-overlay-pins" id="tiny-overlay-pins"></div>`, `<div class="tiny-curios" id="tiny-curios"></div>
      <div class="tiny-overlay-pins" id="tiny-overlay-pins"></div>`);
// nuvens antigas saem; entram barcos e sombras de nuvens no chão
between('      // 4d. Soft Fluffy Clouds', `    }

    ctx.restore(); // end world transform`, `      drawWorldLife(ctx, tSec, dt);
`);
// maria-fumaça: fumaça sobe na tela, locomotiva preta
rep(`          const px = loco.x - Math.cos(loco.angle) * (sz * s * 0.85);
          const py = loco.y - Math.sin(loco.angle) * (sz * s * 0.85) - puff * sz * 1.7;`,
`          const px = loco.x - Math.cos(loco.angle) * (sz * s * 0.85) + UPW[0] * puff * sz * 2.6;
          const py = loco.y - Math.sin(loco.angle) * (sz * s * 0.85) + UPW[1] * puff * sz * 2.6;`);
// estilos das miniaturas
rep(`@media(prefers-reduced-motion:reduce){.tb-pin.is-award .tb-pin-body::after{animation:none!important}}`,
`@media(prefers-reduced-motion:reduce){.tb-pin.is-award .tb-pin-body::after{animation:none!important}}
.tiny-canvas-stage{isolation:isolate}
/* tamanho dos ícones: uma regra só, pelo zoom (--ps vai de .6 a 1; 1 = o tamanho da estação) */
.tiny-overlay-pins .tb-mini,.tiny-curios .tb-mini{scale:var(--ps,1);transform-origin:50% 88%}
.tb-pin .tb-pin-body.tb-mini.is-fp{width:calc(var(--w) * 1px)!important;height:calc(var(--h) * 1px)!important;transform:none!important;animation:none!important;transform-origin:50% 50%}
.tb-pin:hover .tb-pin-body.tb-mini.is-fp,.tb-pin.is-selected .tb-pin-body.tb-mini.is-fp{filter:drop-shadow(1.7px 0 0 #fff) drop-shadow(-1.7px 0 0 #fff) drop-shadow(0 1.7px 0 #fff) drop-shadow(0 -1.7px 0 #fff) drop-shadow(0 0 9px #ffd67e) drop-shadow(0 5px 5px #000a)}
.tb-pin,.tb-landmark{animation:pin-in .32s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes pin-in{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}}
/* de longe: pontos coloridos, sem desenho */
.is-compact .tb-pin .tb-pin-body.tb-mini.tb-mini.is-fp,.is-compact .tb-pin .tb-pin-body.tb-mini.tb-mini{width:14px!important;height:14px!important;background:var(--sc,#c42828)!important;filter:none!important;border-radius:50%}
.is-compact .tb-pin .tb-pin-body.tb-mini,.is-compact .tb-landmark .tb-landmark-body.tb-mini{width:14px!important;height:14px!important;scale:1;transform:none!important;animation:none!important;border-radius:50%;background:var(--sc,#c42828);box-shadow:0 0 0 2px #fff,0 2px 6px #000a;filter:none}
.is-compact .tb-pin.is-award .tb-pin-body.tb-mini{box-shadow:0 0 0 2px #fff,0 0 0 4px #f1b84b,0 2px 6px #000a}
.is-compact .tb-mini svg{display:none}.is-compact .tb-pin.is-l{pointer-events:auto}
.tiny-curios.is-compact{display:none}

@media(prefers-reduced-motion:reduce){.tb-pin,.tb-landmark{animation:none}}
.mini-plane{animation:mini-plane 3.6s ease-in-out infinite;transform-origin:24px 27px}
@keyframes mini-plane{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-1.6px) rotate(2deg)}}
.map-back-to-map{display:none}
.map-touch-hint,.map-floating-controls .map-btn-full{display:none}
@media(any-pointer:coarse){
  .schools-map-stage .tiny-canvas-stage{touch-action:pan-y}
  .map-touch-hint{position:absolute;left:10px;bottom:16px;z-index:25;display:block;max-width:calc(100% - 150px);padding:7px 10px;border-radius:9px;background:#1d202ef2;color:#fff8ee;font:700 .75rem/1.35 Archivo,system-ui,sans-serif;pointer-events:none}
  .tiny-canvas-stage.has-sheet .map-touch-hint{bottom:10px;max-width:calc(100% - 20px)}
  .tiny-canvas-stage.has-sheet:has(.map-discovery:not([hidden])) .map-touch-hint,.tiny-canvas-stage.has-sheet:not([data-sheet=map]) .map-touch-hint{display:none}
  .tiny-canvas-stage .map-floating-controls .map-btn-full{display:block;justify-self:end;width:auto;min-height:44px;padding:0 12px;border-radius:12px;font-size:.8rem;white-space:nowrap}
  .is-compact .tb-pin{padding:12px}
  .tb-pin:active .tb-pin-body.tb-mini{scale:calc(var(--ps,1) * .92)}
}
.schools-map-stage .tiny-canvas-stage.is-immersive{position:fixed!important;inset:0;z-index:2147483000;min-height:0!important;height:100dvh;width:100vw;border-radius:0;touch-action:none}
body.map-immersive{overflow:hidden;overscroll-behavior:none}
.is-immersive .map-touch-hint{bottom:calc(16px + env(safe-area-inset-bottom,0px))}
.is-immersive .map-floating-controls{top:auto;bottom:calc(14px + env(safe-area-inset-bottom,0px))}
.is-immersive .map-focus{top:calc(10px + env(safe-area-inset-top,0px))}
/* celular: mapa mais alto, controles menores embaixo à direita, título compacto no alto */
@media(max-width:640px){
  .schools-map{padding:clamp(10px,3vw,16px)}
  .schools-map-heading{gap:10px;margin-bottom:12px}
  .schools-map-filters{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto);align-items:end;gap:8px;width:100%}
  .schools-map-filter{display:grid;gap:3px;min-width:0}
  .schools-map-filter select{width:100%;min-width:0;min-height:44px;text-overflow:ellipsis}
  .schools-map-awards{max-width:100%;min-height:44px;padding:0 10px}
  .schools-map-awards input{flex:none}
  .schools-map-stage .tiny-canvas-stage{min-height:min(74vh,560px)}
  .tiny-canvas-stage .map-floating-controls{top:auto;bottom:12px;right:10px;gap:4px}
  .tiny-canvas-stage .map-floating-controls button{width:34px;height:34px;border-radius:9px;font-size:1.05rem}
  .tiny-canvas-stage .map-compass{display:none}
  .tiny-canvas-stage .map-focus{left:10px;right:56px;top:10px;bottom:auto;max-width:none;gap:0;align-content:start}
  .tiny-canvas-stage .map-focus-kicker{font-size:.56rem;letter-spacing:.1em}
  .tiny-canvas-stage .map-focus-name{font-size:1.25rem}
  .tiny-canvas-stage .map-focus-stats{font-size:.66rem}
  .tiny-canvas-stage .map-focus-row{margin-top:5px;gap:5px}
  .tiny-canvas-stage .map-focus-nav button{width:28px;height:28px;font-size:1rem}
  .map-focus-back{font-size:.66rem!important;padding:5px 9px!important;margin-top:0!important}
  .schools-map-caption{padding:8px 12px}
  .schools-map-footer-bar{padding:6px 12px}
  .schools-map-legend{font-size:.66rem;gap:4px 10px}
  .map-back-to-map{display:block;position:sticky;top:76px;z-index:5;justify-self:start;margin:0 0 10px;border:1px solid #f1b84b66;border-radius:999px;background:#1d202ef0;color:#ffdf94;font:800 .78rem Archivo,system-ui,sans-serif;padding:8px 14px;cursor:pointer}
  .tb-tag{font-size:.56rem}
}
.tb-tag{position:absolute;left:calc(50% + var(--tx,0) * var(--ps,1) * 1px);top:calc(50% + 6px + var(--ty,0) * var(--ps,1) * 1px);translate:-50% 0;white-space:nowrap;padding:2px 7px 2px 6px;border-radius:999px;background:#fffaf0;color:#2a2230;font:800 .62rem/1.25 Archivo,system-ui,sans-serif;letter-spacing:.01em;box-shadow:0 0 0 1.5px var(--sc,#c42828),0 3px 8px #0006;pointer-events:none;opacity:0;transition:opacity .2s,translate .2s;z-index:3}
.tb-tag .tg-f{display:none}.tb-pin:hover .tb-tag .tg-s,.tb-pin.is-selected .tb-tag .tg-s,.tb-pin.is-highlighted .tb-tag .tg-s,.tb-pin:focus-visible .tb-tag .tg-s{display:none}
.tb-pin:hover .tb-tag .tg-f,.tb-pin.is-selected .tb-tag .tg-f,.tb-pin.is-highlighted .tb-tag .tg-f,.tb-pin:focus-visible .tb-tag .tg-f{display:inline}
.tb-pin:hover .tb-tag,.tb-pin.is-selected .tb-tag,.tb-pin.is-highlighted .tb-tag{font-size:.68rem;padding:3px 9px 3px 7px}
.tb-tag::before{content:"";display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:var(--sc,#c42828);vertical-align:1px}
.tb-pin:hover .tb-tag,.tb-pin:focus-visible .tb-tag,.tb-pin.is-selected .tb-tag{opacity:1}
.tb-pin:hover .tb-tag,.tb-pin.is-selected .tb-tag{z-index:6;translate:-50% 2px}
.tb-pin:hover,.tb-pin.is-selected{z-index:30!important}
.is-compact .tb-tag{top:calc(50% + 10px)}
.tb-pin.is-highlighted .tb-pin-body.tb-mini{filter:drop-shadow(1.7px 0 0 #fff) drop-shadow(-1.7px 0 0 #fff) drop-shadow(0 1.7px 0 #fff) drop-shadow(0 -1.7px 0 #fff) drop-shadow(0 0 10px #ffd67e) drop-shadow(0 5px 5px #000a)!important;transition:filter .2s}
.tb-pin.is-highlighted .tb-tag{opacity:1;z-index:6}
.tb-pin:hover,.tb-pin.is-selected,.tb-pin.is-highlighted,.tb-pin:focus-visible{z-index:30}
.tb-tag::after{content:"";position:absolute;left:50%;top:-4px;width:7px;height:7px;translate:-50% 0;rotate:45deg;background:#fffaf0;box-shadow:-1.5px -1.5px 0 0 var(--sc,#c42828);z-index:-1}
.tb-pin.is-shared{pointer-events:none;animation-delay:.1s}.tb-pin.is-shared .tb-mini{visibility:hidden}.tb-pin.is-shared::after{display:none}
.tb-pin.is-shared .tb-tag{opacity:1!important;pointer-events:auto;cursor:pointer;top:calc(50% + 28px + var(--ty,0) * var(--ps,1) * 1px);background:#f4efe2}
.tb-pin.is-shared .tb-tag::after{display:none}.tb-pin.has-shared .tb-tag{opacity:1}
.is-compact .tb-pin.is-shared{display:none}
.tb-pin.is-selected::before{display:block!important;background:none;border:2px solid #ffd67e;box-shadow:0 0 10px #ffd67e88;animation:sel-ripple 1.8s ease-out infinite!important}
@keyframes sel-ripple{0%{scale:.55;opacity:.95}100%{scale:1.9;opacity:0}}
.map-schoolnav{position:absolute;top:12px;left:50%;z-index:40;display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(22,18,30,.84);border:1px solid rgba(255,250,240,.16);box-shadow:0 8px 22px rgba(0,0,0,.35);color:#fffaf0;opacity:0;translate:-50% -10px;pointer-events:none;transition:opacity .2s,translate .2s;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.map-schoolnav.is-on{opacity:1;translate:-50% 0;pointer-events:auto}
.map-schoolnav button{width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:inherit;font:800 1.05rem/1 Archivo,system-ui,sans-serif;cursor:pointer}
.map-schoolnav button:hover,.map-schoolnav button:focus-visible{background:rgba(255,250,240,.14)}
.map-schoolnav .sn-x{font-size:.85rem;margin-left:2px;background:rgba(255,250,240,.1)}
.map-schoolnav .sn-name{font:700 .74rem/1.1 Archivo,system-ui,sans-serif;padding:0 6px;max-width:min(46vw,300px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.map-schoolnav .sn-name b{color:#ffd67e;font-weight:800;margin-right:2px}
@media (pointer:coarse){.map-schoolnav button{width:38px;height:38px}}
@media (max-width:640px){.tiny-canvas-stage .map-schoolnav{top:auto;bottom:12px;left:12px;translate:0 10px;max-width:calc(100% - 84px)}.tiny-canvas-stage .map-schoolnav.is-on{translate:0 0}.tiny-canvas-stage .map-schoolnav .sn-name{max-width:none;min-width:0;flex:1}}
/* No celular, a ficha fica sobre o mapa e as listas ocupam a área inteira. */
.tiny-canvas-stage .schools-map-panel.map-sheet{position:absolute;inset:0;z-index:45;display:block;max-height:none;margin:0;padding:env(safe-area-inset-top,0px) 12px calc(14px + env(safe-area-inset-bottom,0px));border:0;border-radius:0;background:#1d202e;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;cursor:auto;user-select:auto}
.tiny-canvas-stage[data-sheet=map] .map-sheet{display:none}
.map-sheet .sheet-head{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:60px;margin:0 -12px 10px;padding:8px 12px;border-bottom:1px solid #ffffff24;background:#1d202e;color:#fff8ee}
.map-sheet .map-panel-title{font:800 .95rem/1.2 Archivo,system-ui,sans-serif}
.map-sheet .map-panel-back,.map-explore-actions button{min-height:44px;padding:6px 11px;border:1px solid #f1b84b6b;border-radius:10px;background:#2a2932;color:#ffdf94;font:800 .78rem/1.2 Archivo,system-ui,sans-serif;cursor:pointer}
.map-sheet .map-panel-back{flex:none;text-align:center}
.map-sheet .schools-map-filters{margin-top:8px}
.map-sheet .schools-map-panel-controls{margin-bottom:16px}
.map-sheet :is(.map-back-to-map,.district-nav-bar,.district-hero-card,.school-detail-back,.schools-map-center-school){display:none!important}
.tiny-canvas-stage[data-sheet=films] .map-sheet .schools-map-panel-controls{display:none}
.map-explore-actions{display:grid;gap:4px;justify-items:end;padding:4px 8px;background:#1d202e;border-top:1px solid #ffffff20}
.map-explore-actions:has(.map-discovery[hidden]){display:none}
.is-immersive > .map-explore-actions{position:absolute;z-index:42;inset:auto 8px calc(8px + env(safe-area-inset-bottom,0px));padding:0;border:0;background:none;pointer-events:none}
.is-immersive > .map-explore-actions button,.is-immersive .map-discovery{pointer-events:auto}
.map-discovery[hidden]{display:none}
.map-discovery{justify-self:stretch;display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:5px;align-items:center;padding:4px 0;color:#fff8ee}
.is-immersive .map-discovery{padding:5px;border:1px solid #f1b84b55;border-radius:12px;background:#1d202ef7}
.discovery-meta{display:grid;gap:4px;min-width:0}
.discovery-school{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:800 .86rem/1.17 Archivo,system-ui,sans-serif}
.discovery-preview{display:flex;align-items:baseline;gap:4px;min-width:0;font:700 .72rem/1.2 Archivo,system-ui,sans-serif}
.discovery-count{flex:none;color:#ffdf94;white-space:nowrap}
.discovery-feature{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e5e6ef}
.discovery-feature::before{content:"· ";color:#ffdf94}
.map-discovery .discovery-close{width:44px;padding:0;font-size:1.25rem}
.map-discovery .discovery-films{max-width:clamp(64px,24vw,116px);padding-inline:6px;background:#ffdf94;color:#1d202e}
.map-explore-actions button:focus-visible,.map-sheet .map-panel-back:focus-visible{outline:2px solid #ffdf94;outline-offset:2px}
.tiny-canvas-stage.has-sheet .map-focus,.tiny-canvas-stage.has-sheet .map-schoolnav{display:none!important}
.schools-map-stage:has(.tiny-canvas-stage.has-sheet) .schools-map-caption{display:none}
.map-district-nav{position:absolute;z-index:42;top:calc(8px + env(safe-area-inset-top,0px));left:8px;right:8px;display:grid;grid-template-columns:44px minmax(0,1fr) 44px 44px;gap:4px;align-items:center;padding:4px;border:1px solid #ffffff26;border-radius:14px;background:#1d202ef5;color:#fffaf0;box-shadow:0 6px 18px #0006}
.map-district-nav button{min-height:44px;border:1px solid #f1b84b54;border-radius:10px;background:#f1b84b1b;color:#ffdf94;cursor:pointer}
.map-district-nav button:focus-visible{outline:2px solid #ffdf94;outline-offset:1px}
.map-district-nav .md-arrow{padding:0 0 3px;font:700 1.65rem/1 Archivo,system-ui,sans-serif}
.map-district-nav .md-arrow[aria-disabled="true"]{opacity:.32;cursor:default}
.md-context{min-width:0;text-align:center}
.map-district-nav .map-find-school{display:grid;place-items:center;padding:0;background:#303446;color:#fff8ee;border-color:#ffffff26}
.map-district-nav .map-find-school svg{width:18px;height:18px}
.md-title,.md-count{overflow:hidden;text-overflow:ellipsis}
.md-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font:800 .91rem/1.08 Archivo,system-ui,sans-serif;text-wrap:balance}
.md-count{display:block;white-space:nowrap}
.md-count{margin-top:2px;color:#ffdf94;font:700 .72rem/1.2 Archivo,system-ui,sans-serif}
.map-floating-controls .map-city-button{display:none}
.tiny-canvas-stage.has-sheet .map-floating-controls{top:calc(68px + env(safe-area-inset-top,0px));bottom:auto!important;right:8px;display:flex;gap:4px;pointer-events:none}
.tiny-canvas-stage.has-sheet .map-floating-controls button{width:44px;height:44px;border-radius:10px;pointer-events:auto}
.tiny-canvas-stage.has-sheet .map-floating-controls #map-btn-fit{display:none}
.tiny-canvas-stage.has-sheet .map-floating-controls .map-btn-full{order:1;width:44px;min-width:0;padding:0;font-size:1.2rem}
.tiny-canvas-stage.has-sheet .map-floating-controls .map-city-button{display:block;width:auto;padding:0 9px;color:#ffdf94;font:800 .76rem/1 Archivo,system-ui,sans-serif}
.tiny-canvas-stage.has-sheet .map-floating-controls .map-city-button:is(:hover,:focus-visible){color:#151822}
.tiny-canvas-stage.has-sheet:not([data-sheet=map]) :is(.map-floating-controls,.map-district-nav,.map-explore-actions){visibility:hidden}
.schools-map-stage:has(> .tiny-canvas-stage.has-sheet) > .schools-map-footer-bar,
.schools-map-stage:has(> .tiny-canvas-stage.has-sheet:not([data-sheet=map])) > .map-explore-actions{display:none}
/* escalas: Local · Nacional · Internacional */
.schools-map-layout[hidden]{display:none!important}
.scale-tabs{display:inline-flex;gap:4px;margin:0 0 12px;padding:4px;border:1px solid #f1b84b40;border-radius:999px;background:#1d202e}
.scale-tab{border:0;border-radius:999px;padding:8px 16px;background:transparent;color:#f7efe4c0;font:800 .82rem/1 Archivo,system-ui,sans-serif;cursor:pointer;transition:background .2s,color .2s}
.scale-tab:hover{color:#fff}
.scale-tab.is-on{background:#f1b84b;color:#1d202e}
.scale-tab:focus-visible{outline:2px solid #ffdf94;outline-offset:2px}
@media(max-width:640px){.scale-tabs{display:flex;width:100%}.scale-tab{flex:1;padding:10px 6px}}
.schools-map-stage .tiny-canvas-stage.scale-stage{cursor:default;touch-action:pan-y;background:radial-gradient(ellipse at 50% 38%,#232a3c,#141824 70%)}
.scale-wrap .sc-place{color:#fffaf0}
.scale-svg{position:absolute;inset:0;width:100%;height:100%;display:block;filter:drop-shadow(0 10px 12px #0008)}
.scale-pins{position:absolute;inset:0;pointer-events:none;z-index:5}
.sc-ctx{fill:#252b34;stroke:#323a46;stroke-width:.7;vector-effect:non-scaling-stroke}
.sc-side use{fill:#7a4f2c;stroke:#7a4f2c;stroke-width:2;vector-effect:non-scaling-stroke}
.sc-top{fill:#3d5a3a;stroke:#24332a;stroke-width:.8;vector-effect:non-scaling-stroke;transition:fill .25s,opacity .25s}
.sc-top.is-home{fill:#466e3b}
.sc-top.is-lit{fill:#5e9e42;stroke:#f1b84b;stroke-width:1.4;cursor:pointer}
.sc-top.is-lit:hover,.sc-top.is-hover{fill:#74b350}
.scale-svg.has-focus .sc-top.is-lit:not(.is-on){opacity:.6}
.sc-top.is-on{fill:#80c457;stroke:#ffdf94;stroke-width:2.6}
.sc-arc{fill:none;stroke:#f1b84b;stroke-width:2;stroke-dasharray:7 7;vector-effect:non-scaling-stroke;opacity:.85;animation:sc-dash 1.4s linear infinite}
.sc-arc.is-on{stroke:#ffdf94;stroke-width:3.4;opacity:1}
.scale-svg.has-focus .sc-arc:not(.is-on){opacity:.3}
@keyframes sc-dash{to{stroke-dashoffset:-14}}
.sc-origin{fill:#e0533d;stroke:#fff;stroke-width:2;vector-effect:non-scaling-stroke}
.sc-origin-label{position:absolute;translate:-50% 9px;color:#fffaf0;font:800 .66rem/1 Archivo,system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 6px #000}
.sc-pin{position:absolute;translate:-50% -50%;display:block;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;animation:sc-pop .35s cubic-bezier(.2,1.4,.4,1) both}
.sc-pin span{position:relative;display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border:1.5px solid #f1b84b;border-radius:999px;background:#2a2230;color:#ffdf94;font:800 .64rem/1 Archivo,system-ui,sans-serif;box-shadow:0 2px 7px #000a;transition:scale .18s,background .18s,color .18s}
.sc-pin b{position:absolute;left:50%;top:calc(100% + 2px);translate:-50% 0;color:#fffaf0;font:800 .62rem/1.1 Archivo,system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 7px #000c;pointer-events:none}
.sc-pin.no-label:not(:hover):not(.is-on):not(.is-hover):not(:focus-visible) b{display:none}
.sc-pin.has-award span::after{content:"★";position:absolute;top:-8px;right:-6px;color:#f1b84b;font-size:.62rem;text-shadow:0 0 3px #000,0 0 2px #000}
.sc-pin:hover,.sc-pin.is-on,.sc-pin.is-hover,.sc-pin:focus-visible{z-index:3}
.sc-pin:hover span,.sc-pin.is-on span,.sc-pin.is-hover span{scale:1.18;background:#f1b84b;color:#1d202e}
.sc-pin:hover b,.sc-pin.is-on b,.sc-pin.is-hover b{color:#ffdf94}
.sc-pin:focus-visible{outline:none}.sc-pin:focus-visible span{outline:2px solid #fff;outline-offset:2px}
@keyframes sc-pop{from{opacity:0;scale:.4}}
@media(max-width:640px){.sc-pin span{min-width:17px;height:17px;padding:0 4px;font-size:.58rem}.sc-pin b{font-size:.56rem}}
@media (prefers-reduced-motion:reduce){.sc-pin{animation:none}}
.sc-code{display:grid!important;place-items:center;font:800 .74rem/1 Archivo,system-ui,sans-serif!important;color:#ffdf94}
.sc-sil{width:78%;height:78%;overflow:visible}
.sc-sil path{fill:#5e9e42;stroke:#f1b84b;stroke-width:1.2;vector-effect:non-scaling-stroke}
.sc-origin-label.is-link{padding:3px 6px;border:0;border-radius:6px;background:none;cursor:pointer;pointer-events:auto;text-decoration:underline dotted #ffdf94 1.5px;text-underline-offset:3px}
.sc-origin-label.is-link:hover,.sc-origin-label.is-link:focus-visible{background:#1d202ecc;color:#ffdf94;outline:none}
.sc-top.is-home.is-link{cursor:pointer}
.sc-top.is-home.is-link:hover{fill:#5a8a48;stroke:#ffdf94;stroke-width:1.6}
.sc-archive{display:inline-block;margin:14px 0 4px;color:#ffdf94;font:800 .82rem/1.2 Archivo,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px}
.sc-archive:hover{color:#fff}
.schools-map-films li:has(.map-film-play){display:flex;align-items:center;gap:6px}
.schools-map-films li:has(.map-film-play)>a:first-child{flex:1;min-width:0}
.map-film-play{flex:none;display:grid;place-items:center;width:32px;height:32px;padding-left:2px;border-radius:50%;background:#f1b84b;color:#1d202e!important;font-size:.78rem;text-decoration:none!important;box-shadow:0 2px 6px #0006;transition:scale .15s}
.map-film-play:hover,.map-film-play:focus-visible{scale:1.1;outline:none;box-shadow:0 0 0 2px #fff}
.sc-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:14px}
.sc-foot .sc-archive{margin:0}
.sc-share{padding:7px 12px;border:1px solid #f1b84b80;border-radius:999px;background:#f1b84b1a;color:#ffdf94;font:800 .78rem/1 Archivo,system-ui,sans-serif;cursor:pointer}
.sc-share:hover,.sc-share.is-done{background:#f1b84b;color:#1d202e}
.scale-panel>.schools-map-filters{margin:0 0 12px}
.scale-wrap .regions-grid{grid-auto-rows:auto!important;align-content:start!important;flex:none!important}
.scale-wrap .region-card-btn.is-hover{border-color:#f1b84b99;background:#ffffff0d}
.scale-tab-n{display:inline-block;margin-left:6px;padding:2px 6px;border-radius:999px;background:#ffffff1a;font-size:.68rem;vertical-align:1px}
.scale-tab.is-on .scale-tab-n{background:#1d202e33}
@media(max-width:640px){.scale-tab-n{margin-left:4px;padding:1px 4px;font-size:.6rem}}
.sc-km{display:block;margin-top:3px;color:#ffdf94;font:700 .74rem/1.2 Archivo,system-ui,sans-serif}
.sc-home-hint{position:absolute;left:12px;bottom:12px;padding:6px 11px;border:1px solid #f1b84b66;border-radius:999px;background:#1d202ee6;color:#ffdf94;font:800 .72rem/1 Archivo,system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 12px #0008}
.film-row-school{display:block;margin-top:2px;color:#aab3c8;font:600 .74rem/1.3 Archivo,system-ui,sans-serif}
.sc-note{margin:2px 0 10px;color:#ffdf94;font-size:.82rem}
@media (prefers-reduced-motion:reduce){.sc-arc{animation:none}}
.tb-cluster:not(.is-close):hover .tb-cluster-body{scale:1.12;transition:scale .15s}
@media (prefers-reduced-motion:reduce){.tb-pin.is-selected::before{animation:none!important;opacity:.7}}
.map-focus::before{content:"";position:absolute;inset:-46px -80px -34px -46px;z-index:-1;pointer-events:none;background:radial-gradient(ellipse 70% 75% at 30% 62%,#0b0e18d9,#0b0e1880 45%,transparent 72%)}
.pin-leaders{position:absolute;inset:0;width:100%;height:100%;z-index:9;pointer-events:none;overflow:visible}
.pin-leaders line{stroke:#fffaf0;stroke-width:1.4;stroke-dasharray:2 2.5;opacity:.85}
.pin-leaders circle{fill:#fffaf0;stroke:#2a2230;stroke-width:1}
.tb-pin.is-award::after{content:"✦";position:absolute;left:calc(50% + 14px);top:calc(50% - 30px);color:#ffd45e;font-size:13px;text-shadow:0 0 6px #ffcf5c,0 1px 2px #0008;pointer-events:none;animation:twinkle 1.8s ease-in-out infinite}
.is-compact .tb-pin.is-award::after{display:none}
@keyframes twinkle{0%,100%{opacity:.35;scale:.7;rotate:0deg}50%{opacity:1;scale:1.15;rotate:20deg}}
.tb-pin:hover .tb-pin-body.tb-mini:not(.is-fp){animation:pin-hop .45s cubic-bezier(.3,1.6,.5,1)!important}
@keyframes pin-hop{0%{transform:translateY(-36%)}40%{transform:translateY(-62%)}100%{transform:translateY(-44%) scale(1.12)}}
@media(prefers-reduced-motion:reduce){.tb-pin.is-award::after,.tb-pin:hover .tb-pin-body.tb-mini{animation:none!important}}
.tiny-curios{position:absolute;inset:0;pointer-events:none;z-index:9;overflow:hidden}
.tb-curio{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.tb-curio .tb-mini{position:absolute;left:0;top:0;opacity:.92;width:calc(34px * var(--mini-scale,1));height:calc(34px * var(--mini-scale,1));transform:translate(-50%,-86%);transition:transform .18s ease}
.tb-mini svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 1.5px #0006)}
.tb-pin .tb-pin-body.tb-mini,.tb-pin.is-award .tb-pin-body.tb-mini,.tb-landmark .tb-landmark-body.tb-mini{width:46px;height:46px;border:0;border-radius:0;background:none;box-shadow:none;outline:none;transform:translateY(-36%);transition:transform .18s ease,filter .18s ease}
.tb-pin-body.tb-mini svg,.tb-landmark-body.tb-mini svg{width:100%;height:100%}
.tb-pin.is-award .tb-pin-body.tb-mini::after{display:none}
.tb-pin .tb-pin-body.tb-mini.is-ciep{width:76px;height:58px}
.tb-pin.is-l{pointer-events:none}.tb-pin.is-l svg .hit{pointer-events:visiblePainted;cursor:pointer}
.tb-pin.is-l svg .hit{pointer-events:visiblePainted;cursor:pointer}
.tb-pin .tb-pin-body.tb-mini,.tb-pin.is-award .tb-pin-body.tb-mini{width:56px;height:56px;animation:mini-float 3.2s ease-in-out infinite;filter:drop-shadow(1.7px 0 0 #fff) drop-shadow(-1.7px 0 0 #fff) drop-shadow(0 1.7px 0 #fff) drop-shadow(0 -1.7px 0 #fff) drop-shadow(0 0 1px #2a2030) drop-shadow(0 5px 5px #000a)}
.tb-pin.is-award .tb-pin-body.tb-mini{filter:drop-shadow(1.7px 0 0 #fff) drop-shadow(-1.7px 0 0 #fff) drop-shadow(0 1.7px 0 #fff) drop-shadow(0 -1.7px 0 #fff) drop-shadow(0 0 1px #2a2030) drop-shadow(0 0 9px #ffcf5c) drop-shadow(0 5px 5px #000a)}
.tb-pin::before{display:none!important}
.tb-pin::before{content:"";position:absolute;left:50%;top:50%;width:46px;height:18px;margin:-2px 0 0 -23px;border-radius:50%;background:radial-gradient(closest-side,#fff6d6e6,#ffd67e55 55%,transparent);pointer-events:none;animation:mini-halo 3.2s ease-in-out infinite}
.tb-pin:nth-child(3n+1) .tb-pin-body.tb-mini,.tb-pin:nth-child(3n+1)::before{animation-delay:-1.1s}.tb-pin:nth-child(3n+2) .tb-pin-body.tb-mini,.tb-pin:nth-child(3n+2)::before{animation-delay:-2.2s}
@keyframes mini-float{0%,100%{transform:translateY(-36%)}50%{transform:translateY(-44%)}}
@keyframes mini-halo{0%,100%{opacity:.95;transform:scale(1)}50%{opacity:.6;transform:scale(.86)}}
.tb-pin:hover .tb-pin-body.tb-mini,.tb-pin.is-highlighted .tb-pin-body.tb-mini,.tb-pin.is-selected .tb-pin-body.tb-mini{animation:none}
.map-focus{position:absolute;left:clamp(14px,2.4vw,26px);bottom:clamp(14px,2.4vw,24px);z-index:12;display:grid;gap:2px;max-width:min(60%,440px);pointer-events:none;color:#fff8ee;text-shadow:0 2px 14px #0009,0 1px 2px #000a}
.map-focus.is-in{animation:focus-in .45s cubic-bezier(.2,.8,.2,1)}
@keyframes focus-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.map-focus-kicker{font-size:.68rem;font-weight:850;letter-spacing:.14em;text-transform:uppercase;color:#ffd67e;opacity:.9}
.map-focus-name{font-family:"Archivo Black",Archivo,sans-serif;font-weight:400;font-size:clamp(1.4rem,2.9vw,2.5rem);white-space:nowrap;line-height:.95;letter-spacing:-.04em;opacity:.84}
.map-focus-stats{font-size:.8rem;font-weight:750;opacity:.8}
.map-focus-row{display:flex;align-items:center;gap:8px;margin-top:8px;pointer-events:auto}
.map-focus-nav{display:flex;gap:4px}
.map-focus-nav button{width:34px;height:34px;display:grid;place-items:center;padding:0;border:1px solid #ffffff40;border-radius:50%;background:#14172299;backdrop-filter:blur(6px);color:#fff8ee;font:700 1.2rem/1 Archivo,system-ui,sans-serif;cursor:pointer;text-shadow:none;transition:background .15s,border-color .15s,transform .15s}
.map-focus-nav button:hover,.map-focus-nav button:focus-visible{background:#f1b84b;border-color:#f1b84b;color:#151822;outline:none;transform:scale(1.08)}
.map-focus-back{justify-self:start;pointer-events:auto;cursor:pointer;border:1px solid #ffffff40;border-radius:999px;background:#14172299;backdrop-filter:blur(6px);color:#fff8ee;font:700 .76rem Archivo,system-ui,sans-serif;padding:7px 13px;text-shadow:none;transition:background .15s,border-color .15s}
.map-focus-back:hover,.map-focus-back:focus-visible{background:#f1b84b;border-color:#f1b84b;color:#151822;outline:none}
@media(prefers-reduced-motion:reduce){.tb-pin .tb-pin-body.tb-mini,.tb-pin::before,.map-focus.is-in{animation:none!important}}
.tb-pin.is-award .tb-pin-body.tb-mini{filter:drop-shadow(0 0 5px #f1b84baa)}
.tb-pin:hover .tb-pin-body.tb-mini,.tb-pin.is-highlighted .tb-pin-body.tb-mini,.tb-landmark:hover .tb-landmark-body.tb-mini{transform:translateY(-44%) scale(1.18);box-shadow:none}
.tb-pin.is-selected .tb-pin-body.tb-mini{transform:translateY(-48%) scale(1.3);outline:none;filter:drop-shadow(0 0 7px #ffd67e)}
.tb-pin:focus-visible{outline:none}.tb-pin:focus-visible .tb-pin-body.tb-mini{filter:drop-shadow(0 0 0 2px #ffd67e) drop-shadow(0 0 6px #ffd67e)}
.mini-smoke{animation:mini-smoke 2.4s ease-in-out infinite}.mini-smoke-2{animation-delay:-1.2s}
@keyframes mini-smoke{0%{transform:translate(0,2px);opacity:0}40%{opacity:.85}100%{transform:translate(2px,-5px);opacity:0}}
.mini-tear{animation:mini-tear 2.8s ease-in infinite}@keyframes mini-tear{0%,30%{transform:translateY(0);opacity:1}90%{transform:translateY(9px);opacity:0}100%{opacity:0}}
.mini-spark{animation:mini-spark 1.8s ease-in-out infinite}@keyframes mini-spark{0%,100%{opacity:0}50%{opacity:1}}
.mini-wing{animation:mini-wing .9s ease-in-out infinite alternate;transform-origin:36px 9px}@keyframes mini-wing{to{transform:scaleY(-.6)}}
@media(prefers-reduced-motion:reduce){.mini-smoke,.mini-tear,.mini-spark,.mini-wing{animation:none}}`);
// CIEPs no mesmo quarteirão: fora do agrupamento, cada prédio clicável, montados em "L"
rep(`    for (const school of visibleSchools) {
      const [sx, sy] = worldToScreen(school.point[0], school.point[1]);`, `    const lPair = ciepPairOf(visibleSchools), sharedOf = sharedPairs(visibleSchools);
    for (const school of visibleSchools) {
      if (lPair && lPair.includes(school)) continue;
      if (sharedOf.has(school)) continue;
      const [sx, sy] = worldToScreen(school.point[0], school.point[1]);`);
rep(`    if (spiderKey && !spiderFound) spiderKey = null;
    pinsLayer.replaceChildren(frag);`, `    if (lPair) {
      const [ax, ay] = worldToScreen(lPair[0].point[0], lPair[0].point[1]), [bx, by] = worldToScreen(lPair[1].point[0], lPair[1].point[1]);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (mx > -60 && mx < viewW + 60 && my > -60 && my < viewH + 60) {
        // os dois prédios no mesmo quadro (ancorado no meio do par), cada um girado como o telhado real
        const anchor = [(lPair[0].point[0] + lPair[1].point[0]) / 2, (lPair[0].point[1] + lPair[1].point[1]) / 2]; anchor.sep = 1.9;
        lPair.forEach(sc => { sc._ciepAnchor = anchor; sc._ciepPeers = lPair; });
        addSchoolPin(lPair[1], mx, my, false); frag.lastElementChild.classList.add("is-l");
        addSchoolPin(lPair[0], mx, my, false); frag.lastElementChild.classList.add("is-l");
      }
    }
    for (const [sc, host] of sharedOf) {
      const hostEl = [...frag.children].find(e => e.getAttribute("aria-label") === host.name);
      if (!hostEl) continue;
      addSchoolPin(sc, parseFloat(hostEl.style.left), parseFloat(hostEl.style.top), false);
      frag.lastElementChild.classList.add("is-shared"); frag.lastElementChild.dataset.host = host.name;
    }
    if (spiderKey && !spiderFound) spiderKey = null;
    pinsLayer.replaceChildren(frag);`);
// câmera: limitada ao município a cada quadro
rep(`    if (!isDragging) {
      const k = 1 - Math.exp(-10 * dt);`, `    if (isDragging) { constrainCam(cam); targetCam.cx = cam.cx; targetCam.cy = cam.cy; } else constrainCam(targetCam);
    if (!isDragging) {
      const k = 1 - Math.exp(-10 * dt);`);
// afastar solta o distrito sem pular a câmera
rep(`    if (activeDistrict && nextZ < cityFitZoom() * 2.1) {
      focusDistrict(null);
    }`, `    if (activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();`);
rep(`    if (activeDistrict && nextZ < cityFitZoom() * 2.2) focusDistrict(null);
    else targetCam.zoom = nextZ;`, `    targetCam.zoom = nextZ;
    if (activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();`);
// título do distrito em foco
rep(`    if (exitHint) exitHint.hidden = !activeDistrict;`, `    if (exitHint) exitHint.hidden = !activeDistrict;
    updateFocusTitle(null);
    updateTouchControls();`);
rep(`        highlightDistrictCard(hit?.id || null);`, `        highlightDistrictCard(hit?.id || null);
        updateFocusTitle(hit);`);
rep(`<div class="tiny-curios" id="tiny-curios"></div>`, `<div class="tiny-curios" id="tiny-curios"></div>
      <div class="map-focus" id="map-focus" aria-live="polite"></div>
      <svg class="pin-leaders" id="pin-leaders" aria-hidden="true"></svg>`);
// troca de distrito ao arrastar + abrir o distrito ao aproximar pela roda
rep(`      cam.zoom += (targetCam.zoom - cam.zoom) * k;
    }`, `      cam.zoom += (targetCam.zoom - cam.zoom) * k;
    }
    maybeSwitchDistrict(now);`);
rep(`    if (activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();`, `    if (!touchControls.matches && !sheetMode() && activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();
    if (!touchControls.matches && !sheetMode() && !activeDistrict && nextZ > cityFitZoom() * 2.2) {
      const h = hitTestDistrict(wxBefore, wyBefore);
      if (h) { activeDistrict = h; selectedSchool = null; spiderKey = null; updateUI(); }
    }`);
// agrupamento: texto pelo dicionário
rep('`${g.members.length} ${t("schoolPlural")} · clique para abrir`', '`${g.members.length} ${t("schoolPlural")} · ${t("mapClusterOpen")}`');
// camada de traduções que faltavam (logo antes do idioma atual ser lido) e aplicada ao trocar o idioma
rep(`let currentLang = "pt";`, fs.readFileSync(path.join(path.dirname(engineFile), 'i18n-extra.js'), 'utf8') + fs.readFileSync(path.join(path.dirname(engineFile), 'i18n-synopses.js'), 'utf8') + `
let currentLang = "pt";`);
rep(`  document.title = t("pageTitle");`, `  document.title = t("pageTitle");
  xlApply(lang);
  if (window.__festcineScaleLang) window.__festcineScaleLang();`);
// O marcador abre a ficha no mapa móvel; a lista pode levar até a escola.
rep(`        selectSchool(school, !isSpider);`, `        chooseSchool(school, !isSpider && !sheetMode());
        revealFilms();`);
rep(`      btn.addEventListener("click", () => selectSchool(school, true));`,
    `      btn.addEventListener("click", ev => {
        chooseSchool(school);
        if (ev.detail === 0 && sheetMode()) discovery.querySelector(".discovery-films").focus({preventScroll: true});
      });`);
rep(`      backList.addEventListener("click", () => {
        selectedSchool = null;`, `      backList.addEventListener("click", () => {
        selectedSchool = null;`);
// no celular o município ocupa mais o quadro, e os rótulos dos distritos ficam menores
rep(`    return Math.min((viewW * 0.86) / spanX, (viewH * 0.84) / spanY);`, `    const k = viewW < 560 ? 0.97 : 0.86;
    return Math.min((viewW * k) / spanX, (viewH * 0.84) / spanY);`);
rep(`        ctx.font = "800 11.5px Archivo, system-ui, sans-serif";`, `        const lsz = viewW < 560 ? 0.78 : 1;
        ctx.font = \`800 \${(11.5 * lsz).toFixed(1)}px Archivo, system-ui, sans-serif\`;`);
rep(`        ctx.font = "800 11px Archivo, system-ui, sans-serif";
        const tw = ctx.measureText(pillText).width + 14;
        const ph = 20;`, `        ctx.font = \`800 \${(11 * lsz).toFixed(1)}px Archivo, system-ui, sans-serif\`;
        const tw = ctx.measureText(pillText).width + 14 * lsz;
        const ph = 20 * lsz;`);
rep(`        ctx.strokeText(label, sx, sy - 11);
        ctx.fillStyle = isHov ? "#ffd97d" : "#fffdf8";
        ctx.fillText(label, sx, sy - 11);`, `        ctx.strokeText(label, sx, sy - 11 * lsz);
        ctx.fillStyle = isHov ? "#ffd97d" : "#fffdf8";
        ctx.fillText(label, sx, sy - 11 * lsz);`);
rep(`      if (compiledRail.length) {
        const tr = compiledRail[0];`, `      if (false) {
        const tr = compiledRail[0];`);
rep(`        showTooltip((won ? "🏆 " : "") + school.name, sx, sy);`, `        hideTooltip();`);
// toque: no modo normal um dedo rola a página (o mapa só responde a dois dedos e a toques curtos)
rep(`  stage.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest("button")) return;`, `  stage.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest("button, .map-district-nav, .map-discovery")) return;
    if (ev.pointerType === "touch") return;
    cancelDistrictPan();`);
rep(`  stage.addEventListener("pointermove", (ev) => {
    const rect`, `  stage.addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch") return;
    const rect`);
rep(`    if (!isDragging) return;
    isDragging = false;`, `    if (ev?.pointerType === "touch" || !isDragging) return;
    isDragging = false;`);
rep(`      const rect = stage.getBoundingClientRect();
      const [wx, wy] = screenToWorld(ev.clientX - rect.left, ev.clientY - rect.top);`,
    `      const rect = stage.getBoundingClientRect();
      if (sheetMode()) {
        handleMapTap(ev.clientX - rect.left, ev.clientY - rect.top);
        dragStart = null;
        return;
      }
      const [wx, wy] = screenToWorld(ev.clientX - rect.left, ev.clientY - rect.top);`);
rep(`  stage.addEventListener("wheel", (ev) => {
    ev.preventDefault();`, `  stage.addEventListener("wheel", (ev) => {
    if (touchControls.matches && !immersive()) return;
    cancelDistrictPan();
    ev.preventDefault();`);
rep(`      draggedDist = Math.hypot(dx, dy);`, `      draggedDist = Math.max(draggedDist, Math.hypot(dx, dy));
      if (draggedDist > 8) noteDistrictPan();`);
rep(`  stage.addEventListener("pointercancel", () => { isDragging = false;`,
    `  stage.addEventListener("pointercancel", () => { cancelDistrictPan(); isDragging = false;`);
// 3. câmera com projeção
rep(`  const cityCx = (cityBbox[0] + cityBbox[2]) / 2;
  const cityCy = (cityBbox[1] + cityBbox[3]) / 2;`,
`  const [cityCx, cityCy] = unproj((cityPBox[0] + cityPBox[2]) / 2, (cityPBox[1] + cityPBox[3]) / 2 + 2);`);
rep(`    const spanX = cityBbox[2] - cityBbox[0];
    const spanY = cityBbox[3] - cityBbox[1];`,
`    const spanX = cityPBox[2] - cityPBox[0];
    const spanY = cityPBox[3] - cityPBox[1] + 6;`);
rep(`    return [(wx - cam.cx) * cam.zoom + viewW / 2, (wy - cam.cy) * cam.zoom + viewH / 2];`,
`    const dx = wx - cam.cx, dy = wy - cam.cy;
    return [(ISO.a * dx + ISO.c * dy) * cam.zoom + viewW / 2, (ISO.b * dx + ISO.d * dy) * cam.zoom + viewH / 2];`);
rep(`    return [(sx - viewW / 2) / cam.zoom + cam.cx, (sy - viewH / 2) / cam.zoom + cam.cy];`,
`    const [dx, dy] = unproj((sx - viewW / 2) / cam.zoom, (sy - viewH / 2) / cam.zoom);
    return [dx + cam.cx, dy + cam.cy];`);
rep(`      cam.cx = dragStart.cx - dx / cam.zoom;
      cam.cy = dragStart.cy - dy / cam.zoom;`,
`      const [ux, uy] = unproj(dx / cam.zoom, dy / cam.zoom);
      cam.cx = dragStart.cx - ux;
      cam.cy = dragStart.cy - uy;`);
rep(`    targetCam.cx = wxBefore - (sx - viewW / 2) / nextZ;
    targetCam.cy = wyBefore - (sy - viewH / 2) / nextZ;`,
`    const [ux, uy] = unproj((sx - viewW / 2) / nextZ, (sy - viewH / 2) / nextZ);
    targetCam.cx = wxBefore - ux;
    targetCam.cy = wyBefore - uy;`);

// 4. quadro: blocos prontos + transformação isométrica para o resto
between('    // Check whether to refresh our native-DPR crisp high-zoom cache', '    // 3. Hover / active district emphasis',
`    const moving = isDragging || Math.abs(targetCam.zoom - cam.zoom) / cam.zoom > 0.003 ||
                   Math.hypot(targetCam.cx - cam.cx, targetCam.cy - cam.cy) * cam.zoom > 0.5;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createRadialGradient(viewW * 0.45, viewH * 0.35, 0, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.8);
    bg.addColorStop(0, "#2a2f45"); bg.addColorStop(1, "#141726");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);
    drawTiles(now, moving);

    ctx.save();
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.transform(ISO.a, ISO.b, ISO.c, ISO.d, 0, 0);
    ctx.translate(-cam.cx, -cam.cy);

`);

// 5. vida
rep(`  const vehicles = compiledRoads.length ? Array.from({length: 14}, (_, i) => ({
    trackIdx: i % compiledRoads.length,
    offset: (i * 0.37) % 1,
    speed: (0.018 + (i % 4) * 0.004) * (i % 2 === 0 ? 1 : -1),
    color: carColors[i % carColors.length]
  })) : [];`,
`  const vehicles = compiledRoads.length ? Array.from({length: 90}, (_, i) => {
    const trackIdx = i % compiledRoads.length;
    return {trackIdx, offset: (i * 0.618034) % 1, speed: (0.16 + (i % 5) * 0.03) / compiledRoads[trackIdx].total * (i % 2 === 0 ? 1 : -1), color: carColors[i % carColors.length]};
  }) : [];`);
rep(`      if (vehicles.length) {
        const carLen = Math.max(0.45, Math.min(1.65, 4.2 / cam.zoom));`,
`      if (vehicles.length && cam.zoom > 3) {
        const carLen = Math.max(0.07, 3.6 / cam.zoom);`);
rep(`        const baseT = (tSec * 0.024) % 1;
        const sz = Math.max(0.85, Math.min(2.8, 6.2 / cam.zoom));`,
`        const baseT = (tSec * 0.22 / tr.total) % 1;
        const sz = Math.max(0.14, Math.min(2.4, 4.6 / cam.zoom));`);
rep(`        [2, 1, 0].forEach(carIdx => {
          const pos = sampleTrack(tr, baseT - carIdx * 0.011);`,
`        [7, 6, 5, 4, 3, 2, 1, 0].forEach(carIdx => {
          const pos = sampleTrack(tr, baseT - carIdx * (sz * 2.15) / tr.total);`);
rep(`          ctx.fillStyle = carIdx === 0 ? "#c92a2a" : "#e9b44c";`,
`          ctx.fillStyle = carIdx === 0 ? "#1d1d22" : (carIdx % 2 ? "#a63c2c" : "#7d5a3c");`);
rep(`            const p = sampleTrack(rv, tSec * 0.022 + k / 6 + r * 0.17);`,
`            const p = sampleTrack(rv, tSec * 0.35 / rv.total + k / 6 + r * 0.17);`);

// luz dourada por cima de tudo (antes dos rótulos)
rep(`    ctx.restore(); // end world transform`, `    ctx.restore(); // end world transform
    drawAmbient(ctx, animateMotion ? tSec : 0, animateMotion ? dt : 0);
    {
      const glow = ctx.createLinearGradient(0, 0, viewW * 0.9, viewH);
      glow.addColorStop(0, "rgba(255, 206, 120, 0.18)");
      glow.addColorStop(0.5, "rgba(255, 206, 120, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, viewW, viewH);
    }`);

// escurece os outros distritos com um só preenchimento (tudo menos o distrito ativo)
rep(`      districts.forEach(d => {
        if (d.id === activeDistrict.id) return;
        ctx.fillStyle = "rgba(18, 24, 34, 0.56)";
        ctx.fill(districtPaths.get(d.id));
      });`,
`      {
        const dim = new Path2D();
        const [ax0, ay0] = screenToWorld(-50, -50), [ax1, ay1] = screenToWorld(viewW + 50, -50), [ax2, ay2] = screenToWorld(viewW + 50, viewH + 50), [ax3, ay3] = screenToWorld(-50, viewH + 50);
        dim.moveTo(ax0, ay0); dim.lineTo(ax1, ay1); dim.lineTo(ax2, ay2); dim.lineTo(ax3, ay3); dim.closePath();
        dim.addPath(districtPaths.get(activeDistrict.id));
        ctx.fillStyle = "rgba(18, 24, 34, 0.5)";
        ctx.fill(dim, "evenodd");
      }`);
// 5b. sem distrito ativo: limpa também os fios de afastamento (sobravam dois pontinhos ao voltar ao município)
rep(`      if (pinsLayer.childElementCount) pinsLayer.replaceChildren();
      activeSpiderVisual = null;
      return;`,
`      if (pinsLayer.childElementCount) pinsLayer.replaceChildren();
      { const lv = section.querySelector("#pin-leaders"); if (lv && lv.childElementCount) lv.innerHTML = ""; }
      activeSpiderVisual = null;
      return;`);
// 5c. na "aranha", CIEPs ficam em cima (ex.: CIEP 287 acima, APAE abaixo)
rep(`        g.members.forEach((school, idx) => {
          const angle = -Math.PI / 2`,
`        [...g.members].sort((a, b) => isCiep(b) - isCiep(a)).forEach((school, idx) => {
          const angle = -Math.PI / 2`);
// 5d. grupo de escolas no mesmo ponto (ex.: Arcoverde + Medianeira): abre o leque ali mesmo, sem mover a câmera
rep(`          if (spread < 2.2 || cam.zoom >= 15) {
            spiderKey = key;
            targetCam = {cx: avgX, cy: avgY, zoom: Math.max(cam.zoom, 15.5)};
          } else {`,
`          if (g.members.length <= 5 || spread < 0.6) {
            spiderKey = key; lastPinRenderKey = ""; syncOverlayPins(true); return;
          } else if (spread < 2.2 || cam.zoom >= 15) {
            spiderKey = key;
            targetCam = {cx: avgX, cy: avgY, zoom: Math.max(cam.zoom, 15.5)};
          } else {`);
// 5e. cada bolinha de grupo leva a chave do seu grupo (dois "2" diferentes não se confundem ao reaproveitar)
rep(`        btn.innerHTML = \`<span class="tb-cluster-body">\${g.members.length}</span>\`;`,
`        btn.dataset.k = key;
        btn.innerHTML = \`<span class="tb-cluster-body">\${g.members.length}</span>\`;`);
rep(`        closeBtn.innerHTML = \`<span class="tb-cluster-body">✕</span>\`;`,
`        closeBtn.dataset.k = "x|" + key;
        closeBtn.innerHTML = \`<span class="tb-cluster-body">✕</span>\`;`);
// 5f. desempenho: o mapa para de desenhar quando sai da tela ou a aba fica oculta (e volta sozinho)
rep(`  let lastTime = performance.now();`,
`  let lastTime = performance.now(), mapOnScreen = true, mapLoopOn = true;
  const resumeMap = () => { if (mapLoopOn || !mapOnScreen || document.hidden) return; mapLoopOn = true; lastTime = performance.now(); requestAnimationFrame(drawFrame); };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { mapOnScreen = es[es.length - 1].isIntersecting; resumeMap(); }, {rootMargin: "120px"}).observe(stage);
  document.addEventListener("visibilitychange", resumeMap);`);
rep(`    syncOverlayPins(false);
    requestAnimationFrame(drawFrame);
  }`,
`    syncOverlayPins(false);
    if (mapOnScreen && !document.hidden) requestAnimationFrame(drawFrame); else mapLoopOn = false;
  }`);
// 5g. o mapa só é montado quando o navegador folga (ou quando o visitante chega perto dele): a página abre mais leve
rep(`setupSchoolsMap();
applyLanguage(currentLang);`,
`{
  let mapStarted = false;
  const startMap = () => { if (mapStarted) return; mapStarted = true; setupSchoolsMap(); if (typeof window.__refreshFestCineMap === "function") window.__refreshFestCineMap(); };
  if (/mapa|escola/i.test(location.hash)) startMap();
  else {
    const near = document.querySelector("#mapa-das-escolas")?.previousElementSibling || document.querySelector("#mapa-das-escolas")?.parentElement;
    if (near && "IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); startMap(); } }, {rootMargin: "1400px 0px"}); io.observe(near); }
    ("requestIdleCallback" in window ? cb => requestIdleCallback(cb, {timeout: 3000}) : cb => setTimeout(cb, 1500))(() => setTimeout(startMap, 600));
  }
}
applyLanguage(currentLang);`);
// 5h. cabeçalho: conexão antecipada com as fontes, cor do tema, ícone e cartão de compartilhamento
rep(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?`,
`<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<meta name="theme-color" content="#a52121">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='88'%3E%F0%9F%8E%AC%3C/text%3E%3C/svg%3E">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="FestCine Estudantil · Barra do Piraí, a Cidade do Audiovisual">
<meta property="og:description" content="Programação, locais, filmes e o mapa das escolas do FestCine Estudantil de Barra do Piraí.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?`);
rep(`    targetCam.zoom = nextZ;
    if (activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();`,
    `    targetCam.zoom = nextZ;
    if (!touchControls.matches && !sheetMode() && activeDistrict && nextZ < cityFitZoom() * 1.6) releaseDistrict();`);
// Enquadramento e marcadores dos distritos na barra móvel.
rep(`    const list = schoolsIn(activeDistrict, true);
    if (list.length === 1) {`,
    `    if (sheetMode()) { fitSheetDistrict(activeDistrict); return; }
    const list = schoolsIn(activeDistrict, true);
    if (list.length === 1) {`);
rep(`  function focusDistrict(area) {
    activeDistrict = area || null;
    selectedSchool = null;
    spiderKey = null;
    hideTooltip();
    updateUI();
    fitCurrentView();
  }

`,
    `  function focusDistrict(area) {
    cancelDistrictPan();
    activeDistrict = area || null;
    selectedSchool = null;
    highlightedSchool = null;
    spiderKey = null;
    hideTooltip();
    updateUI();
    fitCurrentView();
  }

`);
rep(`  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    viewW = Math.max(300, rect.width);
    viewH = Math.max(380, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    if (!activeDistrict) {
      const z = cityFitZoom();
      cam.zoom = targetCam.zoom = z;
      cam.cx = targetCam.cx = cityCx;
      cam.cy = targetCam.cy = cityCy;
    }
    lastPinRenderKey = "";
  }

`,
    `  let canvasSized = false;
  function resizeCanvas() {
    const atCityFit = !activeDistrict && (!canvasSized || targetCam.zoom <= cityFitZoom() * 1.02);
    const rect = stage.getBoundingClientRect();
    viewW = rect.width;
    viewH = rect.height;
    if (!viewW || !viewH) return;
    canvasSized = true;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    if (atCityFit) {
      const z = cityFitZoom();
      cam.zoom = targetCam.zoom = z;
      cam.cx = targetCam.cx = cityCx;
      cam.cy = targetCam.cy = cityCy;
    }
    lastPinRenderKey = "";
  }

`);
rep(`  function selectSchool(school, shouldFly = true) {
    selectedSchool = school;`, `  function selectSchool(school, shouldFly = true) {
    cancelDistrictPan();
    selectedSchool = school;`);
rep(`  document.querySelector("#map-btn-in").addEventListener("click", () => {
    targetCam.zoom`, `  document.querySelector("#map-btn-in").addEventListener("click", () => {
    cancelDistrictPan();
    targetCam.zoom`);
rep(`  document.querySelector("#map-btn-out").addEventListener("click", () => {
    const minZ`, `  document.querySelector("#map-btn-out").addEventListener("click", () => {
    cancelDistrictPan();
    const minZ`);
rep(`  function fitCurrentView() {
    spiderKey = null;`, `  function fitCurrentView() {
    cancelDistrictPan();
    spiderKey = null;`);
// A consulta usa os filtros; a exploração mantém as escolas e todos os curtas disponíveis.
rep(`  function entries(school) {
    const year`, `  function entries(school, all = false) {
    if (all) return school.films;
    const year`);
rep(`  function schoolsIn(area, ignoreSearch = false) {`,
    `  function schoolsIn(area, ignoreSearch = false, all = false) {`);
rep(`      if (!entries(school).length) return false;`, `      if (!entries(school, all).length) return false;`);
rep(`  function renderPanel() {
    const q = searchInput.value.trim();

    if (selectedSchool && entries(selectedSchool).length) {
      const school = selectedSchool;
      const sFilms = entries(school);`,
    `  function renderPanel() {
    const mobile = sheetMode();
    if (mobile && sheetState === "map") return;
    const directory = mobile && sheetState === "directory";
    const q = searchInput.value.trim();

    if (!directory && selectedSchool && entries(selectedSchool, mobile).length) {
      const school = selectedSchool;
      const sFilms = entries(school, mobile);`);
rep(`    if (!activeDistrict && !q) {`, `    if (!directory && !activeDistrict && !q) {`);
rep(`    const frag = document.createDocumentFragment();
    if (activeDistrict) {`, `    const frag = document.createDocumentFragment();
    if (!directory && activeDistrict) {`);
rep(`    const available = schoolsIn(activeDistrict);`, `    const available = schoolsIn(directory ? null : activeDistrict);
    if (directory) available.sort((a, b) => a.name.localeCompare(b.name, currentLang));`);
rep(`      element("h4", activeDistrict ? plural(available.length, "schoolSingular", "schoolPlural") : t("mapSearchHeading")),`,
    `      element("h4", directory || activeDistrict ? plural(available.length, "schoolSingular", "schoolPlural") : t("mapSearchHeading")),`);
rep(`school.area + (activeDistrict ? "" :`, `school.area + (!directory && activeDistrict ? "" :`);
rep(`  searchInput.addEventListener("input", () => {
    selectedSchool = null;`, `  searchInput.addEventListener("input", () => {
    if (!sheetMode()) selectedSchool = null;`);
rep(`  function syncOverlayPins(force = false) {
    if (!activeDistrict) {`, `  function syncOverlayPins(force = false) {
    const roaming = showMobileSchools();
    if (!activeDistrict && !roaming) {
      lastPinRenderKey = "";`);
rep('const keyNow = `\${activeDistrict.id}|', 'const keyNow = `\${roaming ? "roaming" : activeDistrict.id}|');
rep(`    (landmarks || []).filter(lm => lm.district === activeDistrict.id)`,
    `    (landmarks || []).filter(lm => roaming || lm.district === activeDistrict.id)`);
rep(`    const visibleSchools = schoolsIn(activeDistrict, true);`,
    `    const visibleSchools = schoolsIn(roaming ? null : activeDistrict, true, roaming);`);
rep(`    function addSchoolPin(school, sx, sy, isSpider = false) {
      const sFilms = entries(school);`,
    `    function addSchoolPin(school, sx, sy, isSpider = false) {
      const sFilms = entries(school, roaming);`);
rep(`      const hasAward = g.members.some(s => entries(s).some(f => f.awards?.length));`,
    `      const hasAward = g.members.some(s => entries(s, roaming).some(f => f.awards?.length));`);
rep(`    } else if (activeDistrict) {
      {
        const dim`,
    `    } else if (activeDistrict) {
      if (!sheetMode()) {
        const dim`);
rep(`    if (!activeDistrict) {
      districts.forEach(d => {`,
    `    if (!activeDistrict && !showMobileSchools()) {
      districts.forEach(d => {`);
rep(`        const dSchools = schoolsIn(d, true);`, `        const dSchools = schoolsIn(d, true, sheetMode());`);
rep(`      const vis = schoolsIn(activeDistrict, true);`,
    `      const vis = sheetMode() ? schoolsIn(null, true, true) : schoolsIn(activeDistrict, true);`);
// 6. pins: se nada mudou além da câmera, só move os que já existem
rep(`    if (spiderKey && !spiderFound) spiderKey = null;
    pinsLayer.replaceChildren(frag);`,
`    if (spiderKey && !spiderFound) spiderKey = null;
    declutterPins(frag);
    const fresh = [...frag.children], old = [...pinsLayer.children];
    const id = e => e.className.split(" ").filter(c => c && c !== "is-highlighted" && c !== "is-selected" && c !== "tag-off").join(" ") + "|" + (e.dataset.k || e.getAttribute("aria-label") || e.textContent);
    if (old.length === fresh.length && old.every((e, i) => id(e) === id(fresh[i]))) {
      old.forEach((e, i) => { e.style.left = fresh[i].style.left; e.style.top = fresh[i].style.top; for (const c of ["tag-off", "is-highlighted", "is-selected"]) e.classList.toggle(c, fresh[i].classList.contains(c)); });
    } else {
      // reaproveita os ícones que continuam na tela (sem repetir a animação de entrada = sem piscar)
      const pool = new Map();
      old.forEach(e => { const k = id(e); if (!pool.has(k)) pool.set(k, []); pool.get(k).push(e); });
      const out = fresh.map(f => { const l = pool.get(id(f)), o = l && l.shift(); if (!o) return f;
        o.style.left = f.style.left; o.style.top = f.style.top; o.style.animation = "none";
        for (const c of ["tag-off", "is-highlighted", "is-selected"]) o.classList.toggle(c, f.classList.contains(c)); return o; });
      pinsLayer.replaceChildren(...out);
    }`);
must(!/bakedCanvas|hiResValid|isBaked|bakeHiResViewport|loadedTerrainImg/.test(html), 'restos do motor antigo');
// ▶ assistir direto da lista de filmes do mapa local
{ const a = `        item.append(movie);
        list.append(item);`; must(html.includes(a), "lista de filmes do mapa"); html = html.split(a).join(`        item.append(movie);
        if (film.id) { const play = link("▶", "#acervo", "map-film-play film-preview"); play.setAttribute("data-archive-route", filmProfileHref(film)); play.setAttribute("aria-label", t("scaleWatch") + ": " + film.title); play.title = t("scaleWatch"); item.append(play); }
        list.append(item);`); }
fs.writeFileSync(siteOut, html);
console.log('ok', (html.length / 1e6).toFixed(2), 'MB');
