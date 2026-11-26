// Relevo: lê os tiles Terrarium (z12), reamostra para as coordenadas do mapa do site e grava
// - out/relief.png: sombreamento (128 = neutro) em 2 px por unidade do mapa
// - out/elev.json: grade de elevação (para decidir cores por altitude, se preciso)
// Unidades do mapa: x = AX*lon + BX ; y = AY*lat + BY  (ajustado nos 29 pontos das escolas)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const AX = 1441.9338, BX = 63685.9542, AY = -1559.8618, BY = -34748.2800;
const BBOX = [110, 20, 610, 440];   // um pouco além do cityBbox [117.6, 27, 602.6, 433]
const PXU = 2;                      // pixels por unidade
const Z = 12, N = 2 ** Z;

function readPNG(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, ct, idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), type = b.toString('ascii', p + 4, p + 8), data = b.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), stride = w * bpp;
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, up = y ? out[(y - 1) * stride + x] : 0, c = (x >= bpp && y) ? out[(y - 1) * stride + x - bpp] : 0;
      let v = src[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? up : c; }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}
function writePNGGray(file, w, h, gray) {
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w + 1)] = 0; gray.copy ? gray.copy(raw, y * (w + 1) + 1, y * w, (y + 1) * w) : raw.set(gray.subarray(y * w, (y + 1) * w), y * (w + 1) + 1); }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td) >>> 0); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc(b) { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return c ^ -1; }

const dir = process.argv[2], outDir = process.argv[3];
const tiles = new Map();
for (const f of fs.readdirSync(dir)) { const m = f.match(/^12_(\d+)_(\d+)\.png$/); if (m) tiles.set(`${m[1]}_${m[2]}`, readPNG(path.join(dir, f))); }
function elevAt(lat, lon) {
  const fx = (lon + 180) / 360 * N * 256, r = lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N * 256;
  const sample = (X, Y) => { const t = tiles.get(`${Math.floor(X / 256)}_${Math.floor(Y / 256)}`); if (!t) return 0; const i = ((Y % 256) * 256 + (X % 256)) * t.bpp; return t.px[i] * 256 + t.px[i + 1] + t.px[i + 2] / 256 - 32768; };
  const x0 = Math.floor(fx - .5), y0 = Math.floor(fy - .5), dx = fx - .5 - x0, dy = fy - .5 - y0;
  return sample(x0, y0) * (1 - dx) * (1 - dy) + sample(x0 + 1, y0) * dx * (1 - dy) + sample(x0, y0 + 1) * (1 - dx) * dy + sample(x0 + 1, y0 + 1) * dx * dy;
}
const W = (BBOX[2] - BBOX[0]) * PXU, H = (BBOX[3] - BBOX[1]) * PXU;
const E = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = BBOX[0] + (i + .5) / PXU, y = BBOX[1] + (j + .5) / PXU;
  E[j * W + i] = elevAt((y - BY) / AY, (x - BX) / AX);
}
// sombreamento: luz do noroeste, 45° de altura, relevo exagerado 2x (é uma maquete)
const cell = 71 / PXU, ex = 2.2, az = 315 * Math.PI / 180, alt = 45 * Math.PI / 180;
const out = Buffer.alloc(W * H);
let mn = 1e9, mx = -1e9;
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const g = (a, b) => E[Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a))];
  const dzdx = ((g(i + 1, j - 1) + 2 * g(i + 1, j) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i - 1, j) + g(i - 1, j + 1))) / (8 * cell) * ex;
  const dzdy = ((g(i - 1, j + 1) + 2 * g(i, j + 1) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i, j - 1) + g(i + 1, j - 1))) / (8 * cell) * ex;
  const slope = Math.atan(Math.hypot(dzdx, dzdy)), aspect = Math.atan2(dzdy, -dzdx);
  let hs = Math.cos(Math.PI / 2 - alt) * Math.cos(slope) + Math.sin(Math.PI / 2 - alt) * Math.sin(slope) * Math.cos(az - Math.PI / 2 - aspect);
  // neutro (terreno plano) vira 128
  const flat = Math.cos(Math.PI / 2 - alt);
  out[j * W + i] = Math.max(0, Math.min(255, Math.round(128 + (hs - flat) * 190)));
  const e = E[j * W + i]; if (e < mn) mn = e; if (e > mx) mx = e;
}
fs.mkdirSync(outDir, { recursive: true });
writePNGGray(path.join(outDir, 'relief.png'), W, H, out);
// elevação em 8 bits (mín–máx), para tingir por altitude
const ev = Buffer.alloc(W * H); for (let k = 0; k < W * H; k++) ev[k] = Math.round((E[k] - mn) / (mx - mn) * 255);
writePNGGray(path.join(outDir, 'elev.png'), W, H, ev);
fs.writeFileSync(path.join(outDir, 'relief.json'), JSON.stringify({ bbox: BBOX, pxu: PXU, w: W, h: H, elevMin: Math.round(mn), elevMax: Math.round(mx) }));
console.log('relief', W, 'x', H, 'elev', mn.toFixed(0), '–', mx.toFixed(0), 'm; tiles', tiles.size);
