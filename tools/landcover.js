// Cobertura do solo (ESA WorldCover 2021, 10 m) + relevo -> pintura do chão e máscara de árvores,
// nas unidades do mapa do site.
// Uso: node tools/landcover.js data_raw/worldcover.tif build/relief.png build
// Saídas: build/ground.png (RGB, chão pintado com luz), build/trees.png (cinza: 255 = árvore),
//         build/water.bin (1 byte por pixel: 1 = água), build/landcover.json (bbox, px por unidade)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const AX = 1441.9338, BX = 63685.9542, AY = -1559.8618, BY = -34748.2800;
const BBOX = [110, 20, 610, 440], PXU = 4;
const [, , tifFile, reliefFile, outDir] = process.argv;

// ---- TIFF (tiles 1024, deflate, 8 bits) ----
const T = fs.readFileSync(tifFile);
const u16 = o => T.readUInt16LE(o), u32 = o => T.readUInt32LE(o);
const ifd = u32(4), tags = {};
for (let i = 0; i < u16(ifd); i++) { const e = ifd + 2 + i * 12; tags[u16(e)] = {type: u16(e + 2), cnt: u32(e + 4), off: e + 8}; }
const val = t => t.cnt === 1 ? (t.type === 3 ? u16(t.off) : u32(t.off)) : u32(t.off);
const W0 = val(tags[256]), TW = val(tags[322]), TH = val(tags[323]);
const offs = u32(tags[324].off), cnts = u32(tags[325].off), tilesAcross = Math.ceil(W0 / TW);
const tileCache = new Map();
function tile(tx, ty) {
  const k = ty * tilesAcross + tx; if (tileCache.has(k)) return tileCache.get(k);
  const o = u32(offs + k * 4), n = u32(cnts + k * 4);
  const d = n ? zlib.inflateSync(T.subarray(o, o + n)) : Buffer.alloc(TW * TH);
  tileCache.set(k, d); return d;
}
// origem do arquivo S24W045: lon -45, lat -21 (canto de cima), 12000 px por grau
const cls = (lat, lon) => { const x = Math.floor((lon + 45) * 12000), y = Math.floor((-21 - lat) * 12000); return tile(Math.floor(x / TW), Math.floor(y / TH))[(y % TH) * TW + (x % TW)]; };

// ---- PNG ----
function readPNG(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, ct, idat = [];
  while (p < b.length) { const len = b.readUInt32BE(p), type = b.toString('ascii', p + 4, p + 8), data = b.subarray(p + 8, p + 8 + len); if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; } if (type === 'IDAT') idat.push(data); p += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 1, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), st = w * bpp;
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let x = 0; x < st; x++) { const s = raw[y * (st + 1) + 1 + x], a = x >= bpp ? out[y * st + x - bpp] : 0, up = y ? out[(y - 1) * st + x] : 0, c = (x >= bpp && y) ? out[(y - 1) * st + x - bpp] : 0; let v = s; if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4) { const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? up : c; } out[y * st + x] = v & 255; } }
  return {w, h, bpp, px: out};
}
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return c ^ -1; };
function writePNG(file, w, h, px, ch) {
  const raw = Buffer.alloc((w * ch + 1) * h); for (let y = 0; y < h; y++) px.copy(raw, y * (w * ch + 1) + 1, y * w * ch, (y + 1) * w * ch);
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td) >>> 0); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ch === 3 ? 2 : 0;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, {level: 9})), chunk('IEND', Buffer.alloc(0))]));
}

// ---- amostragem: classe majoritária em 3x3 sub-amostras por pixel do mapa ----
const W = (BBOX[2] - BBOX[0]) * PXU, H = (BBOX[3] - BBOX[1]) * PXU;
const C = new Uint8Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const votes = {};
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const x = BBOX[0] + (i + (a + .5) / 3) / PXU, y = BBOX[1] + (j + (b + .5) / 3) / PXU;
    const c = cls((y - BY) / AY, (x - BX) / AX); votes[c] = (votes[c] || 0) + 1;
  }
  let best = 0, bv = -1; for (const k in votes) if (votes[k] > bv) { bv = votes[k]; best = +k; }
  C[j * W + i] = best;
}

