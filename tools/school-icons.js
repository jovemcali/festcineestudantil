
  // === MINIATURAS INDIVIDUAIS (a partir de fotos das fachadas) ===
  // Mesma projeção do mapa: fachada de frente (sul) e o telhado visto de cima logo acima dela.
  // Cada uma: viewBox 0 0 56 48, base clara no chão e, se premiada, bandeirinha dourada.
  const flagAt = (x, y) => `<path d="M${x} ${y}v-9" stroke="#3a2a22" stroke-width="1.1"/><path d="M${x} ${y - 9}l6 2.4-6 2.4z" fill="#f2b632"/><circle cx="${x + 10}" cy="${y - 6}" r="2.6" fill="#ffd45e" stroke="#8a5a00" stroke-width=".8"/>`;
  const base = (ring, rx = 26, cy = 41.5) => `<ellipse cx="28" cy="${cy}" rx="${rx}" ry="6" fill="#fffaf0" stroke="${ring}" stroke-width="2.4"/>`;
  const rowWin = (x0, x1, y, h, n, fill, frame = "#ffffff") => { let o = ""; const gap = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * gap + gap * 0.16, w = gap * 0.68; o += `<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="${h}" fill="${fill}" stroke="${frame}" stroke-width=".5"/>`; } return o; };
  const SCHOOL_ICONS = {
    // APAE (Vila Suíça): dois andares azul-claro, bloco central branco com sacada, faixa de azulejos azul-marinho e balaustrada
    "APAE": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#5d8fd0")}
      <rect x="5" y="14" width="46" height="6" fill="#cfd3d8"/><path d="M5 15.5h46M5 17h46M5 18.5h46" stroke="#b3b8bf" stroke-width=".4"/>
      <rect x="5" y="20" width="46" height="20" fill="#a8c8ee"/><rect x="20" y="20" width="16" height="13" fill="#f4f5f7"/>
      ${rowWin(7, 19, 22.5, 4, 2, "#6e8196")}${rowWin(37, 50, 22.5, 4, 2, "#6e8196")}${rowWin(7, 19, 29, 3.5, 2, "#6e8196")}${rowWin(37, 50, 29, 3.5, 2, "#6e8196")}
      <rect x="22" y="22" width="12" height="3.4" fill="#59697d"/><path d="M21 27.4h14" stroke="#fff" stroke-width="1"/><path d="M22 27.4v2.6M24.5 27.4v2.6M27 27.4v2.6M29.5 27.4v2.6M32 27.4v2.6M34.5 27.4v2.6" stroke="#fff" stroke-width=".6"/>
      <rect x="21.5" y="30.4" width="13" height="2.2" fill="#e6ebf2"/><rect x="22.4" y="30.7" width="6" height="1.6" fill="#24357a"/><rect x="26" y="32.6" width="4" height="3.4" fill="#3a4250"/>
      <rect x="5" y="36" width="46" height="4" fill="#24357a"/><path d="M5 38h46M9 36v4M13 36v4M17 36v4M21 36v4M25 36v4M29 36v4M33 36v4M37 36v4M41 36v4M45 36v4M49 36v4" stroke="#6f86c8" stroke-width=".3"/>
      <path d="M30 35.6h21" stroke="#fff" stroke-width="1"/><path d="M31 35.6v-2M33 35.6v-2M35 35.6v-2M37 35.6v-2M39 35.6v-2M41 35.6v-2M43 35.6v-2M45 35.6v-2M47 35.6v-2M49 35.6v-2" stroke="#fff" stroke-width=".7"/><path d="M30 33.6h21" stroke="#fff" stroke-width=".7"/>
      ${award ? flagAt(14, 14) : ""}</svg>`,
    // Barão do Rio Bonito: três andares, estrutura de concreto bege com painéis de tijolo e janelas; muro marrom na frente
    "Colégio Estadual Barão do Rio Bonito": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#b8553f")}
      <rect x="5" y="8" width="46" height="6" fill="#d8d4cc"/><rect x="5" y="14" width="46" height="25" fill="#e9dcc4"/>
      ${[0, 1, 2].map(f => { const y = 15 + f * 7.6; let o = ""; for (let i = 0; i < 6; i++) { const x = 6.2 + i * 7.4; o += `<rect x="${x}" y="${y}" width="6" height="3.4" fill="#5f6f7c" stroke="#fff" stroke-width=".4"/><rect x="${x}" y="${y + 3.6}" width="6" height="3" fill="#b6543d"/><path d="M${x} ${y + 4.6}h6M${x} ${y + 5.6}h6" stroke="#8f3f2d" stroke-width=".25"/>`; } return o; }).join("")}
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${5.6 + i * 7.4}" y="14" width=".9" height="25" fill="#d9c8a8"/>`).join("")}
      <rect x="5" y="35" width="46" height="5" fill="#6e4a3a"/><path d="M7 36h9v3H7zM18 36h9v3h-9zM29 36h9v3h-9zM40 36h9v3h-9z" fill="#8f9aa3"/><rect x="21" y="32" width="10" height="3.6" fill="#5a4a40"/>
      ${award ? flagAt(40, 8) : ""}</svg>`,
    // Dr. Álvaro Rocha: térreo comprido amarelo-claro, janelas gradeadas e o nome na fachada
    "Colégio Estadual Dr. Álvaro Rocha": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#d8b64a")}
      <rect x="4" y="22" width="48" height="5" fill="#e2d5b4"/><rect x="4" y="27" width="48" height="12" fill="#f3e6b0"/><rect x="4" y="27" width="48" height="2.6" fill="#ebdba0"/>
      <path d="M14 28.3h18" stroke="#4d4a42" stroke-width="1" stroke-dasharray="1.6 .6"/>
      ${rowWin(5, 51, 31, 4.6, 6, "#7d8b95")}<path d="M5 33.3h46" stroke="#e9eef0" stroke-width=".3"/>
      <rect x="26" y="31" width="4" height="8" fill="#6f7d86"/><rect x="4" y="38" width="48" height="2" fill="#d9caa0"/>
      ${award ? flagAt(44, 22) : ""}</svg>`,
    // Joaquim de Macedo: art déco creme com frisos azuis e torres arredondadas ladeando a entrada
    "Colégio Estadual Joaquim de Macedo": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2d4f8f")}
      <rect x="4" y="15" width="48" height="5" fill="#b0563a"/><rect x="4" y="20" width="48" height="20" fill="#f1e1a6"/>
      ${rowWin(5, 16, 22, 4, 2, "#55657a", "#2d4f8f")}${rowWin(40, 51, 22, 4, 2, "#55657a", "#2d4f8f")}${rowWin(5, 16, 30, 4, 2, "#55657a", "#2d4f8f")}${rowWin(40, 51, 30, 4, 2, "#55657a", "#2d4f8f")}
      <rect x="16" y="17.5" width="8" height="22.5" rx="3.5" fill="#f6e8b4"/><rect x="32" y="17.5" width="8" height="22.5" rx="3.5" fill="#f6e8b4"/>
      <rect x="16" y="17.5" width="3" height="22.5" fill="#e3cf8c" opacity=".7"/><rect x="37" y="17.5" width="3" height="22.5" fill="#e3cf8c" opacity=".7"/>
      <path d="M16 21h8M16 24h8M16 34h8M32 21h8M32 24h8M32 34h8" stroke="#2d4f8f" stroke-width=".8"/><rect x="33" y="26" width="6" height="6" fill="#3e4f68"/>
      <rect x="24" y="22" width="8" height="2" fill="#2d4f8f"/><rect x="24" y="27" width="8" height="13" fill="#3a3f4a"/><path d="M25 27v13M27 27v13M29 27v13M31 27v13" stroke="#2d4f8f" stroke-width=".6"/>
      <rect x="4" y="38" width="48" height="2" fill="#8fa6cf"/>
      ${award ? flagAt(12, 15) : ""}</svg>`,
    // Nilo Peçanha: pavilhão baixo azul com azulejo branco embaixo e o letreiro azul "C.E." na frente
    "Colégio Estadual Nilo Peçanha": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2348b8")}
      <rect x="4" y="20" width="48" height="5" fill="#d9dde3"/><path d="M4 21.5h48M4 23h48" stroke="#c3c9d1" stroke-width=".4"/>
      <rect x="4" y="25" width="48" height="10" fill="#2a50c0"/>${rowWin(5, 30, 27, 3.4, 4, "#c9d7f2", "#ffffff")}
      <rect x="4" y="35" width="48" height="4" fill="#f5f7fa"/><path d="M4 37h48M8 35v4M12 35v4M16 35v4M20 35v4M24 35v4M28 35v4M32 35v4M36 35v4M40 35v4M44 35v4M48 35v4" stroke="#cfd6df" stroke-width=".3"/>
      <rect x="31" y="22" width="20" height="13" fill="#1f45c4"/><path d="M33.5 25.5h4M39.5 25.5h4M33 28.5h16" stroke="#fff" stroke-width="1.2"/><rect x="35" y="30" width="8" height="5" fill="#e9dcc0" stroke="#fff" stroke-width=".5"/>
      <rect x="31" y="35" width="20" height="5" fill="#f5f7fa"/><path d="M31 37.5h20M34 35v5M37 35v5M40 35v5M43 35v5M46 35v5M49 35v5" stroke="#cfd6df" stroke-width=".3"/>
      ${award ? flagAt(14, 20) : ""}</svg>`,
    // Conde Modesto Leal: prédio baixo creme, grade azul na frente e a quadra coberta de estrutura azul
    "Escola Municipal Conde Modesto Leal": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#3f6fc0")}
      <path d="M3 20 15 13 27 20z" fill="#5b86cf"/><path d="M3 20 15 13 27 20" fill="none" stroke="#2f5aa8" stroke-width="1"/><path d="M7 18l8-4.6 8 4.6" fill="none" stroke="#9cb8e6" stroke-width=".5"/>
      <path d="M5 20v17M15 20v17M25 20v17" stroke="#2f5aa8" stroke-width="1.2"/><rect x="5" y="31" width="20" height="6" fill="#c9bfa6" opacity=".55"/>
      <rect x="25" y="22" width="27" height="4" fill="#d9d2c0"/><rect x="25" y="26" width="27" height="12" fill="#efe0a6"/><path d="M27 28h20" stroke="#8a7e66" stroke-width=".9" stroke-dasharray="1.4 .5"/>
      ${rowWin(26, 51, 30.5, 4, 4, "#6f7b84")}
      <path d="M3 37h49" stroke="#2f5aa8" stroke-width="1"/>${Array.from({length: 25}, (_, i) => `<path d="M${4 + i * 2} 33.5v6" stroke="#2f5aa8" stroke-width=".6"/>`).join("")}<path d="M3 33.5h49" stroke="#2f5aa8" stroke-width=".8"/>
      ${award ? flagAt(42, 22) : ""}</svg>`,
    // Escola SESI: pavilhões octogonais de telhado de barro (o maior com placas solares) e a piscina
    "Escola SESI": award => {
      const oct = (cx, cy, r, ry, h, roof) => { const pts = Array.from({length: 8}, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [cx + r * Math.cos(a), cy + ry * Math.sin(a)]; }); const P = pts.map(q => q.map(n => n.toFixed(2)).join(",")).join(" "); const apex = `${cx},${(cy - ry * 1.6).toFixed(2)}`;
        return `<rect x="${(cx - r * 0.85).toFixed(2)}" y="${cy.toFixed(2)}" width="${(r * 1.7).toFixed(2)}" height="${h}" fill="#e9e2d2"/><rect x="${(cx - r * 0.6).toFixed(2)}" y="${(cy + 1).toFixed(2)}" width="${(r * 1.2).toFixed(2)}" height="${h - 1.5}" fill="#6d8090" opacity=".55"/>
          <polygon points="${P}" fill="${roof}"/>${pts.map(q => `<path d="M${q[0].toFixed(2)} ${q[1].toFixed(2)}L${apex.replace(",", " ")}" stroke="#9b4a2c" stroke-width=".5"/>`).join("")}`; };
      return `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#c8673e", 27)}
        <rect x="38" y="32" width="14" height="6" rx="2" fill="#7fd0ea" stroke="#fff" stroke-width=".8"/>
        ${oct(12, 30, 7, 4.2, 6, "#cf7149")}${oct(28, 24, 12, 6.5, 9, "#c8673e")}${oct(44, 26, 6.5, 3.9, 5, "#d07a50")}
        <rect x="23" y="18" width="4" height="2.2" fill="#c7d4e6" stroke="#fff" stroke-width=".3"/><rect x="28" y="18" width="4" height="2.2" fill="#c7d4e6" stroke="#fff" stroke-width=".3"/><rect x="25.5" y="21" width="4" height="2.2" fill="#c7d4e6" stroke="#fff" stroke-width=".3"/>
        ${award ? flagAt(28, 13) : ""}</svg>`;
    }
  };
