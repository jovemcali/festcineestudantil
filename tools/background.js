// Fundo da região em volta do município: cobertura do solo (ESA WorldCover) + relevo, em tons apagados.
// Uso: node tools/background.js mapa-dados/raw/worldcover.tif mapa-dados/raw/dem mapa-dados
// Saídas: mapa-dados/bg.png (1 px por unidade do mapa) e mapa-dados/bg.json (área coberta)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const AX = 1441.9338, BX = 63685.9542, AY = -1559.8618, BY = -34748.2800;
const EXT = [-220, -260, 940, 720], PXU = 1;
const [, , tifFile, demDir, outDir] = process.argv;

// --- WorldCover (mesma leitura de landcover.js)
const T = fs.readFileSync(tifFile), u16 = o => T.readUInt16LE(o), u32 = o => T.readUInt32LE(o);
const ifd = u32(4), tags = {}; for (let i = 0; i < u16(ifd); i++) { const e = ifd + 2 + i * 12; tags[u16(e)] = {type: u16(e + 2), cnt: u32(e + 4), off: e + 8}; }
const val = t => t.cnt === 1 ? (t.type === 3 ? u16(t.off) : u32(t.off)) : u32(t.off);
const W0 = val(tags[256]), TW = val(tags[322]), TH = val(tags[323]), offs = u32(tags[324].off), cnts = u32(tags[325].off), across = Math.ceil(W0 / TW), tc = new Map();
const tile = (tx, ty) => { const k = ty * across + tx; if (tc.has(k)) return tc.get(k); const o = u32(offs + k * 4), n = u32(cnts + k * 4), d = n ? zlib.inflateSync(T.subarray(o, o + n)) : Buffer.alloc(TW * TH); tc.set(k, d); return d; };
const cls = (lat, lon) => { const x = Math.floor((lon + 45) * 12000), y = Math.floor((-21 - lat) * 12000); return tile(Math.floor(x / TW), Math.floor(y / TH))[(y % TH) * TW + (x % TW)]; };
// --- relevo (Terrarium z12)
function readPNG(file) {
  const b = fs.readFileSync(file); let p = 8, w, h, ct, idat = [];
  while (p < b.length) { const len = b.readUInt32BE(p), type = b.toString('ascii', p + 4, p + 8), data = b.subarray(p + 8, p + 8 + len); if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; } if (type === 'IDAT') idat.push(data); p += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 1, raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), st = w * bpp;
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)]; for (let x = 0; x < st; x++) { const s = raw[y * (st + 1) + 1 + x], a = x >= bpp ? out[y * st + x - bpp] : 0, up = y ? out[(y - 1) * st + x] : 0, c = (x >= bpp && y) ? out[(y - 1) * st + x - bpp] : 0; let v = s; if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4) { const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? up : c; } out[y * st + x] = v & 255; } }
  return {w, h, bpp, px: out};
}
const dem = new Map(); for (const f of fs.readdirSync(demDir)) { const m = f.match(/^12_(\d+)_(\d+)\.png$/); if (m) dem.set(`${m[1]}_${m[2]}`, readPNG(path.join(demDir, f))); }
const N = 4096;
const elev = (lat, lon) => { const fx = (lon + 180) / 360 * N * 256, r = lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N * 256, X = Math.round(fx), Y = Math.round(fy), t = dem.get(`${Math.floor(X / 256)}_${Math.floor(Y / 256)}`); if (!t) return 0; const i = ((Y % 256) * 256 + (X % 256)) * t.bpp; return t.px[i] * 256 + t.px[i + 1] + t.px[i + 2] / 256 - 32768; };

const W = (EXT[2] - EXT[0]) * PXU, H = (EXT[3] - EXT[1]) * PXU, E = new Float32Array(W * H), C = new Uint8Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x = EXT[0] + (i + .5) / PXU, y = EXT[1] + (j + .5) / PXU, lat = (y - BY) / AY, lon = (x - BX) / AX;
  E[j * W + i] = elev(lat, lon); C[j * W + i] = cls(lat, lon);
}
const hex = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16));
// paleta apagada: verde acinzentado, cidades vizinhas em tom quente claro, água azul acinzentada
const PAL = {10: hex('#6b8a66'), 20: hex('#8fa47e'), 30: hex('#a7b48f'), 40: hex('#b8b98f'), 50: hex('#cbbfaa'), 60: hex('#c2b597'), 80: hex('#8fb2bb'), 90: hex('#98b4a2'), 95: hex('#7f9e8a'), 100: hex('#b0b89a')};
const out = Buffer.alloc(W * H * 3), cell = 71 / PXU;
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const g = (a, b) => E[Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a))];
  const dzdx = ((g(i + 1, j - 1) + 2 * g(i + 1, j) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i - 1, j) + g(i - 1, j + 1))) / (8 * cell) * 2;
  const dzdy = ((g(i - 1, j + 1) + 2 * g(i, j + 1) + g(i + 1, j + 1)) - (g(i - 1, j - 1) + 2 * g(i, j - 1) + g(i + 1, j - 1))) / (8 * cell) * 2;
  const slope = Math.atan(Math.hypot(dzdx, dzdy)), aspect = Math.atan2(dzdy, -dzdx), az = 315 * Math.PI / 180, alt = Math.PI / 4;
  const hs = Math.cos(Math.PI / 2 - alt) * Math.cos(slope) + Math.sin(Math.PI / 2 - alt) * Math.sin(slope) * Math.cos(az - Math.PI / 2 - aspect);
  const t = Math.max(-1, Math.min(1, (hs - Math.cos(Math.PI / 4)) * 2.6)), c = C[j * W + i] === 80 ? 0 : t;
  const p = PAL[C[j * W + i]] || PAL[30], k = (j * W + i) * 3;
  for (let q = 0; q < 3; q++) out[k + q] = Math.max(0, Math.min(255, Math.round(c > 0 ? p[q] + (250 - p[q]) * c * 0.35 : p[q] * (1 + c * 0.28))));
}
// PNG RGB
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return c ^ -1; };
const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) out.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
const chunk = (tp, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(tp), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td) >>> 0); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(path.join(outDir, 'bg.png'), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, {level: 9})), chunk('IEND', Buffer.alloc(0))]));
fs.writeFileSync(path.join(outDir, 'bg.json'), JSON.stringify({bbox: EXT}));
console.log('fundo', W, 'x', H);
