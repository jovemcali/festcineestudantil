
  // === MINIATURAS, REFERÊNCIAS LOCAIS E VIDA ===
  // Miniaturas isométricas em SVG (escolas, palcos do festival, lugares da cidade) e a "vida" do mapa:
  // nuvens com sombra, pássaros, o gavião da Pedra do Gavião, o balão do festival, barcos no Paraíba
  // e os holofotes do cinema. Tudo leve: desenhado por quadro só o que está na tela.

  const hitCtx = document.createElement("canvas").getContext("2d");
  function hitTestDistrictIso(wx, wy) {
    for (const d of districts) if (hitCtx.isPointInPath(districtPaths.get(d.id), wx, wy)) return d;
    return null;
  }

  // ---------- miniaturas (SVG, 48x48, vista isométrica) ----------
  const shadowSvg = '<ellipse cx="24" cy="41" rx="16" ry="5" fill="#000" opacity=".28"/>';
  const MINI = {
    school: (award, st) => `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="40.5" rx="18" ry="6" fill="#fffaf0" stroke="${st.roof}" stroke-width="2.4"/>
      <path d="M8 27 24 35v8L8 35z" fill="${st.wall}"/><path d="M24 35 40 27v8l-16 8z" fill="${st.wallD}"/>
      <path d="M6 27 24 36 24 16z" fill="${st.roof}"/><path d="M24 36 42 27 24 16z" fill="${st.roofD}"/>
      <path d="M13 32l4 2v5l-4-2z" fill="#7a4a2f"/><path d="M28 36.5l3-1.5v3l-3 1.5zM33 34l3-1.5v3l-3 1.5z" fill="#7fc3d9"/>
      <path d="M24 16V4" stroke="#3a2a22" stroke-width="1.2"/>
      ${award ? '<path d="M24 4l6 2.5-6 2.5z" fill="#f2b632"/><circle cx="34" cy="10" r="3.2" fill="#ffd45e" stroke="#8a5a00" stroke-width=".8"/>'
               : '<path d="M24 4h8v5h-8z" fill="#222"/><path d="M24 4h8l-1.5 1.6h-6.5z" fill="#fff" opacity=".85"/><path d="M26 4l-1 1.6M29 4l-1 1.6" stroke="#222" stroke-width=".8"/>'}
    </svg>`,
    // CIEP (Brizolão, projeto de Oscar Niemeyer), na mesma projeção do mapa (norte para cima, só um leve
    // desvio para ver a fachada leste): prédio longo, janelas oblongas em duas faixas e arcos no térreo, só
    // na fachada principal; laterais cegas; telhado na cor da escola, sobre uma base colorida.
    // v = "h": prédio leste-oeste, fachada para o sul; "v": prédio norte-sul, fachada para o leste.
    ciep: (award, st, v = "h") => {
      const H = 13, K = 0.2, F = 0.6;
      const facade = w => {
        const n = Math.max(3, Math.round(w / 5.4)), gap = w / n;
        let o = `<rect width="${w}" height="${H}" fill="#fdfcf7"/><rect width="${w}" height="1.3" fill="${st.roof}"/>`;
        for (let i = 0; i < n; i++) {
          const x = (i * gap + gap * 0.12).toFixed(2), ww = (gap * 0.76).toFixed(2), ax = i * gap + gap * 0.1, aw = gap * 0.8;
          o += `<rect x="${x}" y="2.4" width="${ww}" height="1.9" rx=".95" fill="#36465e"/><rect x="${x}" y="5.2" width="${ww}" height="1.9" rx=".95" fill="#36465e"/>`;
          o += `<path d="M${ax.toFixed(2)} ${H}V${(H - 4.4 + aw / 2).toFixed(2)}a${(aw / 2).toFixed(2)} ${(aw / 2).toFixed(2)} 0 0 1 ${aw.toFixed(2)} 0V${H}z" fill="#4a5a78"/>`;
        }
        return o;
      };
      const pt = a => a.map(q => q.map(n => +n.toFixed(2)).join(",")).join(" ");
      if (v === "v") {
        // norte-sul: na projeção do mapa o telhado vira um retângulo em pé e só a ponta sul (cega) aparece
        const W = 12, D2 = 44, ox = 5, oy = 50, P = (x, d) => [ox + x, oy - F * d], R = (x, d) => { const q = P(x, d); return [q[0], q[1] - H]; };
        const south = [P(0, 0), P(W, 0), R(W, 0), R(0, 0)], roof = [R(0, 0), R(W, 0), R(W, D2), R(0, D2)];
        const rim = [R(1.2, 1.2), R(W - 1.2, 1.2), R(W - 1.2, D2 - 1.2), R(1.2, D2 - 1.2)];
        return `<svg viewBox="0 0 22 54" aria-hidden="true"><rect class="hit" x="2" y="20.5" width="18" height="32" rx="7" fill="#fffaf0" stroke="${st.roof}" stroke-width="2.4"/>
          <polygon class="hit" points="${pt(south)}" fill="#e4e0d6"/><rect class="hit" x="${ox}" y="${(oy - H + 1.3).toFixed(1)}" width="${W}" height=".9" fill="${st.roof}"/>
          <polygon class="hit" points="${pt(roof)}" fill="${st.roof}"/><polygon points="${pt(rim)}" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width=".8"/>
          ${award ? `<path d="M${R(6, 30)[0].toFixed(1)} ${R(6, 30)[1].toFixed(1)}v-10" stroke="#3a2a22" stroke-width="1.1"/><path d="M${R(6, 30)[0].toFixed(1)} ${(R(6, 30)[1] - 10).toFixed(1)}l6 2.4-6 2.4z" fill="#f2b632"/>` : ""}
        </svg>`;
      }
      const W = 44, D2 = 9, ox = 7, oy = 36, P = (x, d) => [ox + x, oy - F * d], R = (x, d) => { const q = P(x, d); return [q[0], q[1] - H]; };
      const roof = [R(0, 0), R(W, 0), R(W, D2), R(0, D2)], o = R(0, 0);
      return `<svg viewBox="0 0 58 44" aria-hidden="true"><ellipse class="hit" cx="29" cy="35" rx="27" ry="7" fill="#fffaf0" stroke="${st.roof}" stroke-width="2.4"/>
        <g class="hit" transform="translate(${o[0]} ${o[1]})">${facade(W)}</g>
        <polygon class="hit" points="${pt(roof)}" fill="${st.roof}"/>
        ${award ? `<path d="M${R(36, 5)[0].toFixed(1)} ${R(36, 5)[1].toFixed(1)}v-11" stroke="#3a2a22" stroke-width="1.1"/><path d="M${R(36, 5)[0].toFixed(1)} ${(R(36, 5)[1] - 11).toFixed(1)}l6 2.4-6 2.4z" fill="#f2b632"/>` : ""}
      </svg>`;
    },
    cinema: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M8 24 24 32v10L8 34z" fill="#2b2140"/><path d="M24 32 40 24v10l-16 8z" fill="#1d1630"/>
      <path d="M8 24 24 16 40 24 24 32z" fill="#3a2d57"/>
      <path d="M9 27l14 7v3L9 30z" fill="#f2b632"/><circle cx="12" cy="29.5" r=".8" fill="#fff"/><circle cx="16" cy="31.5" r=".8" fill="#fff"/><circle cx="20" cy="33.5" r=".8" fill="#fff"/>
      <circle cx="24" cy="14" r="6" fill="#222" stroke="#f2b632" stroke-width="1.2"/><circle cx="24" cy="14" r="1.4" fill="#f2b632"/>
      <circle cx="21" cy="11.5" r="1.2" fill="#f2b632"/><circle cx="27" cy="11.5" r="1.2" fill="#f2b632"/><circle cx="21" cy="16.5" r="1.2" fill="#f2b632"/><circle cx="27" cy="16.5" r="1.2" fill="#f2b632"/>
    </svg>`,
    station: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M4 30 24 40l20-10" stroke="#5b3a2e" stroke-width="2.2" fill="none"/>
      <path d="M8 22 26 31v6L8 28z" fill="#f3d9a8"/><path d="M26 31 36 26v6l-10 5z" fill="#d6b27a"/>
      <path d="M6 22 26 32 38 26 18 16z" fill="#b8543a"/>
      <path d="M11 26l3 1.5v3l-3-1.5zM16 28.5l3 1.5v3l-3-1.5zM21 31l3 1.5v3l-3-1.5z" fill="#6a4a36"/>
      <path d="M30 36l8-4v-4l-8 4z" fill="#1d1d22"/><path d="M38 28l3-1.5v4L38 32z" fill="#2c2c33"/><path d="M33 31v-5h2v4z" fill="#1d1d22"/>
      <circle cx="34" cy="22" r="2" fill="#fff" opacity=".8"/><circle cx="36" cy="18" r="2.6" fill="#fff" opacity=".55"/>
    </svg>`,
    trophy: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M6 32 24 23 42 32 24 41z" fill="#9ccc5a"/><path d="M10 32 24 25 38 32 24 39z" fill="#d9c08f"/>
      <path d="M19 32h10l-1 3h-8z" fill="#7a5a24"/><path d="M22 26h4v6h-4z" fill="#c98a12"/>
      <path d="M16 12h16c0 9-4 14-8 14s-8-5-8-14z" fill="#f2b632"/><path d="M16 14c-4 0-4 6 1 6M32 14c4 0 4 6-1 6" stroke="#f2b632" stroke-width="1.6" fill="none"/>
      <path d="M20 13h3v9c-2-1-3-5-3-9z" fill="#fff" opacity=".35"/>
    </svg>`,
    church: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M10 26 24 33v9l-14-7z" fill="#fbf4e6"/><path d="M24 33 36 27v9l-12 6z" fill="#e3d6bd"/>
      <path d="M8 26 24 34 24 22z" fill="#c9553a"/><path d="M24 34 38 27 24 22z" fill="#9d3f2b"/>
      <path d="M17 18 23 21v12l-6-3z" fill="#fbf4e6"/><path d="M23 21l5-2.5v12L23 33z" fill="#e3d6bd"/>
      <path d="M17 18 22.5 3 28 18.5 23 21z" fill="#4f7fb0"/><path d="M22.5 3v-3M21 1.2h3" stroke="#3a2a22" stroke-width="1"/>
      <path d="M19.5 24l2 1v3l-2-1z" fill="#7fc3d9"/><path d="M14 33l3 1.5v4L14 37z" fill="#7a4a2f"/>
    </svg>`,
    bridge: () => `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M2 34 22 44 46 32 26 22z" fill="#2fb0cf"/><path d="M8 34l14 7M28 26l10 5" stroke="#a6ebf2" stroke-width="1" opacity=".8"/>
      <path d="M4 26 30 13l14 7-26 13z" fill="#e8dcc2"/><path d="M4 26l14 7v4L4 30z" fill="#b9a47e"/><path d="M18 33l26-13v4L18 37z" fill="#cfbd96"/>
      <path d="M22 35c2-6 8-9 12-10v5c-4 1-8 3-9 7z" fill="#8a7458"/>
    </svg>`,
    cobra: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M14 34 24 39 34 34 24 29z" fill="#c9bfa8"/><path d="M14 34v4l10 5v-4zM24 39v4l10-5v-4z" fill="#a89c82"/>
      <path d="M24 33c-6-1-6-6 0-7s6-6 0-7-5-6 1-7" stroke="#3d8a3d" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <circle cx="26" cy="11.5" r="3" fill="#3d8a3d"/><circle cx="27" cy="10.5" r=".7" fill="#fff"/>
      <path d="M28.5 12.5h5v2h-1.2v2.5h-2.6V14.5" fill="#5a3a22"/>
      <circle class="mini-smoke" cx="32" cy="7" r="2" fill="#fff" opacity=".8"/><circle class="mini-smoke mini-smoke-2" cx="35" cy="3.5" r="2.6" fill="#fff" opacity=".5"/>
    </svg>`,
    dragon: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M12 35 24 41 36 35 24 29z" fill="#c9bfa8"/><path d="M12 35v3l12 6v-3zM24 41v3l12-6v-3z" fill="#a89c82"/>
      <path d="M14 30c4-8 14-8 18-4 2-3 6-3 7 0-3 0-4 2-4 4-4 3-14 4-21 0z" fill="#4c9a3d"/>
      <path d="M20 25l2-4 2 4 2-4 2 4" fill="#2f6e2a"/><circle cx="36.5" cy="26.2" r=".8" fill="#fff"/>
      <path d="M8 6 26 30" stroke="#d9d2c0" stroke-width="1.8"/><path d="M6.5 4.5 9.5 6 8 8z" fill="#d9d2c0"/>
      <path d="M33 31c2 1 4 1 6-1" stroke="#ff7a3c" stroke-width="1.6" fill="none"/>
    </svg>`,
    tunnel: (tear) => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M4 36C6 18 16 10 26 12s18 12 18 24z" fill="#4f9a45"/><path d="M8 34c3-10 10-15 18-14" stroke="#7fc35a" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M17 38v-8a7 7 0 0 1 14 0v8z" fill="#8a7a66"/><path d="M19.5 38v-7.5a4.5 4.5 0 0 1 9 0V38z" fill="#1c1a22"/>
      <path d="M21 38l-2 6M27 38l2 6" stroke="#5b3a2e" stroke-width="1.4"/>
      ${tear ? '<path class="mini-tear" d="M24 21c-2 3-2.6 4.2-2.6 5.2a2.6 2.6 0 0 0 5.2 0c0-1-.6-2.2-2.6-5.2z" fill="#6fd0ee" stroke="#2a8ab0" stroke-width=".6"/>' : ""}
    </svg>`,
    peak: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M4 40 18 14l7 9 5-6 14 23z" fill="#8f8a80"/><path d="M18 14l7 9-3 17H4z" fill="#a9a396"/><path d="M18 14l-3 6 3-1 2 3z" fill="#fff" opacity=".7"/>
      <path d="M4 40c6-4 14-5 22-3s14 1 18 3z" fill="#4f9a45"/>
      <path class="mini-wing" d="M30 9c3-2 5-2 6 0 1-2 3-2 6 0" stroke="#3a2a22" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>`,
    farm: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <g fill="#3d7a35"><circle cx="6" cy="38" r="2"/><circle cx="11" cy="40.5" r="2"/><circle cx="34" cy="41" r="2"/><circle cx="39" cy="38.5" r="2"/><circle cx="44" cy="36" r="2"/></g>
      <g fill="#c0392b"><circle cx="6.6" cy="37.4" r=".6"/><circle cx="34.6" cy="40.4" r=".6"/><circle cx="44.6" cy="35.4" r=".6"/></g>
      <path d="M8 24 26 33v8L8 32z" fill="#fbf4e6"/><path d="M26 33 40 26v8l-14 7z" fill="#e6d8bd"/>
      <path d="M6 24 26 34 42 26 22 16z" fill="#c9553a"/><path d="M22 16 42 26l-2 1-18-9z" fill="#e07a4f"/>
      <path d="M11 27.5l2.5 1.2v3L11 30.5zM16 30l2.5 1.2v3L16 33zM21 32.5l2.5 1.2v3L21 35.5z" fill="#3f6fa8"/><path d="M31 33l3-1.5v5l-3 1.5z" fill="#7a4a2f"/>
    </svg>`,
    waterpark: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M6 32 24 23 42 32 24 41z" fill="#e8dcc2"/><path d="M10 32 24 25 38 32 24 39z" fill="#38c0e0"/><path d="M15 32l9-4.5M20 34.5l9-4.5" stroke="#bff3ff" stroke-width="1.2"/>
      <path d="M33 31V10h3v19" fill="#c9553a"/><path d="M34.5 10c-10 2-6 9-14 11s-6 8-2 10" stroke="#f2b632" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,
    viewpoint: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <path d="M4 40c4-14 12-22 20-22s16 8 20 22z" fill="#4f9a45"/><path d="M24 18v-6" stroke="#5b3a2e" stroke-width="2"/>
      <rect x="17" y="6" width="6" height="7" rx="2.5" fill="#2d2d36"/><rect x="25" y="6" width="6" height="7" rx="2.5" fill="#2d2d36"/><path d="M22 9h4" stroke="#2d2d36" stroke-width="2.4"/>
      <circle cx="20" cy="8" r="1.4" fill="#7fd6f0"/><circle cx="28" cy="8" r="1.4" fill="#7fd6f0"/>
    </svg>`,
    plane: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${shadowSvg}
      <g class="mini-plane"><path d="M8 26c8-2 22-3 32-1 3 .6 3 3 0 3.4-10 1.8-24 1.4-32-.6z" fill="#f4f1ea"/><path d="M22 25.5 30 15h4l-4 10.5z" fill="#d84a3a"/><path d="M23 28.6 30 36h4l-5-7.6z" fill="#c23e30"/>
      <path d="M9 25.6 6 20h3l5 5.4z" fill="#d84a3a"/><path d="M32 25.4h6M18 25.8h8" stroke="#7fc3d9" stroke-width="1.6" stroke-linecap="round"/><circle cx="40.5" cy="26.6" r="1.1" fill="#3a3f4a"/></g>
      <path d="M22 37v4M26 37v4" stroke="#8a8f98" stroke-width="1.4"/>
    </svg>`,
    rivers: () => `<svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M2 30c8-4 14 4 22 0s14-6 22-2v8c-8-4-14 2-22 6S10 40 2 38z" fill="#2fb0cf"/>
      <path d="M24 30C22 20 26 12 20 4h7c4 8 0 16 3 26z" fill="#4ec2dc"/>
      <path d="M8 33c5-2 9 2 14 0M28 32c5-2 9-1 13 1" stroke="#bff3ff" stroke-width="1.3" fill="none"/>
      <circle class="mini-spark" cx="25" cy="31" r="1.6" fill="#fff"/>
    </svg>`
  };
  // cores das escolas: uma paleta variada por nome; school.style (número da paleta ou {roof, roofD, wall, wallD}) define uma cor própria
  const SCHOOL_STYLES = [
    {roof: "#d2523a", roofD: "#a63c2c", wall: "#f6e7cc", wallD: "#dcc4a0"},
    {roof: "#3f78b5", roofD: "#2c5a8c", wall: "#f3efe6", wallD: "#d7d0c0"},
    {roof: "#4f9a55", roofD: "#3a7a40", wall: "#fbeed2", wallD: "#e0cfae"},
    {roof: "#7d5aa6", roofD: "#5e4383", wall: "#f5ecf2", wallD: "#d9c9d4"},
    {roof: "#2f9e9a", roofD: "#237a77", wall: "#f2f2e8", wallD: "#d4d4c4"},
    {roof: "#e58a2e", roofD: "#b86a1c", wall: "#fbf1dc", wallD: "#e2d0ad"},
    {roof: "#d0587e", roofD: "#a8405f", wall: "#fbeef0", wallD: "#e0cdd1"},
    {roof: "#c9a227", roofD: "#9c7c14", wall: "#f4efe0", wallD: "#d8ceb2"}
  ];
  const nameHash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const schoolStyle = school => typeof school.style === "number" ? SCHOOL_STYLES[school.style % SCHOOL_STYLES.length]
    : (school.style && typeof school.style === "object") ? school.style : SCHOOL_STYLES[nameHash(school.name) % SCHOOL_STYLES.length];
  const isCiep = school => /\bCIEP\b/i.test(school.name);
  // CIEP desenhado sobre o contorno real do prédio, girado como o telhado do mapa. Quadro: centrado na âncora
  // (o ponto da escola, ou o meio do par em "L"), 40 px por unidade do mapa no tamanho cheio.
  const CU = 40, CH = 13, FR = (() => { const f = (bl, anchor) => { const ca = Math.cos(bl.ang), sa = Math.sin(bl.ang), hl = bl.len / 2, hw = bl.wid / 2;
      // no par em "L", cada prédio é empurrado para longe do meio (SEP) para dar folga ao clique
      const sep = anchor.sep || 1, ox = (bl.c[0] - anchor[0]) * (sep - 1), oy = (bl.c[1] - anchor[1]) * (sep - 1);
      return [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([u, v]) => { const wx = bl.c[0] + ox + u * ca - v * sa - anchor[0], wy = bl.c[1] + oy + u * sa + v * ca - anchor[1]; return [wx * CU, wy * CU * ISO_TILT]; }); }; return f; })();
  function ciepFrame(school) {
    const anchor = school._ciepAnchor || school.point, peers = school._ciepPeers || [school];
    let hw = 10, hh = 10;
    for (const sc of peers) if (sc.footprint) for (const [x, y] of FR(sc.footprint, anchor)) { hw = Math.max(hw, Math.abs(x) + 8); hh = Math.max(hh, Math.abs(y) + CH + 14); }
    return {anchor, hw: Math.ceil(hw), hh: Math.ceil(hh)};
  }
  function ciepOnFootprint(award, st, school) {
    const {anchor, hw, hh} = ciepFrame(school), q = FR(school.footprint, anchor), up = p => [p[0], p[1] - CH];
    const pt = a => a.map(p => p.map(n => n.toFixed(2)).join(",")).join(" ");
    const cx = q.reduce((t, p) => t + p[0], 0) / 4, cy = q.reduce((t, p) => t + p[1], 0) / 4;
    const pad = q.map(([x, y]) => [cx + (x - cx) * 1.35, cy + (y - cy) * 1.35 + 2]);
    let walls = "";
    for (let i = 0; i < 4; i++) {
      const A = q[i], B2 = q[(i + 1) % 4], nx = B2[1] - A[1], ny = -(B2[0] - A[0]);       // normal para fora (ordem horária na tela)
      if (ny <= 0.01) continue;                                                            // só as faces que olham para o sul aparecem
      const long = i % 2 === 0, Ar = up(A), Br = up(B2);
      walls += `<polygon class="hit" points="${pt([A, B2, Br, Ar])}" fill="${long ? "#fdfcf7" : "#e4e0d6"}"/>`;
      if (long) walls += `<g class="hit" transform="matrix(${((B2[0] - A[0]) / 44).toFixed(4)} ${((B2[1] - A[1]) / 44).toFixed(4)} 0 1 ${Ar[0].toFixed(2)} ${Ar[1].toFixed(2)})">${ciepFacade(44, st)}</g>`;
    }
    const roof = q.map(up), rc = [cx, cy - CH];
    return `<svg viewBox="${-hw} ${-hh} ${2 * hw} ${2 * hh}" aria-hidden="true"><polygon points="${pt(pad)}" fill="#fffaf0" stroke="${st.roof}" stroke-width="2.4" stroke-linejoin="round"/>
      ${walls}<polygon class="hit" points="${pt(roof)}" fill="${st.roof}"/>
      ${award ? `<path d="M${rc[0].toFixed(1)} ${rc[1].toFixed(1)}v-10" stroke="#3a2a22" stroke-width="1.1"/><path d="M${rc[0].toFixed(1)} ${(rc[1] - 10).toFixed(1)}l6 2.4-6 2.4z" fill="#f2b632"/>` : ""}</svg>`;
  }
  function ciepFacade(w, st) {
    const H = CH, n = Math.max(3, Math.round(w / 5.4)), gap = w / n;
    let o = `<rect width="${w}" height="${H}" fill="#fdfcf7"/><rect width="${w}" height="1.3" fill="${st.roof}"/>`;
    for (let i = 0; i < n; i++) {
      const x = (i * gap + gap * 0.12).toFixed(2), ww = (gap * 0.76).toFixed(2), ax = i * gap + gap * 0.1, aw = gap * 0.8;
      o += `<rect x="${x}" y="2.4" width="${ww}" height="1.9" rx=".95" fill="#36465e"/><rect x="${x}" y="5.2" width="${ww}" height="1.9" rx=".95" fill="#36465e"/>`;
      o += `<path d="M${ax.toFixed(2)} ${H}V${(H - 4.4 + aw / 2).toFixed(2)}a${(aw / 2).toFixed(2)} ${(aw / 2).toFixed(2)} 0 0 1 ${aw.toFixed(2)} 0V${H}z" fill="#4a5a78"/>`;
    }
    return o;
  }
  const pinClass = school => (school.footprint && isCiep(school) && !SCHOOL_ICONS[school.name] ? "is-fp is-ciep" : isCiep(school) ? "is-ciep" : "");
  // etiqueta do CIEP no par em "L": embaixo do próprio prédio (deslocamento em px no tamanho cheio)
  const tagOffset = school => { if (!(school.footprint && school._ciepPeers)) return [0, 0]; const {anchor} = ciepFrame(school), q = FR(school.footprint, anchor); const north = school._ciepPeers.every(o => o === school || o.footprint.c[1] >= school.footprint.c[1]); return [q.reduce((t, p) => t + p[0], 0) / 4, north ? Math.min(...q.map(p => p[1])) - CH - 26 : Math.max(...q.map(p => p[1])) - 4]; };
  const tagStyle = school => { const [x, y] = tagOffset(school); return `--sc:${schoolStyle(school).roof};--tx:${x.toFixed(1)};--ty:${y.toFixed(1)}`; };
  const pinStyle = school => { let st = `--sc:${schoolStyle(school).roof}`; if (pinClass(school).includes("is-fp")) { const f = ciepFrame(school); st += `;--w:${2 * f.hw};--h:${2 * f.hh}`; } return st; };
  // escolas com miniatura própria (tools/school-icons.js) usam a delas; CIEPs, o Brizolão; as outras, a casinha genérica
  const schoolMini = (school, award) => SCHOOL_ICONS[school.name] ? SCHOOL_ICONS[school.name](award) : isCiep(school) ? (school.footprint ? ciepOnFootprint(award, schoolStyle(school), school) : MINI.ciep(award, schoolStyle(school), "h")) : MINI.school(award, schoolStyle(school));
  // dois CIEPs no mesmo quarteirão viram um "L": o mais ao sul é a parte horizontal
  function ciepPairOf(list) { const c = list.filter(isCiep); for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (Math.hypot(c[i].point[0] - c[j].point[0], c[i].point[1] - c[j].point[1]) < 3) return c[i].point[1] >= c[j].point[1] ? [c[i], c[j]] : [c[j], c[i]]; return null; }
  // palcos do festival (os marcos que o site já tem) viram miniaturas
  const landmarkMini = emoji => emoji === "🎬" ? MINI.cinema() : emoji === "🚂" ? MINI.station() : MINI.trophy();

  // ---------- referências locais (posições do OpenStreetMap) ----------
  // outros lugares da cidade: só decoração (sem clique e sem rótulo)
  const CURIOS = [
    {t: "church", p: [483.7, 293.5]},
    {t: "tunnel", p: [415.7, 197.2]},
    {t: "tunnel", tear: true, p: [348.1, 28.4]},
    {t: "peak", p: [408.8, 208.7]},
    {t: "farm", p: [437.3, 219.5]},
    {t: "farm", p: [443.8, 257.2]},
    {t: "waterpark", p: [293.0, 327.8]},
    {t: "viewpoint", p: [584.6, 113.4]},
    {t: "plane", p: [426.8, 159.8]}
  ].filter(c => hitTestDistrictIso(c.p[0], c.p[1]));
  const curiosLayer = section.querySelector("#tiny-curios");
  const curioEls = CURIOS.map(c => {
    const b = element("span");
    b.className = "tb-curio";
    b.setAttribute("aria-hidden", "true");
    b.innerHTML = `<span class="tb-mini">${MINI[c.t](c.tear)}</span>`;
    curiosLayer && curiosLayer.append(b);
    return b;
  });
  // uma regra de tamanho para todos os ícones: cresce com o zoom até o tamanho da estação (--ps = 1);
  // de longe (zoom < 6) viram pontos coloridos
  let lastPs = "", lastCompact = null;
  function updatePinScale() {
    const z = cam.zoom, ps = Math.max(0.72, Math.min(1, (24 + 1.3 * z) / 50)).toFixed(3), compact = viewW >= 560 && z < 6; // no celular: sempre miniaturas
    if (ps !== lastPs) { lastPs = ps; pinsLayer.style.setProperty("--ps", ps); curiosLayer && curiosLayer.style.setProperty("--ps", ps); }
    if (compact !== lastCompact) { lastCompact = compact; pinsLayer.classList.toggle("is-compact", compact); curiosLayer && curiosLayer.classList.toggle("is-compact", compact); }
    const tags = z >= 11; if (tags !== pinsLayer.classList.contains("show-tags")) pinsLayer.classList.toggle("show-tags", tags);
  }
  // nome curto para a etiqueta: "C.E. Barão do Rio Bonito", "E.M. Conde Modesto Leal", "CIEP 284"
  // escolas no mesmo prédio (mesmo ponto): a primeira desenha o prédio; a outra vira só uma etiqueta embaixo
  function sharedPairs(list) {
    const out = new Map();
    return out; // desativado: escolas no mesmo prédio usam o agrupamento normal (bolinha com o número)
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      if (out.has(list[i]) || out.has(list[j])) continue;
      if (Math.hypot(list[i].point[0] - list[j].point[0], list[i].point[1] - list[j].point[1]) < 0.05) { out.set(list[j], list[i]); list[j]._sharedWith = list[i]; }
    }
    return out;
  }
  function shortName(school) {
    if (school._sharedWith) return shortNameBase(school) + " · " + t("mapSameBuilding");
    return shortNameBase(school);
  }
  function shortNameBase(school) {
    let n = school.name;
    const ciep = n.match(/\bCIEP\s*(\d+)/i); if (ciep) return "CIEP " + ciep[1];
    n = n.replace(/^Colégio Estadual\s+/i, "C.E. ").replace(/^Escola Estadual( Municipalizada)?\s+/i, "E.E. ").replace(/^Escola Municipal\s+/i, "E.M. ").replace(/^Instituto de Educação\s+/i, "I.E. ").replace(/\bProfessora?\b/g, "Prof.").replace(/\s*·.*$/, "").replace(/ de Barra do Piraí$/, "");
    return n.length > 26 ? n.slice(0, 25).trim() + "…" : n;
  }
  // ícones que caem uns sobre os outros se afastam (um fio liga cada um ao ponto real); etiquetas que se
  // atropelam ficam escondidas (aparecem ao passar o mouse)
  const leadersEl = section.querySelector("#pin-leaders");
  function declutterPins(frag) {
    const ps = parseFloat(pinsLayer.style.getPropertyValue("--ps")) || 1, compact = pinsLayer.classList.contains("is-compact");
    const size = compact ? 18 : 46 * ps;
    // cada ícone vira o retângulo que ele ocupa na tela (os genéricos ficam acima do ponto; os CIEPs, centrados)
    const items = [...frag.children].filter(e => e.matches(".tb-pin,.tb-cluster,.tb-landmark") && !e.matches(".is-shared")).map(e => {
      const x = parseFloat(e.style.left), y = parseFloat(e.style.top), body = e.querySelector(".tb-mini");
      let w, h, cy;
      if (e.matches(".tb-cluster")) { w = h = 32; cy = 0; }
      else if (compact) { w = h = 22; cy = 0; }
      else if (body && body.classList.contains("is-fp")) { w = (parseFloat(body.style.getPropertyValue("--w")) || 60) * ps * 1.0; h = (parseFloat(body.style.getPropertyValue("--h")) || 50) * ps * 0.62; cy = -h * 0.15; }
      else { w = 58 * ps; h = 50 * ps; cy = -h * 0.4; }
      return {e, x, y, x0: x, y0: y, w, h, cy, fixed: e.matches(".tb-cluster,.is-l,.is-spider")};
    });
    for (let it = 0; it < 24; it++) {
      let moved = false;
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const A = items[i], B2 = items[j];
        if (A.fixed && B2.fixed) continue;
        const ox = (A.w + B2.w) / 2 + 10 - Math.abs(B2.x - A.x), oy = (A.h + B2.h) / 2 + 6 - Math.abs((B2.y + B2.cy) - (A.y + A.cy));
        if (ox <= 0 || oy <= 0) continue;
        const wa = A.fixed ? 0 : B2.fixed ? 1 : 0.5, wb = 1 - wa;
        if (ox < oy) { const sgn = B2.x >= A.x ? 1 : -1; A.x -= sgn * ox * wa; B2.x += sgn * ox * wb; }
        else { const sgn = (B2.y + B2.cy) >= (A.y + A.cy) ? 1 : -1; A.y -= sgn * oy * wa; B2.y += sgn * oy * wb; }
        moved = true;
      }
      if (!moved) break;
    }
    let lines = "";
    for (const it of items) {
      if (Math.hypot(it.x - it.x0, it.y - it.y0) > 3) {
        it.e.style.left = it.x.toFixed(1) + "px"; it.e.style.top = it.y.toFixed(1) + "px";
        lines += `<line x1="${it.x0.toFixed(1)}" y1="${it.y0.toFixed(1)}" x2="${it.x.toFixed(1)}" y2="${it.y.toFixed(1)}"/><circle cx="${it.x0.toFixed(1)}" cy="${it.y0.toFixed(1)}" r="2.6"/>`;
      }
    }
    for (const e of frag.querySelectorAll(".tb-pin.is-shared")) {
      const host = items.find(it => it.e.getAttribute("aria-label") === e.dataset.host);
      if (host) { e.style.left = host.x.toFixed(1) + "px"; e.style.top = host.y.toFixed(1) + "px"; host.e.classList.add("has-shared"); }
    }
    if (leadersEl) leadersEl.innerHTML = lines;
    [...frag.children].forEach((e, i) => { e.style.animationDelay = Math.min(i * 22, 400) + "ms"; });
    // etiquetas: as que se cruzam (entre si, com o título do distrito, com outros ícones ou com a borda)
    // ficam para o hover; prioridade para a selecionada e as premiadas
    const tags = items.filter(it => it.e.matches(".tb-pin")).sort((a, b) => (b.e.matches(".is-selected") - a.e.matches(".is-selected")) || (b.e.matches(".is-award") - a.e.matches(".is-award")));
    const placed = [];
    const stR = stage.getBoundingClientRect();
    if (focusEl && focusEl.firstChild) { const f = focusEl.getBoundingClientRect(); placed.push([f.left - stR.left - 6, f.top - stR.top - 6, f.right - stR.left + 6, f.bottom - stR.top + 6]); }
    const ctr = section.querySelector(".map-floating-controls"); if (ctr) { const f = ctr.getBoundingClientRect(); placed.push([f.left - stR.left - 6, f.top - stR.top - 6, f.right - stR.left + 6, f.bottom - stR.top + 6]); }
    const iconR = size * 0.42;
    for (const it of items) placed.push([it.x - iconR, it.y - iconR * 1.6, it.x + iconR, it.y + iconR * 0.3]);
    for (const it of tags) {
      if (it.e.matches(".has-shared")) { it.e.classList.remove("tag-off"); continue; }
      const label = it.e.querySelector(".tb-tag"), w = (label ? (label.querySelector(".tg-s") || label).textContent.length : 8) * (viewW < 560 ? 5.4 : 6.3) + 26, h = 18, ox = label ? (parseFloat(label.style.getPropertyValue("--tx")) || 0) * ps : 0, oy = label ? (parseFloat(label.style.getPropertyValue("--ty")) || 0) * ps : 0, x = it.x + ox - w / 2, y = it.y + oy + 6;
      const box = [x, y, x + w, y + h], off = box[0] < 4 || box[2] > viewW - 4 || box[3] > viewH - 4, hit = off || placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]));
      it.e.classList.toggle("tag-off", hit);
      if (!hit) placed.push(box);
    }
  }
  function placeCurios() {
    updatePinScale();
    if (typeof updateSchoolNav === "function" && schoolNav) { updateSchoolNav(); syncSheet(); }
    const show = cam.zoom >= cityFitZoom() * 2.4;
    const scale = Math.max(0.75, Math.min(1.35, cam.zoom / 10));
    if (curiosLayer) curiosLayer.style.setProperty("--mini-scale", scale.toFixed(3));
    CURIOS.forEach((c, i) => {
      const el = curioEls[i];
      const [sx, sy] = worldToScreen(c.p[0], c.p[1]);
      const vis = show && sx > -40 && sx < viewW + 40 && sy > -40 && sy < viewH + 60;
      if (el.hidden === vis) el.hidden = !vis;
      if (vis) el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
    });
  }

  // ---------- nuvens: sprites pré-desenhados ----------
  // nuvem isométrica: cada bolota tem o topo claro e a lateral de baixo sombreada (achatada como o chão)
  function makeCloudSprite(seed) {
    const W = 360, H = 190, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    let s = seed;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const puffs = [];
    for (let i = 0; i < 9 + Math.floor(rnd() * 5); i++) {
      const x = 60 + rnd() * 240, r = 30 + rnd() * 38 * (1 - Math.abs(x - 180) / 220);
      puffs.push([x, 118 - r * (0.3 + rnd() * 0.45), r]);
    }
    puffs.sort((a, b) => a[1] - b[1]);
    const SQ = 0.62;
    for (const [x, y, r] of puffs) { g.fillStyle = "#aeb9d6"; g.beginPath(); g.ellipse(x, y + r * 0.34, r, r * SQ, 0, 0, 7); g.fill(); }
    for (const [x, y, r] of puffs) { g.fillStyle = "#c8d1e8"; g.beginPath(); g.ellipse(x, y + r * 0.18, r, r * SQ, 0, 0, 7); g.fill(); }
    for (const [x, y, r] of puffs) {
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
      gr.addColorStop(0, "#fffef9"); gr.addColorStop(0.75, "#f4f3fb"); gr.addColorStop(1, "#e2e7f6");
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * SQ, 0, 0, 7); g.fill();
    }
    g.globalCompositeOperation = "source-atop";
    const top = g.createLinearGradient(0, 0, W * 0.7, H);
    top.addColorStop(0, "rgba(255, 214, 140, 0.32)"); top.addColorStop(0.6, "rgba(255, 214, 140, 0)");
    g.fillStyle = top; g.fillRect(0, 0, W, H);
    return cv;
  }
  const cloudSprites = [11, 23, 37, 51].map(makeCloudSprite);
  // sombra de cada nuvem: a própria silhueta, escura e desfocada (projetada no chão)
  const cloudShadows = cloudSprites.map(src => {
    const cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height;
    const g = cv.getContext("2d");
    if ("filter" in g) g.filter = "blur(9px)";
    g.drawImage(src, 0, 0); g.filter = "none";
    g.globalCompositeOperation = "source-in"; g.fillStyle = "rgb(12, 28, 38)"; g.fillRect(0, 0, cv.width, cv.height);
    return cv;
  });
  const shadowSprite = (() => {
    const cv = document.createElement("canvas"); cv.width = 160; cv.height = 80;
    const g = cv.getContext("2d"), gr = g.createRadialGradient(80, 40, 4, 80, 40, 78);
    gr.addColorStop(0, "rgba(10, 30, 45, 0.30)"); gr.addColorStop(1, "rgba(10, 30, 45, 0)");
    g.setTransform(1, 0, 0, 0.5, 0, 20); g.fillStyle = gr; g.beginPath(); g.arc(80, 40, 78, 0, 7); g.fill();
    return cv;
  })();
  const sky = [];
  {
    let s = 4242; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // 12 nuvens: a maioria pequena, três grandes (passam devagar)
    for (let i = 0; i < 12; i++) { const big = i % 4 === 0; sky.push({x: cityBbox[0] + rnd() * (cityBbox[2] - cityBbox[0]), y: cityBbox[1] + rnd() * (cityBbox[3] - cityBbox[1]) * 0.85, size: big ? 52 + rnd() * 34 : 16 + rnd() * 18, alt: big ? 45 + rnd() * 20 : 28 + rnd() * 22, spr: i % 4, v: big ? 0.5 + rnd() * 0.3 : 0.9 + rnd() * 0.8}); }
    // banco de nuvens em volta do município: emoldura a maquete e cobre parte da região de fora
    const [px0, py0, px1, py1] = cityPBox, per = 2 * ((px1 - px0) + (py1 - py0));
    for (let i = 0; i < 0; i++) {
      let u = (i + rnd() * 0.6) / 30 * per, P;
      const m = 26 + rnd() * 60;
      if (u < px1 - px0) P = [px0 + u, py0 - m];
      else if ((u -= px1 - px0) < py1 - py0) P = [px1 + m, py0 + u];
      else if ((u -= py1 - py0) < px1 - px0) P = [px1 - u, py1 + m];
      else { u -= px1 - px0; P = [px0 - m, py1 - u]; }
      const [wx, wy] = unproj(P[0], P[1]);
      sky.push({x: wx, y: wy, size: 50 + rnd() * 46, alt: 20 + rnd() * 30, spr: i % 4, v: 0.25 + rnd() * 0.3, frame: true});
    }
  }
  // ---------- pássaros, gavião, balão, barcos ----------
  const flocks = [];
  function newFlock(anywhere) {
    const [cx, cy] = screenToWorld(viewW / 2, viewH / 2);
    const R = Math.max(viewW, viewH) / cam.zoom;
    const a = Math.random() * Math.PI * 2;
    const x = cx + (anywhere ? (Math.random() - 0.5) * R : Math.cos(a) * R * 0.75), y = cy + (anywhere ? (Math.random() - 0.5) * R : Math.sin(a) * R * 0.75);
    const dir = Math.atan2(cy - y, cx - x) + (Math.random() - 0.5);
    const birds = Array.from({length: 4 + Math.floor(Math.random() * 6)}, (_, i) => [-(i * 0.6 + Math.random() * 0.4), (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55, Math.random() * 6]);
    return {x, y, dir, birds, v: 0.9 + Math.random() * 0.5};
  }
  const hawk = {c: [408.8, 208.7]};
  const boats = (compiledRivers.length ? [0.08, 0.27, 0.46, 0.63, 0.81] : []).map((o, i) => ({tr: compiledRivers[0], o, v: (0.04 + i * 0.01) / compiledRivers[0].total * (i % 2 ? 1 : -1)}));
  const cinema = (landmarks || []).find(l => l.emoji === "🎬");
  // trens: a linha mais longa leva a maria-fumaça; as outras, trens de carga
  const trains = compiledRail.map((tr, k) => k === 0
    ? {k, v: 0.22, o: 0, cars: 8, loco: "#1d1d22", colors: ["#a63c2c", "#c98a2e", "#a63c2c", "#7d5a3c"], steam: true}
    : {k, v: (k % 2 ? -0.16 : 0.18), o: 0.37 * k, cars: 10 + (k % 3) * 3, loco: "#2f4b7c", colors: ["#6b5a4a", "#7a6a58", "#5c6670", "#8a5a3c"], freight: true});
  // garças sobre os rios (grupos de 1 a 3) e borboletas
  const egrets = compiledRivers.length ? Array.from({length: 7}, (_, i) => ({k: i % compiledRivers.length, o: i * 0.173, v: (i % 2 ? -1 : 1) * (0.35 + (i % 3) * 0.08), n: 1 + (i % 3)})) : [];
  const butterflies = Array.from({length: 9}, (_, i) => ({alive: false, c: ["#ffd45e", "#ffffff", "#ff9b54", "#9fd8ff", "#f6a5c0"][i % 5]}));
  // confete ao escolher uma escola
  let confetti = [], lastSelected = null;
  // "piuí!" de vez em quando
  let piuiAt = 6;

  // vida no chão (dentro da transformação do mapa): barcos e sombras das nuvens
  function drawWorldLife(c, t, dt) {
    // sombras das nuvens
    const fadeShadow = 0; // as sombras agora são desenhadas junto com as nuvens (silhueta projetada)
    if (fadeShadow > 0) {
      for (const cl of sky) {
        if (cl.frame) continue;
        const w = cl.size * 1.6, h = cl.size * 0.8;
        c.globalAlpha = fadeShadow;
        c.drawImage(shadowSprite, cl.x - w / 2 + 6, cl.y - h / 2 + 10, w, h);
      }
      c.globalAlpha = 1;
    }
    // água: faixas de ondulação descendo o rio, reflexo do céu no meio e brilhos piscando
    if (cam.zoom > 2.2) {
      const widths = (schoolMapData.osm && schoolMapData.osm.riverWidths) || [];
      const vc = [screenToWorld(0, 0), screenToWorld(viewW, 0), screenToWorld(0, viewH), screenToWorld(viewW, viewH)];
      const viewBox = [Math.min(...vc.map(q => q[0])), Math.min(...vc.map(q => q[1])), Math.max(...vc.map(q => q[0])), Math.max(...vc.map(q => q[1]))];
      c.lineCap = "butt"; c.lineJoin = "round";
      compiledRivers.forEach((rv, i) => {
        const w = (widths[i] || 0.5) * 0.62;
        // o rio em pedaços curtos com caixa própria: só o que está na tela é desenhado
        if (!rv.chunks) {
          rv.chunks = [];
          for (let k = 0; k < rv.pts.length - 1; k += 20) {
            const seg = rv.pts.slice(k, Math.min(rv.pts.length, k + 21)), path = new Path2D();
            seg.forEach((q, j) => j ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1]));
            rv.chunks.push({path, d0: rv.dists[k], bb: [Math.min(...seg.map(q => q[0])) - 1, Math.min(...seg.map(q => q[1])) - 1, Math.max(...seg.map(q => q[0])) + 1, Math.max(...seg.map(q => q[1])) + 1]});
          }
        }
        const shimmer = 0.16 + 0.06 * Math.sin(t * 0.9 + i);
        const dashA = [w * 0.05 + 0.02, w * 0.32 + 0.1], dashB = [w * 0.04 + 0.015, w * 0.45 + 0.13];
        for (const ch of rv.chunks) {
          if (ch.bb[2] < viewBox[0] || ch.bb[0] > viewBox[2] || ch.bb[3] < viewBox[1] || ch.bb[1] > viewBox[3]) continue;
          c.strokeStyle = `rgba(210, 248, 255, ${shimmer})`; c.lineWidth = w * 0.42; c.setLineDash([]); c.stroke(ch.path);
          c.strokeStyle = "rgba(255, 255, 255, 0.13)"; c.lineWidth = w * 0.88; c.setLineDash(dashA); c.lineDashOffset = ch.d0 - t * 0.22; c.stroke(ch.path);
          c.strokeStyle = "rgba(20, 90, 120, 0.12)"; c.lineWidth = w * 0.7; c.setLineDash(dashB); c.lineDashOffset = ch.d0 - t * 0.15 + 0.07; c.stroke(ch.path);
        }
        c.setLineDash([]);
        if (cam.zoom > 5) {
          c.fillStyle = "#ffffff";
          const n = Math.min(40, Math.ceil(rv.total * 1.5));
          for (let k = 0; k < n; k++) {
            const a = Math.sin(t * 2.2 + k * 2.39); if (a < 0.6) continue;
            const p = sampleTrack(rv, (k * 0.618034) % 1);
            if (p.x < viewBox[0] || p.x > viewBox[2] || p.y < viewBox[1] || p.y > viewBox[3]) continue;
            const off = Math.sin(k * 7.1) * w * 0.3, r = (a - 0.6) * 0.12 + 0.012;
            c.globalAlpha = (a - 0.6) * 2;
            c.beginPath(); c.arc(p.x - Math.sin(p.angle) * off, p.y + Math.cos(p.angle) * off, r, 0, 7); c.fill();
          }
          c.globalAlpha = 1;
        }
      });
    }
    if (selectedSchool) {
      const [x, y] = selectedSchool.point, ph = (t * 0.8) % 1;
      for (const k of [0, 0.5]) {
        const q = (ph + k) % 1, r = (0.25 + q * 1.1) * Math.max(1, 12 / cam.zoom);
        c.strokeStyle = `rgba(255, 214, 126, ${(1 - q) * 0.9})`; c.lineWidth = Math.max(0.03, 2.2 / cam.zoom);
        c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      }
    }
    // trens: a maria-fumaça (vermelha e dourada) e trens de carga nas outras linhas
    for (let i = 0; i < trains.length; i++) {
      const tr = trains[i], track = compiledRail[tr.k]; if (!track) continue;
      const sz = Math.max(0.14, Math.min(2.4, 4.6 / cam.zoom)), head = ((t * tr.v / track.total) + tr.o) % 1;
      const dirSign = tr.v > 0 ? 1 : -1;
      for (let w = tr.cars - 1; w >= 0; w--) {
        const p = sampleTrack(track, head - dirSign * w * (sz * 2.15) / track.total);
        c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
        c.fillStyle = "rgba(10, 14, 18, 0.4)"; c.fillRect(-sz + sz * 0.18, -sz * 0.46 + sz * 0.22, sz * 2, sz * 0.92);
        c.fillStyle = w === 0 ? tr.loco : tr.colors[w % tr.colors.length];
        c.fillRect(-sz, -sz * 0.46, sz * 2, sz * 0.92);
        c.strokeStyle = "rgba(20, 16, 20, 0.6)"; c.lineWidth = sz * 0.14; c.strokeRect(-sz, -sz * 0.46, sz * 2, sz * 0.92);
        if (tr.freight && w > 0) { c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(-sz * 0.8, -sz * 0.3, sz * 1.6, sz * 0.6); }
        c.restore();
        if (w === 0) tr.at = [p.x, p.y];
      }
      if (tr.steam && tr.at) {
        for (let k = 1; k <= 4; k++) {
          const q = (t * 1.1 + k * 0.25) % 1, x = tr.at[0] + UPW[0] * q * sz * 3.2 - Math.cos(t) * 0.1 * sz, y = tr.at[1] + UPW[1] * q * sz * 3.2;
          c.fillStyle = `rgba(250, 248, 242, ${(1 - q) * 0.6})`; c.beginPath(); c.arc(x, y, sz * (0.3 + q * 0.55), 0, 7); c.fill();
        }
      }
    }
    if (cam.zoom > 4) {
      for (const b of boats) {
        const p = sampleTrack(b.tr, b.o + t * b.v);
        const L = Math.max(0.09, 3 / cam.zoom), ang = p.angle + (b.v < 0 ? Math.PI : 0);
        c.save(); c.translate(p.x, p.y); c.rotate(ang);
        c.fillStyle = "rgba(255,255,255,0.55)";
        c.beginPath(); c.moveTo(-L * 2.4, -L * 0.6); c.lineTo(-L * 0.6, 0); c.lineTo(-L * 2.4, L * 0.6); c.closePath(); c.fill();
        c.fillStyle = "#f4efe2"; c.beginPath(); c.moveTo(-L, -L * 0.36); c.lineTo(L * 0.7, -L * 0.36); c.lineTo(L, 0); c.lineTo(L * 0.7, L * 0.36); c.lineTo(-L, L * 0.36); c.closePath(); c.fill();
        c.fillStyle = "#c9553a"; c.fillRect(-L * 0.4, -L * 0.2, L * 0.5, L * 0.4);
        c.restore();
      }
    }
  }

  // vida no céu (em pixels de tela)
  function drawAmbient(c, t, dt) {
    const fitZ = cityFitZoom();
    if (activeDistrict) { c.fillStyle = "rgba(12, 16, 28, 0.17)"; c.fillRect(0, 0, viewW, viewH); }
    // holofotes do cinema
    if (cinema && cam.zoom > fitZ * 2) {
      const [sx, sy] = worldToScreen(cinema.point[0], cinema.point[1]);
      if (sx > -200 && sx < viewW + 200 && sy > -50 && sy < viewH + 300) {
        c.save(); c.globalCompositeOperation = "lighter";
        for (let k = 0; k < 2; k++) {
          const a = -Math.PI / 2 + Math.sin(t * 0.7 + k * 2.1) * 0.55 + (k ? 0.18 : -0.18), len = 260;
          const gr = c.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
          gr.addColorStop(0, "rgba(255, 226, 150, 0.32)"); gr.addColorStop(1, "rgba(255, 226, 150, 0)");
          c.fillStyle = gr; c.beginPath(); c.moveTo(sx, sy - 6);
          c.lineTo(sx + Math.cos(a - 0.07) * len, sy + Math.sin(a - 0.07) * len); c.lineTo(sx + Math.cos(a + 0.07) * len, sy + Math.sin(a + 0.07) * len); c.closePath(); c.fill();
        }
        c.restore();
      }
    }
    // garças brancas voando baixo ao longo dos rios
    if (cam.zoom > 4 && animateMotion) {
      c.save(); c.lineCap = "round";
      for (const g of egrets) {
        const rv = compiledRivers[g.k]; if (!rv) continue;
        const p = sampleTrack(rv, (g.o + t * g.v / rv.total) % 1 + 1);
        const [sx, sy] = worldToScreen(p.x, p.y); if (sx < -40 || sx > viewW + 40 || sy < -40 || sy > viewH + 60) continue;
        for (let b = 0; b < g.n; b++) {
          const bx = sx + (b - (g.n - 1) / 2) * 9 + Math.sin(t + b) * 2, by = sy - 22 - b * 3 + Math.sin(t * 0.8 + b * 2) * 2, flap = Math.sin(t * 3.2 + b * 1.7) * 3;
          c.fillStyle = "rgba(20, 40, 50, 0.18)"; c.beginPath(); c.ellipse(bx + 3, sy + 2 + b, 3.4, 1.2, 0, 0, 7); c.fill();
          c.strokeStyle = "#fbfbf6"; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(bx - 6, by - flap); c.quadraticCurveTo(bx - 2.5, by - 2.5, bx, by); c.quadraticCurveTo(bx + 2.5, by - 2.5, bx + 6, by - flap); c.stroke();
          c.strokeStyle = "#e9b84a"; c.lineWidth = 1; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (g.v > 0 ? 3 : -3), by - 0.6); c.stroke();
        }
      }
      c.restore();
    }
    // borboletas perto da mata, de bem perto
    if (cam.zoom > 15 && animateMotion) {
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        if (!b.alive || b.x < -20 || b.x > viewW + 20 || b.y < -20 || b.y > viewH + 20) Object.assign(b, {x: Math.random() * viewW, y: viewH * (0.25 + Math.random() * 0.7), alive: true, a: Math.random() * 6});
        b.a += (Math.random() - 0.5) * 2.4 * dt; b.x += Math.cos(b.a) * 22 * dt; b.y += Math.sin(b.a) * 14 * dt + Math.sin(t * 6 + i) * 0.4;
        const f = Math.abs(Math.sin(t * 14 + i)) * 0.9 + 0.1;
        c.fillStyle = b.c; c.beginPath(); c.ellipse(b.x - 2 * f, b.y, 2.4 * f, 1.8, -0.4, 0, 7); c.ellipse(b.x + 2 * f, b.y, 2.4 * f, 1.8, 0.4, 0, 7); c.fill();
        c.fillStyle = "#2a2230"; c.fillRect(b.x - 0.4, b.y - 1.4, 0.8, 2.8);
      }
    }
    // "piuí!" da maria-fumaça
    if (trains[0] && trains[0].at && cam.zoom > 5 && animateMotion) {
      if (t > piuiAt + 2.2) piuiAt = t + 9 + Math.random() * 8;
      if (t > piuiAt && t < piuiAt + 2.2) {
        const [sx, sy] = worldToScreen(trains[0].at[0], trains[0].at[1]), q = (t - piuiAt) / 2.2, y = sy - 26 - q * 10;
        if (sx > 0 && sx < viewW && y > 0 && y < viewH) {
          c.globalAlpha = Math.min(1, (1 - q) * 3); c.font = "900 11px Archivo, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
          const w = c.measureText("piuí!").width + 12;
          c.fillStyle = "#fffaf0"; c.beginPath(); c.roundRect(sx - w / 2, y - 9, w, 18, 9); c.fill();
          c.beginPath(); c.moveTo(sx - 3, y + 8); c.lineTo(sx + 2, y + 14); c.lineTo(sx + 4, y + 8); c.fill();
          c.fillStyle = "#a63c2c"; c.fillText("piuí!", sx, y + 0.5); c.globalAlpha = 1;
        }
      }
    }
    // confete com claquetes e estrelas quando uma escola é escolhida
    if (selectedSchool !== lastSelected) {
      lastSelected = selectedSchool;
      if (selectedSchool && animateMotion) {
        const [sx, sy] = worldToScreen(selectedSchool.point[0], selectedSchool.point[1]);
        const cols = ["#f1b84b", "#c42828", "#2f9e9a", "#fffaf0", "#7d5aa6", "#3f78b5"];
        confetti = Array.from({length: 34}, (_, i) => ({x: sx, y: sy - 24, vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 220, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, life: 1.3 + Math.random() * 0.6, c: cols[i % cols.length], kind: i % 7 === 0 ? "clap" : i % 3 === 0 ? "star" : "bit"}));
      }
    }
    if (confetti.length) {
      for (const p of confetti) {
        p.vy += 520 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
        if (p.life <= 0) continue;
        c.save(); c.globalAlpha = Math.min(1, p.life * 1.6); c.translate(p.x, p.y); c.rotate(p.r);
        if (p.kind === "clap") { c.fillStyle = "#1d1d22"; c.fillRect(-5, -3, 10, 7); c.fillStyle = "#fffaf0"; c.fillRect(-5, -5, 10, 2); c.fillStyle = "#1d1d22"; c.fillRect(-3, -5, 2, 2); c.fillRect(1, -5, 2, 2); }
        else if (p.kind === "star") { c.fillStyle = p.c; c.font = "12px sans-serif"; c.textAlign = "center"; c.fillText("✦", 0, 4); }
        else { c.fillStyle = p.c; c.fillRect(-3, -1.5, 6, 3); }
        c.restore();
      }
      confetti = confetti.filter(p => p.life > 0);
    }
    // gavião rodando sobre a Pedra do Gavião
    if (cam.zoom > fitZ * 1.8) {
      const a = t * 0.5, [hx, hy] = worldToScreen(hawk.c[0] + Math.cos(a) * 1.6, hawk.c[1] + Math.sin(a) * 1.6);
      const y = hy - 34, flap = Math.sin(t * 3) * 1.4, s = 0.75;
      c.strokeStyle = "rgba(40, 26, 20, 0.85)"; c.lineWidth = 1.1; c.lineCap = "round";
      c.beginPath(); c.moveTo(hx - 7 * s, y - flap); c.quadraticCurveTo(hx - 3 * s, y - 3, hx, y); c.quadraticCurveTo(hx + 3 * s, y - 3, hx + 7 * s, y - flap); c.stroke();
      c.fillStyle = "rgba(0,0,0,0.13)"; c.beginPath(); c.ellipse(hx + 3, hy - 3, 2.4, 1, 0, 0, 7); c.fill();
    }
    // pássaros
    while (flocks.length < 3) flocks.push(newFlock(true));
    c.strokeStyle = "rgba(35, 30, 40, 0.7)"; c.lineWidth = 0.9; c.lineCap = "round";
    for (let i = 0; i < flocks.length; i++) {
      const f = flocks[i];
      const sp = f.v * 22 / cam.zoom;          // ~22 px/s na tela
      f.x += Math.cos(f.dir) * sp * dt; f.y += Math.sin(f.dir) * sp * dt; f.dir += Math.sin(t * 0.3 + i) * 0.002;
      const [fx, fy] = worldToScreen(f.x, f.y);
      if (fx < -300 || fx > viewW + 300 || fy < -300 || fy > viewH + 300) { flocks[i] = newFlock(false); continue; }
      const cs = Math.cos(f.dir), sn = Math.sin(f.dir), unit = 7;
      c.beginPath();
      for (const [bx, by, ph] of f.birds) {
        const x = fx + (bx * cs - by * sn) * unit, y = fy + (bx * sn + by * cs) * unit * 0.6 - 30;
        const w = Math.sin(t * 4.5 + ph) * 1.3;
        c.moveTo(x - 2.2, y - w); c.quadraticCurveTo(x - 1.1, y - 1.1, x, y); c.quadraticCurveTo(x + 1.1, y - 1.1, x + 2.2, y - w);
      }
      c.stroke();
    }
    // nomes dos municípios vizinhos, discretos
    {
      c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "800 10.5px Archivo, system-ui, sans-serif";
      if ("letterSpacing" in c) c.letterSpacing = "1.6px";
      for (const nb of schoolMapData.region.cities) {
        const [sx, sy] = worldToScreen(nb.label[0], nb.label[1]);
        if (sx < -80 || sx > viewW + 80 || sy < -20 || sy > viewH + 20 || hitTestDistrictIso(nb.label[0], nb.label[1])) continue;
        const txt = nb.name.toUpperCase();
        c.lineWidth = 3; c.strokeStyle = "rgba(40, 56, 44, 0.55)"; c.strokeText(txt, sx, sy);
        c.fillStyle = "rgba(255, 252, 240, 0.5)"; c.fillText(txt, sx, sy);
      }
      c.restore();
    }
    // nuvens (de longe aparecem inteiras; de perto ficam translúcidas e somem)
    const fade = Math.max(0, Math.min(1, (fitZ * 5 - cam.zoom) / (fitZ * 3)));
    // primeiro as sombras (no chão, sob cada nuvem, levemente para o lado oposto ao sol)
    if (fade > 0.01) for (const cl of sky) {
      if (cl.frame) continue;
      const [sx, sy] = worldToScreen(cl.x, cl.y);
      const w = cl.size * cam.zoom * 1.4, h = w * 0.53;
      if (sx + w < 0 || sx - w > viewW || sy + h < 0 || sy - h > viewH) continue;
      const off = Math.max(10, cl.alt * cam.zoom * 0.35);
      c.globalAlpha = fade * 0.55;
      c.drawImage(cloudShadows[cl.spr], sx - w * 0.47 + off * 0.6, sy - h * 0.25 + off * 0.5, w * 0.95, h * 0.7);
    }
    for (const cl of sky) {
      if (!cl.frame) { cl.x += 0.25 * cl.v * dt; if (cl.x > cityBbox[2] + 60) cl.x = cityBbox[0] - 60; }
      else cl.x += Math.sin(t * 0.05 + cl.size) * 0.02;
      const f2 = cl.frame ? Math.max(0, Math.min(1, (fitZ * 3 - cam.zoom) / (fitZ * 1.6))) : fade;
      if (f2 <= 0.01) continue;
      const [sx, sy] = worldToScreen(cl.x, cl.y);
      const w = cl.size * cam.zoom * 1.4, h = w * 0.53, y = sy - cl.alt * cam.zoom * 0.5;
      if (sx + w < 0 || sx - w > viewW || y + h < 0 || y - h > viewH) continue;
      c.globalAlpha = f2 * (cl.frame ? 0.97 : cl.size > 40 ? 0.8 : 0.74);
      c.drawImage(cloudSprites[cl.spr], sx - w / 2, y - h / 2, w, h);
    }
    c.globalAlpha = 1;
    placeCurios();
  }

  // ---------- título do distrito em foco (sobre o mapa, num canto livre) ----------
  const focusEl = section.querySelector("#map-focus");
  let focusKey = "";
  function updateFocusTitle(preview) {
    if (!focusEl) return;
    const d = activeDistrict || preview || null;
    const list = schoolsIn(d, true), shorts = list.reduce((n, s) => n + entries(s).length, 0);
    const name = d ? (d.id === "barradopirai" ? t("mapFocusSede") : d.name) : "Barra do Piraí";
    const kicker = (activeDistrict ? t("mapFocusDistrict") : preview ? t("mapFocusHover") : t("mapFocusCity")) + (d && d.id === "barradopirai" ? " · " + t("mapFocusSedeSub") : "");
    const stats = plural(list.length, "schoolSingular", "schoolPlural") + " · " + plural(shorts, "shortSingular", "shortPlural");
    const key = currentLang + kicker + name + stats;
    if (key === focusKey) return;
    focusKey = key;
    const step = delta => { const n = districts.length, i = activeDistrict ? districts.indexOf(activeDistrict) : (delta > 0 ? -1 : 0); return districts[(i + delta + n) % n]; };
    const prev = step(-1), next = step(1), dn = x => x.id === "barradopirai" ? t("mapFocusSede") : x.name;
    focusEl.innerHTML = `<span class="map-focus-kicker"></span><strong class="map-focus-name"></strong><span class="map-focus-stats"></span>
      <span class="map-focus-row"><span class="map-focus-nav"><button type="button" data-step="-1" aria-label="${t("mapPrevDistrict")}: ${dn(prev)}" title="${dn(prev)}">‹</button><button type="button" data-step="1" aria-label="${t("mapNextDistrict")}: ${dn(next)}" title="${dn(next)}">›</button></span>${activeDistrict ? `<button type="button" class="map-focus-back">${t("mapFocusBack")}</button>` : ""}</span>`;
    focusEl.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); focusDistrict(step(+b.dataset.step)); }));
    focusEl.querySelector(".map-focus-kicker").textContent = kicker;
    focusEl.querySelector(".map-focus-name").textContent = name;
    focusEl.querySelector(".map-focus-stats").textContent = stats;
    const back = focusEl.querySelector(".map-focus-back");
    if (back) back.addEventListener("click", ev => { ev.stopPropagation(); focusDistrict(null); });
    focusEl.classList.remove("is-in"); void focusEl.offsetWidth; focusEl.classList.add("is-in");
  }
  // sair do distrito afastando: solta o distrito sem pular a câmera (ela desliza para o município inteiro)
  function releaseDistrict() {
    cancelDistrictPan();
    activeDistrict = null; selectedSchool = null; spiderKey = null;
    hideTooltip(); updateUI();
  }
  // duplo clique aproxima no ponto; teclado: setas movem, + e - aproximam, Esc sai
  stage.addEventListener("dblclick", ev => {
    if (ev.target.closest("button, .map-district-nav, .map-discovery")) return;
    cancelDistrictPan();
    const r = stage.getBoundingClientRect(), [wx, wy] = screenToWorld(ev.clientX - r.left, ev.clientY - r.top);
    targetCam = {cx: wx, cy: wy, zoom: Math.min(34, targetCam.zoom * 2)};
  });
  stage.addEventListener("keydown", ev => {
    const stepPx = 90, [dx, dy] = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[ev.key] || [0, 0];
    if (dx || dy) {
      const [ux, uy] = unproj(dx * stepPx / targetCam.zoom, dy * stepPx / targetCam.zoom);
      targetCam.cx += ux; targetCam.cy += uy; noteDistrictPan(); ev.preventDefault();
    } else if (ev.key === "]" || ev.key === "PageDown" || ev.key === "[" || ev.key === "PageUp") {
      const d = ev.key === "]" || ev.key === "PageDown" ? 1 : -1, n = districts.length, i = activeDistrict ? districts.indexOf(activeDistrict) : (d > 0 ? -1 : 0);
      focusDistrict(districts[(i + d + n) % n]); ev.preventDefault();
    } else if (ev.key === "+" || ev.key === "=") {
      cancelDistrictPan();
      targetCam.zoom = Math.min(34, targetCam.zoom * 1.45); ev.preventDefault();
    } else if (ev.key === "-" || ev.key === "_") {
      cancelDistrictPan();
      targetCam.zoom = targetCam.zoom / 1.45;
      if (!touchControls.matches && !sheetMode() && activeDistrict && targetCam.zoom < cityFitZoom() * 1.6) releaseDistrict();
      ev.preventDefault();
    }
  });

  let followDistrictUntil = -Infinity, lastDistrictCheck = -Infinity;
  function noteDistrictPan() { followDistrictUntil = performance.now() + 300; }
  function cancelDistrictPan() { followDistrictUntil = -Infinity; }
  function maybeSwitchDistrict(now) {
    if (!activeDistrict || now > followDistrictUntil || now - lastDistrictCheck < 80) return;
    lastDistrictCheck = now;
    const district = hitTestDistrictIso(cam.cx, cam.cy);
    if (!district || district === activeDistrict) return;

    // Só muda quando o centro está alguns pixels dentro da nova região.
    const margin = 10;
    const inside = [[-margin, 0], [margin, 0], [0, -margin], [0, margin]].every(([dx, dy]) =>
      hitTestDistrictIso(...screenToWorld(viewW / 2 + dx, viewH / 2 + dy)) === district);
    if (!inside) return;

    activeDistrict = district;
    if (!sheetMode()) selectedSchool = null;
    highlightedSchool = hoveredDistrict = null;
    spiderKey = null;
    hideTooltip();
    updateUI();
  }

  // no celular (painel embaixo do mapa): ao tocar numa escola no mapa, a página desce até a lista de filmes
  const stackedLayout = matchMedia("(max-width: 960px)");
  function revealFilms() {
    if (!stackedLayout.matches || sheetMode()) return;
    setTimeout(() => {
      const target = section.querySelector(".schools-map-selection") || section.querySelector(".schools-map-panel");
      if (!target) return;
      const top = target.getBoundingClientRect().top + scrollY - 84;
      window.scrollTo({top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    }, 420);
  }
  // e um atalho para voltar ao mapa
  {
    const panelEl = section.querySelector(".schools-map-panel");
    if (panelEl && !panelEl.querySelector(".map-back-to-map")) {
      const bt = element("button");
      bt.type = "button"; bt.className = "map-back-to-map"; bt.textContent = t("mapBackToMap");
      bt.addEventListener("click", () => { const top = stage.getBoundingClientRect().top + scrollY - 76; window.scrollTo({top, behavior: "smooth"}); });
      panelEl.prepend(bt);
      window.__festcineBackLabel = () => { bt.textContent = t("mapBackToMap"); };
    }
  }

  // No mapa embutido, um dedo rola a página e dois dedos exploram o mapa.
  const touchControls = matchMedia("(any-pointer: coarse)");
  const hintEl = element("div"); hintEl.className = "map-touch-hint"; stage.append(hintEl);
  const controls = section.querySelector(".map-floating-controls");
  const fullButton = element("button"); fullButton.type = "button"; fullButton.className = "map-btn-full";
  controls.prepend(fullButton);
  const cityButton = element("button"); cityButton.type = "button"; cityButton.className = "map-city-button";
  controls.prepend(cityButton);
  cityButton.addEventListener("click", () => {
    hoveredDistrict = null;
    focusDistrict(null);
    setSheet("map");
  });
  const immersive = () => stage.classList.contains("is-immersive");
  function updateTouchControls() {
    const on = immersive();
    hintEl.textContent = t(on ? "mapTouchFullHint" : "mapTouchHint");
    const fullLabel = t(on ? "mapExitFull" : "mapEnterFull");
    fullButton.textContent = sheetMode() ? (on ? "×" : "⤢") : fullLabel;
    fullButton.setAttribute("aria-label", fullLabel);
    fullButton.title = fullLabel;
    cityButton.textContent = t("mapCityButton");
    cityButton.setAttribute("aria-label", t("mapCityOverview"));
    fullButton.setAttribute("aria-pressed", String(on));
  }
  function setImmersive(on) {
    if (on === immersive()) return;
    cancelDistrictPan();
    stage.classList.toggle("is-immersive", on);
    document.body.classList.toggle("map-immersive", on);
    placeExploreActions();
    setSheet("map");
    updateTouchControls();
  }
  fullButton.addEventListener("click", () => setImmersive(!immersive()));
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape") return;
    if (sheetMode() && (stage.contains(ev.target) || exploreActions.contains(ev.target)) && (sheetState !== "map" || selectedSchool)) {
      ev.stopImmediatePropagation();
      if (sheetState !== "map") returnToMap();
      else dismissDiscovery();
    } else if (immersive()) {
      ev.stopImmediatePropagation();
      setImmersive(false);
    }
  }, true);
  touchControls.addEventListener("change", () => { if (!touchControls.matches) setImmersive(false); });

  function handleMapTap(sx, sy) {
    const dismissed = sheetMode() && Boolean(selectedSchool);
    if (dismissed) dismissDiscovery(false);
    if (spiderKey) { spiderKey = null; lastPinRenderKey = ""; syncOverlayPins(true); return true; }
    if (dismissed || showMobileSchools()) return dismissed;
    const [wx, wy] = screenToWorld(sx, sy), hit = hitTestDistrict(wx, wy);
    if (!hit || hit === activeDistrict) return false;
    focusDistrict(hit);
    return true;
  }
  stage.addEventListener("click", ev => {
    if (sheetMode() && selectedSchool && ev.target.closest(".tb-landmark, .tb-cluster")) dismissDiscovery(false);
  }, true);
  let touchStart = null, pinch = null;
  const local = touch => { const r = stage.getBoundingClientRect(); return [touch.clientX - r.left, touch.clientY - r.top]; };
  function touchPair(touches) {
    const [ax, ay] = local(touches[0]), [bx, by] = local(touches[1]);
    return {x: (ax + bx) / 2, y: (ay + by) / 2, distance: Math.hypot(ax - bx, ay - by)};
  }
  function moveTouchCamera(x, y, zoom, [wx, wy]) {
    const [dx, dy] = unproj((x - viewW / 2) / zoom, (y - viewH / 2) / zoom);
    Object.assign(cam, constrainCam({cx: wx - dx, cy: wy - dy, zoom}));
    Object.assign(targetCam, cam);
    hideTooltip();
  }
  stage.addEventListener("touchstart", ev => {
    cancelDistrictPan();
    touchStart = null; pinch = null;
    if (ev.touches.length === 2 && Array.from(ev.touches).every(touch =>
      stage.contains(touch.target) && !touch.target.closest(".map-sheet, .map-floating-controls, .map-district-nav, .map-discovery"))) {
      const {x, y, distance} = touchPair(ev.touches);
      pinch = {x, y, distance: Math.max(1, distance), zoom: cam.zoom, point: screenToWorld(x, y), zooming: false};
      if (ev.cancelable) ev.preventDefault();
    } else if (ev.touches.length === 1 && !ev.target.closest("button, a, .map-district-nav, .map-discovery")) {
      const [x, y] = local(ev.touches[0]);
      touchStart = {x, y, point: screenToWorld(x, y), time: performance.now(), moved: false};
    }
  }, {passive: false});
  stage.addEventListener("touchmove", ev => {
    if (!ev.cancelable) { cancelDistrictPan(); touchStart = null; pinch = null; return; }
    if (pinch && ev.touches.length === 2) {
      ev.preventDefault();
      const {x, y, distance} = touchPair(ev.touches);
      const zoom = Math.max(cityFitZoom() * 0.97, Math.min(34, pinch.zoom * distance / pinch.distance));
      moveTouchCamera(x, y, zoom, pinch.point);
      if (Math.abs(distance - pinch.distance) > Math.max(6, pinch.distance * 0.08)) pinch.zooming = true;
      if (pinch.zooming) cancelDistrictPan();
      else if (Math.hypot(x - pinch.x, y - pinch.y) > 12) noteDistrictPan();
    } else if (touchStart && ev.touches.length === 1) {
      const [x, y] = local(ev.touches[0]);
      if (Math.hypot(x - touchStart.x, y - touchStart.y) > 8) touchStart.moved = true;
      if (touchStart.moved && immersive()) {
        ev.preventDefault();
        moveTouchCamera(x, y, cam.zoom, touchStart.point);
        noteDistrictPan();
      }
    }
  }, {passive: false});
  stage.addEventListener("touchend", ev => {
    if (touchStart && ev.cancelable) {
      const {x, y, time, moved} = touchStart;
      if ((moved && immersive()) || (!moved && performance.now() - time < 350 && handleMapTap(x, y))) ev.preventDefault();
    }
    touchStart = null; pinch = null;
  }, {passive: false});
  stage.addEventListener("touchcancel", () => { cancelDistrictPan(); touchStart = null; pinch = null; });

  // ---------- com uma escola aberta: ‹ anterior · próxima › e ✕ sair, no topo do mapa ----------
  const schoolNav = element("div"); schoolNav.className = "map-schoolnav"; stage.append(schoolNav);
  let schoolNavKey = "";
  function closeSchool() { selectedSchool = null; spiderKey = null; hideTooltip(); renderPanel(); lastPinRenderKey = ""; }
  function updateSchoolNav() {
    const sc = selectedSchool, list = sc && activeDistrict ? schoolsIn(activeDistrict, true) : [], i = sc ? list.indexOf(sc) : -1;
    const key = i >= 0 ? currentLang + "|" + sc.name + "|" + list.length : "";
    if (key === schoolNavKey) return;
    schoolNavKey = key;
    schoolNav.classList.toggle("is-on", !!key);
    if (!key) return;
    const n = list.length, go = d => () => { selectSchool(list[(i + d + n) % n]); revealFilms(); };
    schoolNav.innerHTML = `${n > 1 ? `<button type="button" class="sn-step" data-d="-1" aria-label="${t("mapPrevSchool")}" title="${t("mapPrevSchool")}">‹</button>` : ""}<span class="sn-name"><b>${i + 1}/${n}</b> <span></span></span>${n > 1 ? `<button type="button" class="sn-step" data-d="1" aria-label="${t("mapNextSchool")}" title="${t("mapNextSchool")}">›</button>` : ""}<button type="button" class="sn-x" aria-label="${t("mapCloseSchool")}" title="${t("mapCloseSchool")}">✕</button>`;
    schoolNav.querySelector(".sn-name span").textContent = shortName(sc);
    schoolNav.querySelectorAll(".sn-step").forEach(b => b.addEventListener("click", ev => { ev.stopPropagation(); go(+b.dataset.d)(); }));
    schoolNav.querySelector(".sn-x").addEventListener("click", ev => { ev.stopPropagation(); closeSchool(); });
  }
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || !selectedSchool || stage.classList.contains("is-immersive") || (ev.target.closest && ev.target.closest("input,select,textarea"))) return;
    closeSchool();
  });
  const sheetMQ = matchMedia("(max-width: 640px)");
  const sheetPanel = section.querySelector(".schools-map-panel"), sheetHome = sheetPanel.parentNode;
  const filters = section.querySelector(".schools-map-filters"), filtersHome = filters.parentNode;
  const panelControls = sheetPanel.querySelector(".schools-map-panel-controls");
  let sheetHead = null, districtNav = null, findSchoolButton = null, exploreActions = null, discovery = null;
  let sheetState = "map", sheetKey = "", panelOpener = null;
  function sheetMode() { return sheetPanel.parentNode === stage; }
  function showMobileSchools() {
    return sheetMode() && (Boolean(activeDistrict) || cam.zoom >= cityFitZoom() * 1.65);
  }
  function placeExploreActions() {
    if (sheetMode()) (immersive() ? stage : stage.parentNode).append(exploreActions);
  }
  function setSheet(view) {
    if (!sheetMode()) return;
    if (view !== "map") cancelDistrictPan();
    sheetState = view;
    stage.dataset.sheet = view;
    pinsLayer.inert = curiosLayer.inert = view !== "map";
    sheetPanel.scrollTop = 0;
    renderPanel();
    syncSheet();
  }
  function openMapPanel(view, opener) {
    panelOpener = opener;
    setSheet(view);
    sheetHead.querySelector(".map-panel-back").focus({preventScroll: true});
  }
  function returnToMap() {
    setSheet("map");
    const trigger = panelOpener?.getClientRects().length ? panelOpener : findSchoolButton;
    trigger.focus({preventScroll: true});
    panelOpener = null;
  }
  function dName(d) { return d.id === "barradopirai" ? t("mapFocusSede") : d.name; }
  function flyTo(pt, zoom) { targetCam = {cx: pt[0], cy: pt[1], zoom}; }
  function fitSheetDistrict(district) {
    const schools = schoolsIn(district, true, true);
    const baseZoom = cityFitZoom();
    if (!schools.length) {
      flyTo(district.anchor, baseZoom * 1.6);
      return;
    }
    const points = schools.map(s => proj(...s.point));
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const mapHeight = Math.max(100, viewH - 160); // espaço entre a barra de distritos e a gaveta
    const zoom = Math.max(baseZoom, Math.min(12, viewW * 0.76 / Math.max(right - left, 24), mapHeight * 0.78 / Math.max(bottom - top, 18)));
    flyTo(unproj((left + right) / 2, (top + bottom) / 2 + 28 / zoom), zoom);
  }
  function dismissDiscovery(restoreFocus = true) {
    const previous = selectedSchool;
    selectedSchool = null;
    lastPinRenderKey = "";
    syncSheet();
    if (!restoreFocus) return;
    const pin = [...pinsLayer.querySelectorAll(".tb-pin")].find(button => button.getAttribute("aria-label") === previous?.name);
    (pin || findSchoolButton).focus({preventScroll: true});
  }
  function chooseSchool(school, shouldFly = true) {
    if (!sheetMode()) { selectSchool(school, shouldFly); return; }
    if (shouldFly) {
      selectSchool(school);
      setSheet("map");
    } else {
      selectedSchool = school;
      lastPinRenderKey = "";
      syncSheet();
    }
  }
  function adjacentSheetDistrict(delta) {
    const index = activeDistrict ? districts.indexOf(activeDistrict) : (delta > 0 ? -1 : 0);
    const count = districts.length;
    return districts[(index + delta + count) % count];
  }
  function stepSheetDistrict(delta) {
    const district = adjacentSheetDistrict(delta);
    if (!district) return;
    focusDistrict(district);
    syncSheet();
  }
  function updateMapStep(button, destination, label, name) {
    button.setAttribute("aria-disabled", String(!destination));
    button.setAttribute("aria-label", t(label) + (destination ? " · " + name(destination) : ""));
  }
  function updateDistrictNav() {
    const index = districts.indexOf(activeDistrict);
    const title = districtNav.querySelector(".md-title");
    const count = districtNav.querySelector(".md-count");
    districtNav.setAttribute("aria-label", t("mapBarDistricts"));
    title.textContent = activeDistrict ? dName(activeDistrict) : "Barra do Piraí";
    count.textContent = activeDistrict
      ? t("mapDistrictSingular") + " " + (index + 1) + "/" + districts.length
      : districts.length + " " + t("mapBarDistricts");
    updateMapStep(districtNav.querySelector(".md-prev"), adjacentSheetDistrict(-1), "mapPrevDistrict", dName);
    updateMapStep(districtNav.querySelector(".md-next"), adjacentSheetDistrict(1), "mapNextDistrict", dName);
  }
  function syncSheet() {
    if (!sheetMode()) return;
    const school = selectedSchool;
    const key = [currentLang, activeDistrict?.id, school?.name, sheetState].join("|");
    if (key === sheetKey) return;
    sheetKey = key;
    updateDistrictNav();
    findSchoolButton.title = t("mapFindSchool");
    findSchoolButton.setAttribute("aria-label", findSchoolButton.title);
    discovery.hidden = !school;
    if (school) {
      const films = school.films;
      const featured = films.find(film => film.awards?.length) || films[0];
      discovery.querySelector(".discovery-school").textContent = school.name;
      discovery.querySelector(".discovery-count").textContent = plural(films.length, "shortSingular", "shortPlural");
      const feature = discovery.querySelector(".discovery-feature");
      feature.textContent = featured?.title || "";
      feature.title = featured?.title || "";
      feature.setAttribute("aria-label", t("mapFeaturedFilm") + " · " + feature.textContent);
    }
    discovery.querySelector(".discovery-close").setAttribute("aria-label", t("mapCloseSchool"));
    discovery.querySelector(".discovery-films").textContent = t("mapViewFilms");
    sheetHead.querySelector(".map-panel-title").textContent = t(sheetState === "films" ? "mapSchoolFilms" : "mapFindSchool");
    sheetHead.querySelector(".map-panel-back").textContent = t("mapBackToMap").replace(/^↑\s*/, "");
  }
  function applySheetMode() {
    if (sheetMQ.matches === sheetMode()) return;
    if (sheetMQ.matches) {
      if (!sheetHead) {
        districtNav = element("nav");
        districtNav.className = "map-district-nav";
        districtNav.innerHTML = '<button type="button" class="md-arrow md-prev">‹</button><span class="md-context" aria-live="polite" aria-atomic="true"><b class="md-title"></b><span class="md-count"></span></span><button type="button" class="md-arrow md-next">›</button>';
        districtNav.querySelector(".md-prev").addEventListener("click", () => stepSheetDistrict(-1));
        districtNav.querySelector(".md-next").addEventListener("click", () => stepSheetDistrict(1));
        findSchoolButton = element("button");
        findSchoolButton.type = "button";
        findSchoolButton.className = "map-find-school";
        findSchoolButton.append(searchInput.previousElementSibling.cloneNode(true));
        findSchoolButton.addEventListener("click", () => openMapPanel("directory", findSchoolButton));
        districtNav.append(findSchoolButton);

        exploreActions = element("div");
        exploreActions.className = "map-explore-actions";
        exploreActions.innerHTML = '<section class="map-discovery" hidden><div class="discovery-meta" aria-live="polite"><b class="discovery-school"></b><div class="discovery-preview"><span class="discovery-count"></span><strong class="discovery-feature"></strong></div></div><button type="button" class="discovery-films"></button><button type="button" class="discovery-close">×</button></section>';
        discovery = exploreActions.querySelector(".map-discovery");
        discovery.querySelector(".discovery-close").addEventListener("click", () => dismissDiscovery());
        discovery.querySelector(".discovery-films").addEventListener("click", ev => openMapPanel("films", ev.currentTarget));

        sheetHead = element("div");
        sheetHead.className = "sheet-head";
        sheetHead.innerHTML = '<strong class="map-panel-title"></strong><button type="button" class="map-panel-back"></button>';
        sheetHead.querySelector(".map-panel-back").addEventListener("click", returnToMap);
        ["touchstart", "touchmove", "touchend", "touchcancel", "pointerdown", "pointermove", "pointerup", "wheel", "dblclick", "keydown"].forEach(type =>
          sheetPanel.addEventListener(type, ev => ev.stopPropagation(), {passive: true}));
      }
      panelControls.append(filters);
      sheetPanel.prepend(sheetHead);
      sheetPanel.classList.add("map-sheet");
      stage.prepend(districtNav);
      stage.append(sheetPanel);
      stage.classList.add("has-sheet");
      placeExploreActions();
      sheetKey = "";
      setSheet("map");
    } else {
      filtersHome.append(filters);
      sheetPanel.classList.remove("map-sheet");
      stage.classList.remove("has-sheet");
      delete stage.dataset.sheet;
      pinsLayer.inert = curiosLayer.inert = false;
      sheetHead.remove();
      districtNav.remove();
      exploreActions.remove();
      sheetHome.append(sheetPanel);
      renderPanel();
    }
    updateTouchControls();
    lastPinRenderKey = "";
  }
  sheetMQ.addEventListener ? sheetMQ.addEventListener("change", applySheetMode) : sheetMQ.addListener(applySheetMode);
  setTimeout(applySheetMode, 0); // depois que o mapa terminar de montar
  // botão de enquadrar com ícone de mira (não parece mais "tela cheia")
  { const fit = section.querySelector("#map-btn-fit"); if (fit) fit.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg>'; }
