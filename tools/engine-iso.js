  // === MAQUETE ISOMÉTRICA DE BARRA DO PIRAÍ ===
  // Unidades do mapa ≈ 71 m. O chão é inclinado (projeção ISO); o que fica em pé (árvores, casas,
  // a borda da mesa) sobe na direção de "cima" da tela.
  // O mapa é desenhado em blocos de 256 px (tiles) por nível de zoom, numa thread separada
  // (Web Worker com OffscreenCanvas): a tela só recompõe blocos prontos e nunca espera o desenho.
  // Sem suporte a isso, o mesmo desenhista roda aqui, poucos blocos por quadro.
  // Dados: ruas, rios e ferrovia do OpenStreetMap; prédios do OpenStreetMap + Microsoft Building
  // Footprints; chão e mata do ESA WorldCover 2021; relevo de modelo de elevação público.
  const ISO_ROT = 0, ISO_TILT = 0.6;          // ISO_ROT = 0: norte para cima
  const ISO = {a: Math.cos(ISO_ROT), b: ISO_TILT * Math.sin(ISO_ROT), c: -Math.sin(ISO_ROT), d: ISO_TILT * Math.cos(ISO_ROT)};
  const isoDet = ISO.a * ISO.d - ISO.b * ISO.c;
  const proj = (x, y) => [ISO.a * x + ISO.c * y, ISO.b * x + ISO.d * y];
  const unproj = (px, py) => [(ISO.d * px - ISO.c * py) / isoDet, (-ISO.b * px + ISO.a * py) / isoDet];
  const UPW = unproj(0, -1);                     // 1 unidade "para cima" na tela, em coordenadas do chão
  const TILE = 256, LMIN = 0, LMAX = 6, SLAB = 7, LRURAL = 4;

  // ---------- o desenhista de blocos: autossuficiente, roda no worker ou aqui ----------
  function makeTileRenderer(D) {
    const {ISO, UPW, TILE, SLAB, osm, districtPaths: dps, ground, LC, treeMask, TMW, TMH, bg, BGBOX, neighbors} = D;
    const nbPaths = (neighbors || []).map(n => { const P2 = new Path2D(); n.rings.forEach(r => { r.forEach((q, i) => i ? P2.lineTo(q[0], q[1]) : P2.moveTo(q[0], q[1])); P2.closePath(); }); return P2; });
    const proj = (x, y) => [ISO.a * x + ISO.c * y, ISO.b * x + ISO.d * y];
    const det = ISO.a * ISO.d - ISO.b * ISO.c;
    const unproj = (px, py) => [(ISO.d * px - ISO.c * py) / det, (-ISO.b * px + ISO.a * py) / det];
    const newCanvas = (w, h) => typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), {width: w, height: h});
    const decode = (arr, q, start = 0) => { const out = new Float32Array(arr.length - start); let x = 0, y = 0; for (let i = start; i < arr.length; i += 2) { x += arr[i]; y += arr[i + 1]; out[i - start] = x / q; out[i - start + 1] = y / q; } return out; };
    const bboxOf = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; } return [a, b, c, d]; };
    function makeIndex(items) {
      const G = 4, m = new Map();
      items.forEach(it => { it.bb = it.bb || bboxOf(it.p); for (let gx = Math.floor(it.bb[0] / G); gx <= Math.floor(it.bb[2] / G); gx++) for (let gy = Math.floor(it.bb[1] / G); gy <= Math.floor(it.bb[3] / G); gy++) { const k = gx * 8192 + gy; (m.get(k) || m.set(k, []).get(k)).push(it); } });
      let stamp = 0;
      return b => { const out = [], st = ++stamp; for (let gx = Math.floor(b[0] / G); gx <= Math.floor(b[2] / G); gx++) for (let gy = Math.floor(b[1] / G); gy <= Math.floor(b[3] / G); gy++) for (const it of m.get(gx * 8192 + gy) || []) { if (it._s === st) continue; it._s = st; if (it.bb[2] < b[0] || it.bb[0] > b[2] || it.bb[3] < b[1] || it.bb[1] > b[3]) continue; out.push(it); } return out; };
    }
    const Q = osm.q, lineItems = list => list.map(a => ({p: decode(a, Q)}));
    const IDX = {
      major: makeIndex(lineItems(osm.roads.major)), mid: makeIndex(lineItems(osm.roads.mid)), minor: makeIndex(lineItems(osm.roads.minor)), track: makeIndex(lineItems(osm.roads.track)),
      rail: makeIndex(lineItems(osm.rail)), streams: makeIndex(lineItems(osm.streams)), water: makeIndex(lineItems(osm.water)),
      rivers: makeIndex(osm.rivers.map(r => ({p: decode(r, Q, 1), w: r[0] / 100})))
    };
    // telhados: barro em vários tons, laje clara, telha cinza, um ou outro colorido; paredes em tons coloniais
    const ROOFS = ["#d4643c", "#c9553a", "#e07a46", "#b84f36", "#e58a52", "#a9472f", "#d9773f", "#c2bcb0", "#e9e1d0", "#9a6a4e", "#d9a441", "#7c8c99", "#5f7f6b", "#8a5a44", "#efd9b0", "#b5433a", "#6e7d8c", "#c98b5a"];
    const WALLS = ["#f3e2c4", "#f6d7c3", "#e8eef0", "#f1e3a0", "#d9e8d0", "#f5f0e6", "#ead3e3", "#cfe2ee", "#f4d9a6"];
    const buildings = osm.buildings.map((b, i) => { const p = decode(b, osm.qb, 1), h = ((i * 2654435761) >>> 0) / 4294967296, lv = b[0] || (h < 0.65 ? 1 : h < 0.92 ? 2 : 3); return {p, lv: Math.min(lv, 10), roof: ROOFS[Math.floor(h * 997) % ROOFS.length], wall: WALLS[Math.floor(h * 7919) % WALLS.length]}; });
    IDX.buildings = makeIndex(buildings);
    const urbanCells = new Set();
    buildings.forEach(b => { for (let gx = Math.floor(b.bb[0]); gx <= Math.floor(b.bb[2]); gx++) for (let gy = Math.floor(b.bb[1]); gy <= Math.floor(b.bb[3]); gy++) urbanCells.add(gx * 4096 + gy); });
    const city = new Path2D(); const dPaths = dps.map(s => new Path2D(s)); dPaths.forEach(p => city.addPath(p));
    const treeAt = (x, y) => { if (!treeMask) return 0; const i = Math.floor((x - LC[0]) / (LC[2] - LC[0]) * TMW), j = Math.floor((y - LC[1]) / (LC[3] - LC[1]) * TMH); return i < 0 || j < 0 || i >= TMW || j >= TMH ? 0 : treeMask[j * TMW + i]; };
    function convexHull(pts) {
      const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
      for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
      for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
      return lo.slice(0, -1).concat(up.slice(0, -1));
    }
    const TREE_DARK = ["#1d5229", "#23602d", "#2a6c31", "#194826"], TREE_LIGHT = "#5fa846";

    function renderTile(L, tx, ty) {
      const s = 2 ** L, span = TILE / s, px = 1 / s;
      const cv = newCanvas(TILE, TILE), c = cv.getContext("2d");
      const P0x = tx * span, P0y = ty * span;
      const corners = [[P0x, P0y], [P0x + span, P0y], [P0x, P0y + span + 6 * px + 0.6], [P0x + span, P0y + span + 6 * px + 0.6]].map(([a, b]) => unproj(a, b));
      const B = [Math.min(...corners.map(p => p[0])) - 0.3, Math.min(...corners.map(p => p[1])) - 0.3, Math.max(...corners.map(p => p[0])) + 0.3, Math.max(...corners.map(p => p[1])) + 0.3];
      const toP = () => c.setTransform(s, 0, 0, s, -P0x * s, -P0y * s);
      const toWorld = () => { toP(); c.transform(ISO.a, ISO.b, ISO.c, ISO.d, 0, 0); };
      const strokeItems = (list, w, color) => { if (!list.length) return; c.beginPath(); for (const it of list) { const p = it.p; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); } c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
      // 0. a região em volta (outros municípios), apagada, com as divisas
      toWorld();
      if (bg) {
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = L <= 1 ? "medium" : "low";
        const gw = bg.width, gh = bg.height, ux = gw / (BGBOX[2] - BGBOX[0]), uy = gh / (BGBOX[3] - BGBOX[1]);
        const sx0 = Math.max(0, Math.floor((B[0] - BGBOX[0]) * ux) - 1), sy0 = Math.max(0, Math.floor((B[1] - BGBOX[1]) * uy) - 1), sx1 = Math.min(gw, Math.ceil((B[2] - BGBOX[0]) * ux) + 1), sy1 = Math.min(gh, Math.ceil((B[3] - BGBOX[1]) * uy) + 1);
        if (sx1 > sx0 && sy1 > sy0) c.drawImage(bg, sx0, sy0, sx1 - sx0, sy1 - sy0, BGBOX[0] + sx0 / ux, BGBOX[1] + sy0 / uy, (sx1 - sx0) / ux, (sy1 - sy0) / uy);
        // fora do município: escurecido e mais frio, para não disputar com a maquete
        c.fillStyle = "rgba(16, 20, 34, 0.58)"; c.fillRect(B[0] - 1, B[1] - 1, B[2] - B[0] + 2, B[3] - B[1] + 2);
        c.save(); c.setLineDash([6 * px, 4 * px]); c.lineWidth = Math.max(0.15, 1.2 * px); c.strokeStyle = "rgba(255, 255, 255, 0.22)"; nbPaths.forEach(p2 => c.stroke(p2)); c.restore();
      }
      // 1. a mesa
      const down = Math.max(1, SLAB / s);
      c.save(); c.translate(-UPW[0] * down * 1.5, -UPW[1] * down * 1.5); c.fillStyle = "rgba(6, 8, 18, 0.35)"; c.fill(city); c.restore();
      c.save(); c.translate(-UPW[0] * down, -UPW[1] * down); c.fillStyle = "#7a4f33"; c.fill(city); c.restore();
      c.save(); c.translate(-UPW[0] * down * 0.45, -UPW[1] * down * 0.45); c.fillStyle = "#a8724a"; c.fill(city); c.restore();
      c.save(); c.clip(city);
      // 2. chão pintado (só o pedaço da imagem que este bloco usa)
      if (ground) {
        const gw = ground.width, gh = ground.height, ux = gw / (LC[2] - LC[0]), uy = gh / (LC[3] - LC[1]);
        const sx0 = Math.max(0, Math.floor((B[0] - LC[0]) * ux) - 1), sy0 = Math.max(0, Math.floor((B[1] - LC[1]) * uy) - 1), sx1 = Math.min(gw, Math.ceil((B[2] - LC[0]) * ux) + 1), sy1 = Math.min(gh, Math.ceil((B[3] - LC[1]) * uy) + 1);
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = L <= 1 ? "medium" : "low";
        if (sx1 > sx0 && sy1 > sy0) c.drawImage(ground, sx0, sy0, sx1 - sx0, sy1 - sy0, LC[0] + sx0 / ux, LC[1] + sy0 / uy, (sx1 - sx0) / ux, (sy1 - sy0) / uy);
      }
      // 3. água
      c.lineCap = "round"; c.lineJoin = "round";
      if (L >= 2) strokeItems(IDX.streams(B), Math.max(0.1, 1.1 * px), "#3fb8d2");
      for (const r of IDX.rivers(B)) { c.beginPath(); const p = r.p; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = Math.max(r.w * 0.62 + 0.12, 2.4 * px); c.strokeStyle = "#9fe6ef"; c.stroke(); c.lineWidth = Math.max(r.w * 0.62, 1.6 * px); c.strokeStyle = "#2fb0cf"; c.stroke(); }
      const waters = IDX.water(B);
      if (waters.length) { c.beginPath(); for (const it of waters) { const p = it.p; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); } c.fillStyle = "#2fb0cf"; c.fill("evenodd"); if (L >= 3) { c.lineWidth = 1.6 * px; c.strokeStyle = "#a6ebf2"; c.stroke(); } }
      // 4. ruas e ferrovia
      if (L >= 4) { c.save(); c.setLineDash([3 * px, 2.5 * px]); strokeItems(IDX.track(B), Math.max(0.03, 1 * px), "rgba(150, 105, 60, 0.7)"); c.restore(); }
      const minor = L >= 1 ? IDX.minor(B) : [], mid = IDX.mid(B), major = IDX.major(B);
      const wMinor = Math.max(0.085, 0.9 * px), wMid = Math.max(0.12, 1.2 * px), wMajor = Math.max(0.17, 1.6 * px);
      if (L >= 3) strokeItems(minor, wMinor + 1.4 * px, "rgba(150, 96, 52, 0.55)");
      strokeItems(mid, wMid + 1.6 * px, "#b8683a"); strokeItems(major, wMajor + 1.8 * px, "#a85a32");
      strokeItems(minor, wMinor, L >= 3 ? "#fff8e8" : "rgba(255, 246, 225, 0.75)"); strokeItems(mid, wMid, "#fff1c9"); strokeItems(major, wMajor, "#ffe7a6");
      const rails = IDX.rail(B);
      if (L >= 4) { c.save(); c.setLineDash([0.02, 0.045]); strokeItems(rails, 0.13, "#8a5a3c"); c.restore(); }
      strokeItems(rails, Math.max(0.045, 1.6 * px), "#4a2c22");
      // 5. divisas dos distritos
      c.save(); c.setLineDash([5 * px, 3.5 * px]); c.lineWidth = Math.max(0.12, 1.5 * px); c.strokeStyle = "rgba(255, 246, 220, 0.9)"; dPaths.forEach(p => c.stroke(p)); c.restore();
      // 6. em pé: árvores (só onde há mata de verdade), vacas e casas
      toP();
      if (L >= 3 && treeMask) {
        const step = Math.max(0.1, 4.6 / s), shadows = new Path2D(), crowns = TREE_DARK.map(() => new Path2D()), lights = new Path2D();
        for (let gy = Math.floor(B[1] / step); gy <= Math.ceil(B[3] / step); gy++) for (let gx = Math.floor(B[0] / step); gx <= Math.ceil(B[2] / step); gx++) {
          let h = Math.imul(gx, 73856093) ^ Math.imul(gy, 19349663); h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); h ^= h >>> 15;
          const r1 = (h >>> 0) / 4294967296, r2 = (Math.imul(h, 48271) >>> 0) / 4294967296, r3 = (Math.imul(h, 69621) >>> 0) / 4294967296;
          const wx = (gx + r1) * step, wy = (gy + r2) * step, v = treeAt(wx, wy);
          if (v < 90 || r3 * 255 > v * 0.97) continue;
          const [X, Y] = proj(wx, wy), r = step * (0.62 + r1 * 0.38) * (v > 200 ? 1 : 0.8), top = Y - r * 0.9;
          if (L >= 4) { shadows.moveTo(X + r * 1.3, Y - r * 0.1); shadows.arc(X + r * 0.3, Y - r * 0.1, r, 0, Math.PI * 2); }
          const k = Math.floor(r3 * 977) % TREE_DARK.length; crowns[k].moveTo(X + r, top); crowns[k].arc(X, top, r, 0, Math.PI * 2);
          if (L >= 4) { const hr = r * 0.45; lights.moveTo(X - r * 0.3 + hr, top - r * 0.32); lights.arc(X - r * 0.3, top - r * 0.32, hr, 0, Math.PI * 2); }
        }
        c.fillStyle = "rgba(20, 50, 40, 0.28)"; c.fill(shadows);
        crowns.forEach((p, k) => { c.fillStyle = TREE_DARK[k]; c.fill(p); });
        if (L >= 4) { c.fillStyle = TREE_LIGHT; c.globalAlpha = 0.55; c.fill(lights); c.globalAlpha = 1; }
      }
      if (L >= 5 && treeMask) {
        const st = 1.3, cw = Math.max(4.5, 0.11 * s), cows = [];
        for (let gy = Math.floor(B[1] / st); gy <= Math.ceil(B[3] / st); gy++) for (let gx = Math.floor(B[0] / st); gx <= Math.ceil(B[2] / st); gx++) {
          let h = Math.imul(gx, 2246822519) ^ Math.imul(gy, 3266489917); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12;
          const r = (h >>> 0) / 4294967296; if (r > 0.13) continue;
          const wx = (gx + 0.2 + r * 4) * st, wy = (gy + 0.3 + ((h >>> 8) & 255) / 400) * st;
          if (treeAt(wx, wy) !== 40 || urbanCells.has(Math.floor(wx) * 4096 + Math.floor(wy))) continue;
          for (let k = 0; k < 2 + (h & 3); k++) cows.push(proj(wx + ((h >>> (k * 3)) & 7) * 0.05, wy + ((h >>> (k * 3 + 9)) & 7) * 0.04).concat([(h >>> k) & 1]));
        }
        for (const [X, Y, spot] of cows) {
          const w = cw * px, hg = w * 0.5;
          c.fillStyle = "rgba(20,40,20,0.25)"; c.beginPath(); c.ellipse(X + w * 0.15, Y + hg * 0.15, w * 0.55, hg * 0.45, 0, 0, 7); c.fill();
          c.fillStyle = "#fbf8f0"; c.beginPath(); c.ellipse(X, Y - hg * 0.4, w * 0.5, hg * 0.5, 0, 0, 7); c.fill();
          c.fillStyle = "#2a2522"; c.beginPath(); c.arc(X + (spot ? -1 : 1) * w * 0.15, Y - hg * 0.5, w * 0.17, 0, 7); c.fill();
          c.beginPath(); c.arc(X + (spot ? 0.5 : -0.5) * w, Y - hg * 0.6, w * 0.16, 0, 7); c.fill();
        }
      }
      const blds = L >= 2 ? IDX.buildings(B) : [];
      if (L <= 2) {
        toWorld();
        c.beginPath(); for (const b of blds) { const p = b.p; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
        c.fillStyle = "#d86a45"; c.fill();
      } else {
        const unitUp = 0.085;
        const items = blds.map(b => { const P = []; for (let i = 0; i < b.p.length; i += 2) P.push(proj(b.p[i], b.p[i + 1])); let maxY = -1e9; for (const q of P) if (q[1] > maxY) maxY = q[1]; return {P, maxY, up: b.lv * unitUp, roof: b.roof, wall: b.wall}; }).sort((a, b) => a.maxY - b.maxY);
        c.lineJoin = "round";
        for (const it of items) {
          const {P, up} = it, hull = convexHull(P.concat(P.map(q => [q[0], q[1] - up])));
          c.beginPath(); hull.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
          c.fillStyle = it.wall; c.fill();
          if (L >= 4) { c.strokeStyle = "rgba(90, 50, 30, 0.35)"; c.lineWidth = 0.8 * px; c.stroke(); }
          c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1] - up) : c.moveTo(q[0], q[1] - up)); c.closePath();
          c.fillStyle = it.roof; c.fill();
        }
      }
      c.restore();
      return cv;
    }
    return {renderTile, urbanCells};
  }

  // ---------- o worker: recebe pedidos, desenha o mais urgente primeiro ----------
  function tileWorkerMain(factory) {
    let R = null, busy = false;
    const queue = new Map();
    self.onmessage = e => {
      const m = e.data;
      if (m.type === "init") { R = factory(m.D); postMessage({type: "ready"}); pump(); }
      else if (m.type === "want") { for (const r of m.list) { const q = queue.get(r.key); if (q) q.p = r.p; else queue.set(r.key, r); } pump(); }
      else if (m.type === "keep") {
        // o que saiu da vista e ainda não foi desenhado é descartado (a tela pede de novo se precisar)
        const keep = new Set(m.keys), dropped = [];
        for (const k of queue.keys()) if (!keep.has(k)) { queue.delete(k); dropped.push(k); }
        if (dropped.length) postMessage({type: "dropped", keys: dropped});
      }
    };
    function pump() { if (busy || !R || !queue.size) return; busy = true; setTimeout(step, 0); }
    function step() {
      busy = false;
      let best = null;
      for (const r of queue.values()) if (!best || r.p < best.p) best = r;
      if (!best) return;
      queue.delete(best.key);
      const cv = R.renderTile(best.L, best.tx, best.ty), bmp = cv.transferToImageBitmap();
      postMessage({type: "tile", key: best.key, bmp}, [bmp]);
      pump();
    }
  }

  // ---------- lado da tela ----------
  const osm = schoolMapData.osm;
  const LC = schoolMapData.ground.bbox;
  // contorno do município projetado (para enquadrar a vista)
  const cityPts = [];
  districts.forEach(d => d.path.split(/[ML]/).filter(Boolean).forEach(s => { const [x, y] = s.replace(/Z/gi, "").split(",").map(Number); if (isFinite(x)) cityPts.push(proj(x, y)); }));
  const cityPBox = [Math.min(...cityPts.map(p => p[0])), Math.min(...cityPts.map(p => p[1])), Math.max(...cityPts.map(p => p[0])), Math.max(...cityPts.map(p => p[1]))];
  const BGBOX = schoolMapData.region.bbox;
  const areaPBox = (() => { const c = [proj(BGBOX[0], BGBOX[1]), proj(BGBOX[2], BGBOX[1]), proj(BGBOX[0], BGBOX[3]), proj(BGBOX[2], BGBOX[3])]; return [Math.min(...c.map(q => q[0])), Math.min(...c.map(q => q[1])), Math.max(...c.map(q => q[0])), Math.max(...c.map(q => q[1]))]; })();
  // células com casas (para usar menos detalhe fora da malha urbana)
  const urbanCells = new Set();
  for (const b of osm.buildings) {
    let x = 0, y = 0, a = 1e9, c2 = -1e9, d = 1e9, e = -1e9;
    for (let i = 1; i < b.length; i += 2) { x += b[i]; y += b[i + 1]; const X = x / osm.qb, Y = y / osm.qb; if (X < a) a = X; if (X > c2) c2 = X; if (Y < d) d = Y; if (Y > e) e = Y; }
    for (let gx = Math.floor(a); gx <= Math.floor(c2); gx++) for (let gy = Math.floor(d); gy <= Math.floor(e); gy++) urbanCells.add(gx * 4096 + gy);
  }

  const tileCache = new Map(), TILE_BUDGET = 260;
  const inflight = new Set();
  const tileKey = (L, x, y) => L + "/" + x + "/" + y;
  const getTile = k => { const t = tileCache.get(k); if (t) { tileCache.delete(k); tileCache.set(k, t); } return t; };
  function putTile(k, bmp) {
    tileCache.set(k, bmp);
    while (tileCache.size > TILE_BUDGET) { const old = tileCache.keys().next().value; const t = tileCache.get(old); tileCache.delete(old); if (t && t.close && !String(old).startsWith("0/")) t.close(); }
  }
  let worker = null, localRenderer = null, rendererReady = false;
  const pendingLocal = new Map();

  // carrega chão e máscara, depois liga o desenhista (no worker, se possível)
  Promise.all([
    new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = schoolMapData.ground.src; }),
    new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = schoolMapData.ground.trees; }),
    new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = schoolMapData.region.src; })
  ]).then(async ([gImg, tImg, bgImg]) => {
    const cv = document.createElement("canvas"); cv.width = tImg.naturalWidth; cv.height = tImg.naturalHeight;
    const g = cv.getContext("2d", {willReadFrequently: true}); g.drawImage(tImg, 0, 0);
    const px = g.getImageData(0, 0, cv.width, cv.height).data, mask = new Uint8Array(cv.width * cv.height);
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4];
    const base = {ISO, UPW, TILE, SLAB, osm, districtPaths: districts.map(d => d.path), LC, treeMask: mask, TMW: cv.width, TMH: cv.height, BGBOX, neighbors: schoolMapData.region.cities};
    try {
      if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") throw new Error("sem worker");
      const bmp = await createImageBitmap(gImg), bgBmp = await createImageBitmap(bgImg);
      const src = `(${tileWorkerMain.toString()})(${makeTileRenderer.toString()});`;
      worker = new Worker(URL.createObjectURL(new Blob([src], {type: "text/javascript"})));
      worker.onmessage = e => {
        const m = e.data;
        if (m.type === "ready") rendererReady = true;
        else if (m.type === "tile") { inflight.delete(m.key); putTile(m.key, m.bmp); }
        else if (m.type === "dropped") m.keys.forEach(k => inflight.delete(k));
      };
      worker.onerror = () => { worker = null; startLocal(gImg, bgImg, base); };
      worker.postMessage({type: "init", D: {...base, ground: bmp, bg: bgBmp}}, [bmp, bgBmp]);
    } catch (err) { startLocal(gImg, bgImg, base); }
  });
  function startLocal(gImg, bgImg, base) {
    const sized = im => Object.assign(im, {width: im.naturalWidth, height: im.naturalHeight});
    localRenderer = makeTileRenderer({...base, ground: sized(gImg), bg: sized(bgImg)});
    rendererReady = true; inflight.clear();
  }

  const ruralCache = new Map();
  function isRural(lv, tx, ty) {
    const k = tileKey(lv, tx, ty); if (ruralCache.has(k)) return ruralCache.get(k);
    const span = TILE / 2 ** lv, cs = [[tx * span, ty * span], [(tx + 1) * span, ty * span], [tx * span, (ty + 1) * span + 1], [(tx + 1) * span, (ty + 1) * span + 1]].map(([a, b]) => unproj(a, b));
    const x0 = Math.floor(Math.min(...cs.map(p => p[0]))) - 1, x1 = Math.ceil(Math.max(...cs.map(p => p[0]))) + 1, y0 = Math.floor(Math.min(...cs.map(p => p[1]))) - 1, y1 = Math.ceil(Math.max(...cs.map(p => p[1]))) + 1;
    let rural = true;
    for (let x = x0; x <= x1 && rural; x++) for (let y = y0; y <= y1; y++) if (urbanCells.has(x * 4096 + y)) { rural = false; break; }
    ruralCache.set(k, rural); return rural;
  }
  let lastKeepAt = 0, lastLocalAt = 0;
  function drawTiles(now, moving) {
    const zDev = cam.zoom * dpr;
    const L = Math.max(LMIN, Math.min(LMAX, Math.ceil(Math.log2(zDev) - 0.2)));
    const [pcx, pcy] = proj(cam.cx, cam.cy);
    const hw = viewW / 2 / cam.zoom, hh = viewH / 2 / cam.zoom;
    const toScreen = (Px, Py) => [viewW / 2 + (Px - pcx) * cam.zoom, viewH / 2 + (Py - pcy) * cam.zoom];
    const want = new Map();
    const ask = (lv, tx, ty, p) => { const k = tileKey(lv, tx, ty); if (tileCache.has(k)) return; const w = want.get(k); if (!w || p < w.p) want.set(k, {key: k, L: lv, tx, ty, p}); };
    // a cidade inteira no nível 0 sempre existe: é o fundo de tudo
    {
      const span = TILE;
      for (let ty = Math.floor(areaPBox[1] / span); ty <= Math.floor(areaPBox[3] / span); ty++)
        for (let tx = Math.floor(areaPBox[0] / span); tx <= Math.floor(areaPBox[2] / span); tx++) ask(0, tx, ty, -1);
    }
    const drawLevel = (lv, under) => {
      const span = TILE / 2 ** lv;
      const x0 = Math.floor(Math.max(pcx - hw, areaPBox[0]) / span), x1 = Math.floor(Math.min(pcx + hw, areaPBox[2]) / span);
      const y0 = Math.floor(Math.max(pcy - hh, areaPBox[1]) / span), y1 = Math.floor(Math.min(pcy + hh, areaPBox[3]) / span);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        const [sx, sy] = toScreen(tx * span, ty * span), size = span * cam.zoom;
        const d = Math.hypot(tx * span + span / 2 - pcx, ty * span + span / 2 - pcy) / (hw + hh);
        if (!under && lv > LRURAL && isRural(lv, tx, ty)) {
          // sem casas: o bloco do nível LRURAL ampliado (o pedaço que corresponde a este)
          const f = 2 ** (lv - LRURAL), ax = Math.floor(tx / f), ay = Math.floor(ty / f), at = getTile(tileKey(LRURAL, ax, ay));
          if (at) { const sub = TILE / f; ctx.drawImage(at, (tx - ax * f) * sub, (ty - ay * f) * sub, sub, sub, sx, sy, size + 0.5, size + 0.5); }
          else ask(LRURAL, ax, ay, d);
          continue;
        }
        const t = getTile(tileKey(lv, tx, ty));
        if (t) ctx.drawImage(t, sx, sy, size + 0.5, size + 0.5);
        else if (!under) ask(lv, tx, ty, d);
      }
    };
    ctx.imageSmoothingEnabled = true;
    // do mais grosso para o mais fino; as camadas de baixo só dentro do município
    for (let lv = 0; lv < L; lv++) if (lv === 0 || L - lv <= 3 || lv === LRURAL) drawLevel(lv, true);
    drawLevel(L, false);
    // bordas da região de fundo esmaecem no fundo do palco (em telas altas a região não cobre tudo)
    {
      const [lx, ty] = toScreen(areaPBox[0], areaPBox[1]), [rx, byy] = toScreen(areaPBox[2], areaPBox[3]), F = 90, col = "20, 23, 38";
      const band = (x0, y0, x1, y1, gx0, gy0, gx1, gy1) => { const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1); g.addColorStop(0, `rgba(${col}, 1)`); g.addColorStop(1, `rgba(${col}, 0)`); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); };
      if (ty > -F) band(0, ty - 1, viewW, ty + F, 0, ty, 0, ty + F);
      if (byy < viewH + F) band(0, byy - F, viewW, byy + 1, 0, byy, 0, byy - F);
      if (lx > -F) band(lx - 1, 0, lx + F, viewH, lx, 0, lx + F, 0);
      if (rx < viewW + F) band(rx - F, 0, rx + 1, viewH, rx, 0, rx - F, 0);
    }
    // se o nível certo ainda falta, pede também o de cima (fica pronto antes e cobre melhor)
    if (L - 1 >= 1) { const keep = [...want.values()].filter(w => w.L === L); if (keep.length) for (const w of keep) ask(L - 1, Math.floor(w.tx / 2), Math.floor(w.ty / 2), w.p - 0.5); }
    if (!rendererReady) return want.size;
    if (worker) {
      const list = [];
      for (const w of want.values()) if (!inflight.has(w.key)) { inflight.add(w.key); list.push(w); }
      if (list.length) worker.postMessage({type: "want", list});
      if (now - lastKeepAt > 300) { lastKeepAt = now; worker.postMessage({type: "keep", keys: [...want.keys()]}); }
    } else if (localRenderer) {
      // sem worker: um bloco por vez, menos ainda em movimento
      if (moving && now - lastLocalAt < 140) return want.size;
      const list = [...want.values()].sort((a, b) => a.p - b.p), t0 = performance.now();
      for (const w of list) {
        if (performance.now() - t0 > 8) break;
        putTile(w.key, localRenderer.renderTile(w.L, w.tx, w.ty)); lastLocalAt = now;
        if (moving) break;
      }
    }
    return want.size;
  }

  // ---------- câmera: o município nunca some do quadro ----------
  // O centro da vista fica dentro do município; ao afastar, ele desliza sozinho para o meio.
  function constrainCam(c) {
    const fit = cityFitZoom();
    c.zoom = Math.max(fit * 0.97, Math.min(34, c.zoom));
    const [px, py] = proj(c.cx, c.cy);
    const hw = viewW / 2 / c.zoom, hh = viewH / 2 / c.zoom, k = 0.9;
    const lim = (v, a, b, h) => { const lo = a + h * k, hi = b - h * k; return lo > hi ? (a + b) / 2 : Math.max(lo, Math.min(hi, v)); };
    const [wx, wy] = unproj(lim(px, cityPBox[0], cityPBox[2], hw), lim(py, cityPBox[1], cityPBox[3] + 6, hh));
    c.cx = wx; c.cy = wy;
    return c;
  }

  // a bússola acompanha a rotação do mapa
  {
    const [nx, ny] = proj(0, -1);
    const svg = section.querySelector(".map-compass svg");
    if (svg) svg.style.transform = `rotate(${Math.atan2(nx, -ny)}rad)`;
  }
