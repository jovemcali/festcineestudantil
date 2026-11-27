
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
    // São José do Turvo: casa escolar térrea de telhado de barro em quatro águas, colunas rosadas, barrado de
    // azulejo azul e o muro da frente coberto de mãozinhas coloridas das crianças
    "Escola Municipal São José do Turvo": award => {
      const hands = [[8, 33, "#d84a3a"], [12, 35.5, "#2a4fb0"], [16, 32.5, "#1d1d22"], [20, 35, "#d84a3a"], [24, 33, "#2a4fb0"], [28, 35.5, "#e08a2e"], [32, 32.8, "#1d1d22"], [36, 35, "#d84a3a"], [40, 33.2, "#2a4fb0"], [44, 35.4, "#1d1d22"], [48, 33, "#d84a3a"]];
      const hand = ([x, y, c]) => `<g fill="${c}" opacity=".85"><circle cx="${x}" cy="${y}" r="1.1"/><path d="M${x - 1} ${y - .6}l-.4-1.6M${x - .3} ${y - 1}l-.1-1.8M${x + .4} ${y - 1}l.2-1.7M${x + 1} ${y - .5}l.5-1.3" stroke="${c}" stroke-width=".55" stroke-linecap="round"/></g>`;
      return `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2a4fb0")}
        <path d="M6 22 12 14h32l6 8z" fill="#c8643f"/>${Array.from({length: 11}, (_, i) => `<path d="M${9 + i * 4} 22l${(i - 5) * 0.45} -8" stroke="#a24d2f" stroke-width=".45"/>`).join("")}<path d="M6 22h44" stroke="#8e3f27" stroke-width="1"/>
        <rect x="7" y="22" width="42" height="9" fill="#f4e6d6"/>${[9, 18, 27, 36, 45].map(x => `<rect x="${x}" y="22" width="2" height="9" fill="#e9a88f"/>`).join("")}
        ${rowWin(11, 45, 23.5, 3.6, 4, "#6c7a86")}
        <rect x="4" y="30.5" width="48" height="9.5" fill="#fbfaf6"/><path d="M4 30.5h48" stroke="#b9553a" stroke-width="1.4" stroke-dasharray="2 .6"/>
        <rect x="4" y="37" width="48" height="3" fill="#2a4fb0"/><path d="M8 37v3M12 37v3M16 37v3M20 37v3M24 37v3M28 37v3M32 37v3M36 37v3M40 37v3M44 37v3M48 37v3M4 38.5h48" stroke="#7d97de" stroke-width=".3"/>
        ${hands.map(hand).join("")}<rect x="4" y="30" width="5" height="10" fill="#d9b24a"/>
        ${award ? flagAt(28, 14) : ""}</svg>`;
    },
    // Marieta Vasconcelos (Dorândia): prédio branco de laje com a fileira de janelas, muro branco, portão azul
    // e o ônibus escolar amarelo estacionado no pátio
    "Escola Municipal Marieta Vasconcelos": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#e0a91f")}
      <rect x="14" y="13" width="38" height="4" fill="#e7e8e6"/><rect x="14" y="17" width="38" height="12" fill="#fbfbf8"/><rect x="14" y="17" width="38" height="1.4" fill="#d9dcdc"/>
      ${rowWin(15, 51, 20, 4.2, 7, "#5b6670", "#f0f0f0")}
      <g transform="translate(4 25)"><rect width="17" height="8" rx="1.6" fill="#f2c12e"/><rect y="5.5" width="17" height="1" fill="#2a2a2a"/>${[1.5, 5, 8.5, 12].map(x => `<rect x="${x}" y="1.2" width="2.8" height="2.6" rx=".4" fill="#3e4b57"/>`).join("")}<rect x="14.6" y="1.2" width="2" height="4" fill="#3e4b57"/><circle cx="4" cy="8.2" r="1.6" fill="#222"/><circle cx="13" cy="8.2" r="1.6" fill="#222"/></g>
      <rect x="22" y="29" width="30" height="11" fill="#f6f6f2"/><path d="M22 29h30" stroke="#dcdcd6" stroke-width=".8"/>
      <rect x="4" y="33" width="17" height="7" fill="#2f66c2"/><path d="M6 33v7M8 33v7M10 33v7M12 33v7M14 33v7M16 33v7M18 33v7" stroke="#24519c" stroke-width=".6"/>
      <rect x="34" y="31.5" width="7" height="8.5" fill="#2f66c2"/><path d="M34 34h7" stroke="#24519c" stroke-width=".6"/>
      ${award ? flagAt(44, 13) : ""}</svg>`,
    // Adelino Terra (Ipiabas): o muro comprido cinza-esverdeado com pilares brancos, os telhados de barro por
    // trás e a entradinha com a placa azul
    "Colégio Estadual Adelino Terra": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#7f8f6e")}
      <path d="M5 24 9 18h17l4 6z" fill="#c4613d"/><path d="M27 24 31 17h17l4 7z" fill="#b9573a"/>
      ${Array.from({length: 6}, (_, i) => `<path d="M${8 + i * 3.6} 24l${(i - 2.5) * 0.4} -6" stroke="#9c4a2f" stroke-width=".4"/><path d="M${30 + i * 3.6} 24l${(i - 2.5) * 0.4} -7" stroke="#9c4a2f" stroke-width=".4"/>`).join("")}
      <rect x="9" y="22" width="16" height="3" fill="#efe6d2"/><rect x="31" y="22" width="17" height="3" fill="#efe6d2"/>
      <rect x="3" y="25" width="50" height="14" fill="#8d9886"/><path d="M3 25h50" stroke="#c9cfc0" stroke-width="1"/>
      ${[3, 10, 17, 24, 32, 39, 46, 52].map(x => `<rect x="${x - .7}" y="24.5" width="1.6" height="14.5" fill="#f3f1ea"/>`).join("")}
      <rect x="23" y="22.5" width="10" height="3.6" fill="#f4f3ee"/><rect x="24.5" y="23.2" width="7" height="2.2" fill="#3f6fc0"/><path d="M25.5 24.3h5" stroke="#fff" stroke-width=".6"/>
      <rect x="25.6" y="27" width="4.8" height="12" fill="#a9aca7"/><rect x="26.4" y="28.5" width="3.2" height="2.6" fill="#d6e2e6"/>
      ${award ? flagAt(40, 17) : ""}</svg>`,
    // Colégio Arcoverde (o prédio onde antes funcionava o Medianeira): três andares brancos com faixas
    // verde-azuladas entre os pavimentos, o totem "ARCOVERDE" e o muro de pedra na frente
    "Colégio Arcoverde": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#178f7f")}
      <rect x="4" y="9" width="40" height="4" fill="#dfe6e3"/><rect x="4" y="13" width="40" height="24" fill="#f6f8f7"/>
      ${[13, 20.5, 28].map(y => `<rect x="4" y="${y}" width="40" height="2.2" fill="#178f7f"/>`).join("")}
      ${[15.6, 23.1, 30.6].map(y => rowWin(5, 43, y, 4, 6, "#8fa6ad", "#ffffff")).join("")}
      <path d="M44 6 51 4v32l-7 2z" fill="#244a3f"/><path d="M45.5 8 50 6.7v26.6l-4.5 1.3z" fill="#f4f6f4"/><path d="M45.5 28l4.5-1.6v7l-4.5 1.3z" fill="#178f7f"/>
      <path d="M47.2 22.5l1.6-.5M47.2 19.5l1.6-.5M47.2 16.5l1.6-.5M47.2 13.5l1.6-.5" stroke="#244a3f" stroke-width=".8"/>
      <rect x="4" y="34" width="48" height="6" fill="#9a958b"/>${[[6, 35], [11, 36.5], [16, 35], [21, 36.5], [26, 35], [31, 36.5], [36, 35], [41, 36.5], [46, 35]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 1.2}" rx="2.2" ry="1.3" fill="#b9b4a8" stroke="#7d786e" stroke-width=".3"/>`).join("")}
      <rect x="40" y="32" width="10" height="8" fill="#e9ecef" stroke="#c8cdd1" stroke-width=".4"/><path d="M41.5 32v8M43.5 32v8M45.5 32v8M47.5 32v8" stroke="#c8cdd1" stroke-width=".4"/>
      ${award ? flagAt(14, 9) : ""}</svg>`,
    // Cenecista Prof. José Costa: fachada art déco branca com pilastras e arcos azuis, telhado de barro e o
    // muro azul com a faixa amarela
    "Colégio Cenecista Prof. José Costa": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2a56b8")}
      <path d="M22 22 34 14h16l2 8z" fill="#c4643f"/><rect x="24" y="22" width="28" height="12" fill="#f7f7f4"/>${rowWin(25, 51, 25, 4, 4, "#2a56b8", "#ffffff")}
      <path d="M5 34V17h4v-5h3v3h3V9h3v6h2v19z" fill="#fbfbf8"/>
      <rect x="9" y="9" width="2.6" height="25" fill="#2a56b8"/><rect x="15.4" y="7" width="2.6" height="27" fill="#2a56b8"/><rect x="21" y="12" width="2.4" height="22" fill="#2a56b8"/>
      <path d="M12.3 26v-4a1.6 1.6 0 0 1 3.2 0v4z" fill="#2a56b8"/><path d="M18.3 26v-4a1.4 1.4 0 0 1 2.8 0v4z" fill="#2a56b8"/>
      <path d="M11 17.5a5 5 0 0 1 10 0" fill="none" stroke="#2a56b8" stroke-width="1.6"/><rect x="13" y="28" width="4" height="6" fill="#2a56b8"/>
      <rect x="3" y="33" width="50" height="7" fill="#24479e"/><rect x="3" y="32.3" width="50" height="1.4" fill="#f2c12e"/>
      ${award ? flagAt(40, 14) : ""}</svg>`,
    // Construir / Lápis de Cor: sobrado antigo rosado, azulejo branco com a faixa quadriculada preta, portão de
    // garagem branco e janelas com vidro colorido em cima
    "Colégio Construir / Lápis de Cor": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#d07a8a")}
      <path d="M4 12h48v3H4z" fill="#c9a2a2"/><path d="M4 9h48v3H4z" fill="#b38787"/><rect x="4" y="15" width="48" height="12" fill="#d9a9a6"/>
      ${[22, 34].map(x => `<rect x="${x}" y="16.5" width="7" height="9" fill="#f3f1ec"/><rect x="${x + 0.8}" y="17.2" width="1.6" height="2.6" fill="#d84a3a"/><rect x="${x + 2.7}" y="17.2" width="1.6" height="2.6" fill="#3f9e55"/><rect x="${x + 4.6}" y="17.2" width="1.6" height="2.6" fill="#2a56b8"/><path d="M${x + 0.8} 20.6h5.4v4.4h-5.4z" fill="#a9b4bb"/>`).join("")}
      <rect x="44" y="17" width="7" height="8" fill="#9aa6ad"/><rect x="4" y="27" width="48" height="13" fill="#f2f3f1"/><path d="M4 30h48M4 33h48M4 36h48M8 27v13M12 27v13M16 27v13M20 27v13M24 27v13M28 27v13M32 27v13M36 27v13M40 27v13M44 27v13M48 27v13" stroke="#d6d9da" stroke-width=".3"/>
      ${Array.from({length: 16}, (_, i) => `<rect x="${4.4 + i * 3}" y="26.4" width="1.6" height="1.6" fill="#1d1d22"/>`).join("")}
      <rect x="7" y="24" width="12" height="16" fill="#fafafa" stroke="#cfd2d4" stroke-width=".5"/><path d="M13 24v16" stroke="#cfd2d4" stroke-width=".5"/>
      ${award ? flagAt(38, 9) : ""}</svg>`,
    // Senador Paulo Fernandes: prédios brancos de telhado de barro no alto do morro e o muro de arrimo com as
    // letras grandes "CE SEN PAULO" pintadas em azul-claro
    "Colégio Estadual Senador Paulo Fernandes": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#5fa8d8")}
      <path d="M6 15 10 11h16l3 4z" fill="#c4643f"/><rect x="7" y="15" width="21" height="9" fill="#f4f1ea"/>${rowWin(8, 27, 17, 3.4, 4, "#7d8b95")}
      <path d="M30 13 34 9h16l3 4z" fill="#b9573a"/><rect x="31" y="13" width="21" height="11" fill="#f6f4ee"/>${rowWin(32, 51, 15, 3.2, 4, "#7d8b95")}${rowWin(32, 51, 19.5, 3.2, 4, "#7d8b95")}
      <circle cx="29" cy="20" r="4" fill="#3d8a3d"/><circle cx="27" cy="18" r="2.6" fill="#4f9a45"/>
      <rect x="3" y="24" width="50" height="9" fill="#f4f5f2"/><text x="5" y="31" textLength="46" lengthAdjust="spacingAndGlyphs" font-family="Archivo, Arial, sans-serif" font-weight="900" font-size="6" fill="#7cc0ea">CE SEN PAULO</text>
      <rect x="3" y="33" width="50" height="7" fill="#a68f73"/>${[5, 13, 21, 29, 37, 45].map(x => `<rect x="${x}" y="34" width="6.4" height="5" fill="#bba584" stroke="#8a7458" stroke-width=".3"/>`).join("")}
      ${award ? flagAt(44, 9) : ""}</svg>`,
    // Cortines Cerqueira: prédio branco moderno com a marquise azul arredondada com o nome e o portão azul
    "Escola Municipal Cortines Cerqueira": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2a4fb0")}
      <rect x="6" y="21" width="44" height="17" fill="#f4f5f7"/>${rowWin(8, 30, 27, 5, 3, "#8fa3b0", "#ffffff")}<rect x="38" y="28" width="7" height="10" fill="#dfe6ee"/><rect x="38" y="31" width="7" height="1.6" fill="#2a4fb0"/><rect x="40" y="34" width="3" height="1.4" fill="#e8703a"/>
      <path d="M3 14h44a6 6 0 0 1 6 6v3H3z" fill="#2a4fb0"/><path d="M3 22h50v1.2H3z" fill="#1c3a8a"/><path d="M8 18h24" stroke="#fff" stroke-width="1.1" stroke-dasharray="1.6 .6"/>
      <rect x="4" y="17" width="3" height="3" rx=".5" fill="#fff"/>
      ${Array.from({length: 24}, (_, i) => `<path d="M${4 + i * 2.1} 31v9" stroke="#3060c8" stroke-width=".7"/>`).join("")}<path d="M3 31h50M3 35h50" stroke="#3060c8" stroke-width=".7"/>
      ${award ? flagAt(42, 14) : ""}</svg>`,
    // Cândido Mendes: sobrado branco de telhado de barro e janelas de moldura azul; na frente o muro azul com
    // faixas verde-limão e branca, pilares de tijolo, a marquise branca com o nome, toldo azul e o portão com o "CM"
    "Colégio Comercial Cândido Mendes": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#1f3f9a")}
      <path d="M14 12 17 8h33l3 4z" fill="#c4643f"/><rect x="15" y="12" width="37" height="12" fill="#f6f7f8"/>
      ${[21, 31, 41].map(x => `<rect x="${x}" y="14.5" width="6" height="5" fill="#5d7da8" stroke="#1f3f9a" stroke-width=".9"/><path d="M${x + 3} 14.5v5M${x} 17h6" stroke="#1f3f9a" stroke-width=".5"/>`).join("")}
      <path d="M9 30c-2-6 0-12 3-15M9 30c1-6 5-10 9-11M9 30c-3-4-7-6-8-6M9 30c3-3 7-4 9-3" stroke="#3f7f3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M9 30v10" stroke="#7a6a50" stroke-width="1.4"/>
      <rect x="2" y="29" width="17" height="11" fill="#1f3f9a"/><rect x="2" y="32" width="17" height="1.4" fill="#b8e04a"/><rect x="2" y="34.2" width="17" height="1" fill="#eaf2f8"/>
      <rect x="40" y="29" width="14" height="11" fill="#1f3f9a"/><rect x="40" y="32" width="14" height="1.4" fill="#b8e04a"/><rect x="40" y="34.2" width="14" height="1" fill="#eaf2f8"/>
      <rect x="17" y="22" width="27" height="4" fill="#ffffff" stroke="#1f3f9a" stroke-width=".6"/><path d="M21 24.2h19" stroke="#3a3a40" stroke-width=".9" stroke-dasharray="1.3 .5"/>
      <rect x="18" y="26" width="3.4" height="14" fill="#b8553f"/><rect x="39" y="26" width="3.4" height="14" fill="#b8553f"/><path d="M18 29h3.4M18 32h3.4M18 35h3.4M18 38h3.4M39 29h3.4M39 32h3.4M39 35h3.4M39 38h3.4" stroke="#8f3f2d" stroke-width=".3"/>
      <path d="M21.4 26h17.6l-1 2.6H22.4z" fill="#2a56c8"/><rect x="21.4" y="28.6" width="17.6" height="11.4" fill="#f4f5f7"/>
      <circle cx="28" cy="34.2" r="4.4" fill="none" stroke="#1f3f9a" stroke-width="1.3" stroke-dasharray="20 7.6"/><circle cx="28" cy="34.2" r="3" fill="none" stroke="#8a9099" stroke-width=".8" stroke-dasharray="13 5.8"/><text x="28" y="35.9" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-weight="900" font-size="4.4" fill="#16402f">M</text>
      <rect x="34.6" y="30" width="3.6" height="10" fill="#ffffff" stroke="#cfd3d8" stroke-width=".4"/>
      ${award ? flagAt(46, 8) : ""}</svg>`,
    // Imar de Carvalho: prédio de três andares bege com as janelas gradeadas, grade azul e muro baixo cinza
    "Escola Prof. Imar de Carvalho": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#d8b06a")}
      <rect x="18" y="8" width="34" height="4" fill="#ddd2bb"/><rect x="18" y="12" width="34" height="23" fill="#eedfba"/>
      ${[14, 20.5, 27].map(y => rowWin(19, 51, y, 4, 5, "#3e4f6a", "#e8dcc0")).join("")}
      <rect x="4" y="18" width="15" height="17" fill="#e4d3ac"/>${rowWin(5, 18, 21, 4, 2, "#3e4f6a", "#e8dcc0")}${rowWin(5, 18, 27.5, 4, 2, "#3e4f6a", "#e8dcc0")}
      <path d="M22 25.5h22" stroke="#5a4a36" stroke-width=".8" stroke-dasharray="1.4 .5"/>
      <rect x="3" y="35" width="50" height="5" fill="#9c9c96"/>${Array.from({length: 25}, (_, i) => `<path d="M${3.6 + i * 2} 29.5v5.5" stroke="#2f5aa8" stroke-width=".7"/>`).join("")}<path d="M3 30h50" stroke="#2f5aa8" stroke-width=".8"/>
      ${award ? flagAt(40, 8) : ""}</svg>`,
    // CEMIBA: prédio branco com os arcos no alto e as letras CEMIBA, quadra com a cesta de basquete e tela,
    // quiosque de telhado de barro e o portão azul
    "CEMIBA · Centro Educacional Miretta Baronto": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#2a56b8")}
      <rect x="6" y="11" width="22" height="24" fill="#f7f7f4"/><path d="M7 16a3 3 0 0 1 6 0v3H7zM14 16a3 3 0 0 1 6 0v3h-6zM21 16a3 3 0 0 1 6 0v3h-6z" fill="#ffffff" stroke="#d9dcde" stroke-width=".6"/>
      <text x="17" y="25.5" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-weight="900" font-size="5" fill="#2a56b8">CEMIBA</text>${rowWin(7, 27, 28, 3.4, 3, "#7d8b95")}
      <path d="M28 14h20M28 14v20M48 14v20M33 14v20M38 14v20M43 14v20M28 20h20M28 26h20" stroke="#8a9096" stroke-width=".4" opacity=".7"/>
      <rect x="35.5" y="16" width="5" height="3.4" fill="#fff" stroke="#c0392b" stroke-width=".6"/><path d="M38 19.4v9" stroke="#55606a" stroke-width=".8"/><circle cx="38" cy="20.4" r="1.1" fill="none" stroke="#e8703a" stroke-width=".7"/>
      <path d="M44 24h10l-5-4z" fill="#c4643f"/><path d="M45 24v8M53 24v8" stroke="#6b4a36" stroke-width=".8"/>
      <rect x="3" y="33" width="50" height="7" fill="#2f5ec0"/><path d="M3 35h50" stroke="#24519c" stroke-width=".5"/><rect x="20" y="31.5" width="9" height="8.5" fill="#2a56b8" stroke="#1d3f8f" stroke-width=".5"/>
      ${award ? flagAt(14, 11) : ""}</svg>`,
    // Pestalozzi: sobrado alto e estreito creme, base de pedra cinza, beirais de barro, a placa verde e a rosa
    // vermelha no portão com o letreiro PESTALOZZI
    "Associação Pestalozzi de Barra do Piraí": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#3f8f55")}
      <rect x="14" y="3" width="26" height="3" fill="#c4643f"/><rect x="15" y="6" width="24" height="28" fill="#f1efe4"/>
      <path d="M14 13.5h26M14 21h26" stroke="#c4643f" stroke-width="1.4"/>${rowWin(16, 38, 8, 4, 3, "#6f7d86")}${rowWin(16, 38, 15.5, 4, 3, "#6f7d86")}
      <rect x="18" y="22.5" width="18" height="4" fill="#3f8f55"/><path d="M20 24.5h14" stroke="#e8f2e8" stroke-width=".6" stroke-dasharray="1.2 .5"/>
      <rect x="15" y="27" width="24" height="13" fill="#8f9399"/><path d="M15 30h24M15 33h24M15 36h24M19 27v13M23 27v13M27 27v13M31 27v13M35 27v13" stroke="#6f7378" stroke-width=".3"/>
      <rect x="22" y="28" width="10" height="12" fill="#e6e7e4"/><circle cx="27" cy="31.6" r="1.6" fill="#d23a3a"/><path d="M27 33.2v3.2M25.8 35l1.2-.8 1.2.8" stroke="#3f8f55" stroke-width=".6" fill="none"/>
      <text x="27" y="39.2" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-weight="900" font-size="2.6" fill="#c42828">PESTALOZZI</text>
      <rect x="4" y="24" width="10" height="16" fill="#ead6d6"/><rect x="40" y="26" width="12" height="14" fill="#efe2cf"/>
      ${award ? flagAt(40, 3) : ""}</svg>`,
    // Arlindo Rodrigues: prédio salmão de dois andares, barrado azul-marinho, painéis de cobogó brancos, a placa
    // azul com o brasão e a escadaria com corrimão
    "Escola Municipal Prof. Arlindo Rodrigues": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#e36f4c")}
      <rect x="4" y="12" width="48" height="4" fill="#d9caa9"/><rect x="4" y="16" width="48" height="19" fill="#ee8b68"/>
      <rect x="5" y="17" width="12" height="16" fill="#fbf6f0"/>${Array.from({length: 24}, (_, i) => `<circle cx="${6.4 + (i % 6) * 1.9}" cy="${18.6 + Math.floor(i / 6) * 3.6}" r=".6" fill="#c9b9a8"/>`).join("")}
      ${rowWin(32, 51, 18, 4.2, 4, "#5e6f7e", "#ffffff")}<path d="M31 16.5h21" stroke="#dfe6ea" stroke-width="1"/>
      <rect x="19" y="22" width="10" height="9" fill="#2f66c2"/><circle cx="24" cy="27" r="2.2" fill="#f2c12e" stroke="#c42828" stroke-width=".6"/><path d="M21 23.6h6" stroke="#fff" stroke-width=".7"/>
      <rect x="4" y="31" width="48" height="9" fill="#1f3a7a"/><path d="M4 33.5h48M4 36h48M8 31v9M12 31v9M16 31v9M20 31v9M24 31v9M28 31v9M32 31v9M36 31v9M40 31v9M44 31v9M48 31v9" stroke="#3a5aa0" stroke-width=".3"/>
      <path d="M29 40h12l-2-1.5h-8l-2-1.5h-6" fill="#dcd8d0"/><path d="M30 40l4-5h6M34 35v5" stroke="#c9cdd1" stroke-width=".8" fill="none"/>
      ${award ? flagAt(44, 12) : ""}</svg>`,
    // Padre Antônio Pinto: dois andares amarelos com faixas de tijolo e janelas de esquadria vermelha, a varanda
    // coberta, a grade azul e o balanço no pátio
    "Escola Estadual Padre Antônio Pinto": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#e0a91f")}
      <path d="M5 13 9 10h38l4 3z" fill="#c4643f"/><rect x="6" y="13" width="44" height="21" fill="#f2c45a"/>
      <rect x="6" y="18.5" width="44" height="1.6" fill="#b5523a"/><rect x="6" y="27" width="44" height="1.6" fill="#b5523a"/>
      ${rowWin(7, 49, 14, 4, 6, "#d2d9de", "#c0392b")}${rowWin(7, 22, 21.5, 4.2, 2, "#d2d9de", "#c0392b")}${rowWin(34, 49, 21.5, 4.2, 2, "#d2d9de", "#c0392b")}
      <rect x="22" y="20" width="12" height="14" fill="#5a4a3a"/><path d="M21 20h14" stroke="#c4643f" stroke-width="1.4"/>
      ${Array.from({length: 25}, (_, i) => `<path d="M${3.6 + i * 2} 32v8" stroke="#2f5aa8" stroke-width=".7"/>`).join("")}<path d="M3 33h50M3 37h50" stroke="#2f5aa8" stroke-width=".8"/>
      <path d="M42 40l3-7 3 7M45 33h-0" stroke="#c42828" stroke-width=".8" fill="none"/><path d="M44 37h2" stroke="#6b4a36" stroke-width="1"/>
      ${award ? flagAt(14, 10) : ""}</svg>`,
    // Prof. José Antônio Maia Vinagre: muro cinza com a faixa vermelha, a quadra coberta de telhado metálico
    // com tela e o prédio atrás com o volume vermelho no alto
    "Colégio Estadual Prof. José Antônio Maia Vinagre": award => `<svg viewBox="0 0 56 48" aria-hidden="true">${base("#c9443a")}
      <rect x="30" y="8" width="20" height="18" fill="#e9eaea"/><rect x="33" y="5" width="7" height="5" fill="#d8443a"/>${rowWin(31, 49, 12, 3.6, 4, "#6f7b86")}${rowWin(31, 49, 18, 3.6, 4, "#6f7b86")}
      <path d="M4 20 18 14l14 6z" fill="#a9b0b6"/><path d="M4 20 18 14l14 6" fill="none" stroke="#7e868d" stroke-width=".8"/>${[8, 12, 16, 20, 24, 28].map(x => `<path d="M${x} ${20 - (x < 18 ? (x - 4) * 0.43 : (32 - x) * 0.43)}V20" stroke="#8d959c" stroke-width=".4"/>`).join("")}
      <path d="M6 20v12M18 20v12M30 20v12" stroke="#6f777e" stroke-width="1"/><rect x="6" y="21" width="24" height="11" fill="url(#mv-net)" opacity=".7"/>
      <defs><pattern id="mv-net" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0l2 2M2 0 0 2" stroke="#7e868d" stroke-width=".25"/></pattern></defs>
      <rect x="14" y="26" width="10" height="6" fill="#3f78b5" opacity=".75"/>
      <rect x="3" y="31" width="50" height="9" fill="#a9adb1"/><rect x="3" y="31" width="50" height="2.4" fill="#d6564a"/><rect x="35" y="32" width="8" height="8" fill="#c9ccd0" stroke="#8a8f95" stroke-width=".4"/><path d="M37 32v8M39 32v8M41 32v8" stroke="#8a8f95" stroke-width=".4"/>
      ${award ? flagAt(16, 14) : ""}</svg>`,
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
  // o Medianeira funcionava no mesmo prédio onde hoje é o Arcoverde
  // mesmo prédio, mas nas cores do Medianeira (vinho)
  SCHOOL_ICONS["Instituto de Educação Nossa Senhora Medianeira"] = award => SCHOOL_ICONS["Colégio Arcoverde"](award).replace(/#178f7f/g, "#7a1f35").replace(/#244a3f/g, "#4a1424");