// ---- pintura do chão (realismo mágico: cores vivas, sol dourado, sombra azulada) ----
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const PAL = {10: hex('#285f2e'), 20: hex('#6fa845'), 30: hex('#96c250'), 40: hex('#d2cf63'), 50: hex('#e9c99a'), 60: hex('#dcb784'), 80: hex('#34b3cf'), 90: hex('#6cc497'), 95: hex('#4fae7e'), 100: hex('#c9d98a')};
const SUN = hex('#fff3a0'), SHADOW = hex('#0f5a52');
const R = readPNG(reliefFile), RP = R.w / (BBOX[2] - BBOX[0]);
const relief = (x, y) => { const fx = (x - BBOX[0]) * RP - .5, fy = (y - BBOX[1]) * RP - .5, x0 = Math.max(0, Math.min(R.w - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(R.h - 2, Math.floor(fy))), dx = fx - x0, dy = fy - y0, g = (a, b) => R.px[b * R.w + a]; return (g(x0, y0) * (1 - dx) * (1 - dy) + g(x0 + 1, y0) * dx * (1 - dy) + g(x0, y0 + 1) * (1 - dx) * dy + g(x0 + 1, y0 + 1) * dx * dy) / 255; };
const G = Buffer.alloc(W * H * 3), TR = Buffer.alloc(W * H), WA = Buffer.alloc(W * H);
// leve desfoque das classes para bordas orgânicas
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const ii = Math.min(W - 1, Math.max(0, i + dx)), jj = Math.min(H - 1, Math.max(0, j + dy));
    const p = PAL[C[jj * W + ii]] || PAL[30], wgt = dx || dy ? 1 : 4; r += p[0] * wgt; g += p[1] * wgt; b += p[2] * wgt; n += wgt;
  }
  r /= n; g /= n; b /= n;
  const c = C[j * W + i];
  const hs = c === 80 ? 0.5 : relief(BBOX[0] + (i + .5) / PXU, BBOX[1] + (j + .5) / PXU);   // 0.5 = plano
  const t = (hs - 0.5) * 2;                                                                   // -1..1
  const mix = (v, to, k) => v + (to - v) * k;
  if (t > 0) { r = mix(r, SUN[0], t * 0.5); g = mix(g, SUN[1], t * 0.5); b = mix(b, SUN[2], t * 0.5); }
  else { const k = -t * 0.42; r = mix(r, SHADOW[0], k); g = mix(g, SHADOW[1], k); b = mix(b, SHADOW[2], k); }
  G[(j * W + i) * 3] = Math.round(r); G[(j * W + i) * 3 + 1] = Math.round(g); G[(j * W + i) * 3 + 2] = Math.round(b);
  // máscara: 255 mata, 200 mangue/alagado, 120 arbustos (árvores); 40 pasto, 60 lavoura, 10 água, 0 cidade/solo
  TR[j * W + i] = c === 10 ? 255 : c === 95 ? 200 : c === 20 ? 120 : c === 30 ? 40 : c === 40 ? 60 : c === 80 ? 10 : 0;
  WA[j * W + i] = c === 80 ? 1 : 0;
}
fs.mkdirSync(outDir, {recursive: true});
writePNG(path.join(outDir, 'ground.png'), W, H, G, 3);
writePNG(path.join(outDir, 'trees.png'), W, H, TR, 1);
fs.writeFileSync(path.join(outDir, 'water.bin'), WA);
fs.writeFileSync(path.join(outDir, 'landcover.json'), JSON.stringify({bbox: BBOX, pxu: PXU, w: W, h: H}));
const hist = {}; for (const c of C) hist[c] = (hist[c] || 0) + 1;
console.log('landcover', W, 'x', H, Object.entries(hist).map(([k, v]) => k + ':' + (100 * v / C.length).toFixed(1) + '%').join(' '));
