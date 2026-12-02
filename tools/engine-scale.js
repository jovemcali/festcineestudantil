  // ---------- outras escalas: Mostra Regional (municípios), Nacional (estados) e Internacional (países) ----------
  // Lê os filmes direto do acervo (films): quando a escola/cidade for preenchida no acervo, o mapa se atualiza sozinho.
  const SCALE_GEO = __SCALE_GEO__;
  function setupScales() {
    const localLayout = section.querySelector(".schools-map-layout");
    if (!localLayout || typeof films === "undefined") return;
    const NS = "http://www.w3.org/2000/svg";
    const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    const countryByName = new Map();
    for (const c of SCALE_GEO.world.countries) for (const nm of Object.values(c.n)) if (nm) countryByName.set(norm(nm), c);
    const stateById = new Map(SCALE_GEO.br.states.map(s => [s.id, s]));
    const muniByName = new Map(SCALE_GEO.rj.munis.map(m => [norm(m.n), m]));
    const HOME_ID = (SCALE_GEO.rj.munis.find(m => m.n === "Barra do Piraí") || {}).id;
    const geoOf = () => scale === "regional" ? SCALE_GEO.rj : scale === "nacional" ? SCALE_GEO.br : SCALE_GEO.world;
    // distância aproximada até Barra do Piraí (desfaz a projeção usada em tools/build-scale-geo.js)
    function kmFromHome(c) {
      const R = Math.PI / 180, [x, y] = c; let lon, lat;
      if (scale === "regional") { lon = x / (Math.cos(22.5 * R) * 260) - 45.1; lat = -20.6 - y / (260 * 0.84); }
      else if (scale === "nacional") { lon = x / (Math.cos(15 * R) * 26) - 74; lat = 6 - y / (26 * 0.84); }
      else { lon = x / (6.6 * 0.92) - 100; lat = 76 - y / (6.6 * 0.86); }
      const a = Math.sin((lat + 22.47) * R / 2) ** 2 + Math.cos(lat * R) * Math.cos(-22.47 * R) * Math.sin((lon + 43.82) * R / 2) ** 2;
      const km = 12742 * Math.asin(Math.sqrt(a));
      return km < 100 ? Math.round(km / 5) * 5 : km < 1000 ? Math.round(km / 10) * 10 : Math.round(km / 100) * 100;
    }
    const kmText = r => t("scaleKmFrom").replace("{km}", kmFromHome(r.c).toLocaleString(currentLang === "en" ? "en-US" : currentLang));

    // onde fica cada curta (a partir de "Escola · Cidade, UF" ou "Escola · Cidade, País")
    function placeOf(film, scale) {
      const raw = film.profile && film.profile.school;
      if (!raw) return null;
      const parts = raw.split(" · "), loc = parts.length > 1 ? parts[parts.length - 1] : raw, school = parts.length > 1 ? parts.slice(0, -1).join(" · ") : "";
      if (scale === "regional") {
        const mu = muniByName.get(norm(loc.split(",")[0]));
        return mu ? {region: mu, school, city: loc} : null;
      }
      if (scale === "nacional") {
        const m = loc.match(/,\s*([A-Z]{2})\s*$/), st = m && stateById.get(m[1]);
        return st ? {region: st, school, city: loc} : null;
      }
      const c = countryByName.get(norm(loc.split(",").pop()));
      return c ? {region: c, school, city: loc} : null;
    }
    const regionName = (r, scale) => typeof r.n === "string" ? r.n : (r.n[currentLang] || r.n.pt);
    const regionCode = (r, scale) => scale === "regional" ? r.n : r.id.slice(0, 3);

    // ---- abas de escala ----
    const tabs = element("div"); tabs.className = "scale-tabs"; tabs.setAttribute("role", "tablist");
    const SCALES = ["local", "regional", "nacional", "internacional"];
    let scale = "local";
    localLayout.before(tabs);

    // ---- vista (palco + painel) ----
    const wrap = element("div"); wrap.className = "schools-map-layout scale-wrap"; wrap.hidden = true;
    wrap.innerHTML = `<div class="schools-map-stage"><div class="schools-map-caption"><div class="schools-map-place-wrap"><span class="schools-map-scope-badge sc-badge"></span><strong class="sc-place"></strong></div><span class="schools-map-count sc-count"></span></div><div class="tiny-canvas-stage scale-stage"><svg class="scale-svg" aria-hidden="true"></svg><div class="scale-pins"></div></div></div><aside class="schools-map-panel scale-panel"><div class="schools-map-selection sc-list" aria-live="polite"></div></aside>`;
    localLayout.after(wrap);
    const stageEl = wrap.querySelector(".scale-stage"), svg = wrap.querySelector(".scale-svg"), pinsEl = wrap.querySelector(".scale-pins"), panel = wrap.querySelector(".scale-panel"), listEl = wrap.querySelector(".sc-list");

    let data = null, focus = null, vb = null, vbAnim = 0;
    function collect() {
      const year = yearSelect.value, onlyAw = awardedOnly.checked;
      const list = films.filter(f => f.show === scale && !/título não informado/i.test(f.note || "") && (!year || f.edition.year === year) && (!onlyAw || (f.awards && f.awards.length)));
      const byRegion = new Map(), none = [];
      for (const f of list) {
        const p = placeOf(f, scale);
        if (!p) { none.push({film: f}); continue; }
        if (!byRegion.has(p.region.id)) byRegion.set(p.region.id, {region: p.region, items: []});
        byRegion.get(p.region.id).items.push({film: f, ...p});
      }
      const regions = [...byRegion.values()].sort((a, b) => b.items.length - a.items.length || regionName(a.region, scale).localeCompare(regionName(b.region, scale), currentLang));
      for (const r of regions) r.items.sort((a, b) => b.film.edition.year.localeCompare(a.film.edition.year) || a.film.title.localeCompare(b.film.title, currentLang));
      return {total: list.length, regions, none};
    }
    const stepItems = () => data.regions.concat(data.none.length ? [{none: true, items: data.none}] : []);

    // ---- desenho do mapa (SVG em camadas: lateral escura + tampo, como a maquete) ----
    function drawMap() {
      const geo = geoOf();
      const lit = new Set(data.regions.map(r => r.region.id));
      const shapes = scale === "regional" ? geo.munis : scale === "nacional" ? geo.states : geo.countries;
      let defs = "", side = "", top = "", ctx = "";
      if (geo.nb) for (const n of geo.nb) ctx += `<path d="${n.d}" class="sc-ctx"/>`;
      for (const s of shapes) {
        if ((scale === "internacional" && !lit.has(s.id) && s.id !== "BRA") || (scale === "regional" && !s.sul)) { ctx += `<path d="${s.d}" class="sc-ctx"/>`; continue; }
        defs += `<path id="sc-${s.id}" d="${s.d}"/>`;
        side += `<use href="#sc-${s.id}"/>`;
        top += `<use href="#sc-${s.id}" data-r="${s.id}" class="sc-top${lit.has(s.id) ? " is-lit" : ""}${(s.id === "BRA" && scale === "internacional") || (scale === "regional" && s.id === HOME_ID) ? " is-home" : ""}"/>`;
      }
      // sem linhas: só um ponto marcando Barra do Piraí (a distância aparece no texto)
      let arcs = "";
      if (geo.origin && scale !== "nacional") arcs = `<circle class="sc-origin" cx="${geo.origin[0]}" cy="${geo.origin[1]}" r="4"/>`;
      svg.dataset.scale = scale;
      svg.innerHTML = `<defs>${defs}<filter id="sc-shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#000" flood-opacity=".55"/></filter></defs><g class="sc-ctxg">${ctx}</g><g class="sc-land"><g class="sc-side">${side}</g><g class="sc-tops">${top}</g></g><g class="sc-arcs">${arcs}</g>`;
      svg.querySelectorAll(".sc-top.is-lit").forEach(u => u.addEventListener("click", ev => { ev.stopPropagation(); const r = data.regions.find(x => x.region.id === u.dataset.r); if (r) setFocus(r); }));
      // marcadores (HTML, para o texto não crescer com o zoom)
      pinsEl.replaceChildren();
      for (const r of data.regions) {
        const b = element("button"); b.type = "button"; b.className = "sc-pin"; b.dataset.r = r.region.id;
        const aw = r.items.some(it => it.film.awards && it.film.awards.length);
        if (aw) b.classList.add("has-award");
        b.innerHTML = `<span>${r.items.length}</span><b></b>`;
        b.querySelector("b").textContent = scale === "nacional" ? r.region.id : regionName(r.region, scale);
        b.title = regionName(r.region, scale);
        b.addEventListener("mouseenter", () => hoverRegion(r.region.id, true)); b.addEventListener("mouseleave", () => hoverRegion(r.region.id, false));
        b.setAttribute("aria-label", regionName(r.region, scale) + " · " + plural(r.items.length, "shortSingular", "shortPlural"));
        b.addEventListener("click", ev => { ev.stopPropagation(); setFocus(r); });
        pinsEl.append(b);
      }
      svg.querySelectorAll(".sc-top.is-lit").forEach(u => { u.addEventListener("mouseenter", () => hoverRegion(u.dataset.r, true)); u.addEventListener("mouseleave", () => hoverRegion(u.dataset.r, false)); });
      if (geo.origin && scale !== "nacional") {
        const o = element(scale === "regional" ? "button" : "span", "Barra do Piraí"); o.className = "sc-origin-label"; o.dataset.o = "1"; pinsEl.append(o);
        if (scale === "regional") { o.type = "button"; o.title = t("scaleGoLocal"); o.classList.add("is-link"); o.addEventListener("click", ev => { ev.stopPropagation(); setScale("local"); }); }
      }
      if (scale === "regional") {
        const home = svg.querySelector(".sc-top.is-home");
        if (home) { home.classList.add("is-link"); home.addEventListener("click", ev => { ev.stopPropagation(); setScale("local"); }); const tt = document.createElementNS(NS, "title"); tt.textContent = t("scaleGoLocal"); home.append(tt); }
      }
    }
    function fitBox(b, minW) {
      const W = stageEl.clientWidth || 600, H = stageEl.clientHeight || 400;
      const sheetOn = stageEl.classList.contains("has-sheet"), padTop = sheetOn ? 70 : 24, padBot = 24;
      let [x0, y0, x1, y1] = b; let w = Math.max(x1 - x0, minW), h = Math.max(y1 - y0, minW * 0.6);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      // escala para caber, descontando as margens da barra/gaveta
      const k = Math.min((W - 40) / w, (H - padTop - padBot) / h), vw = W / k, vh = H / k;
      return [cx - vw / 2, cy - (padTop + (H - padTop - padBot) / 2) / k, vw, vh];
    }
    function targetBox() {
      const geo = geoOf(), U = a => [Math.min(...a.map(b => b[0])), Math.min(...a.map(b => b[1])), Math.max(...a.map(b => b[2])), Math.max(...a.map(b => b[3]))];
      if (focus && !focus.none) return fitBox(focus.region.b, scale === "nacional" ? 260 : scale === "regional" ? 330 : 150);
      if (scale === "regional") return fitBox(U(geo.munis.filter(m => m.sul).map(m => m.b)), 0);
      if (scale === "nacional") { const all = geo.states.map(s => s.b); return fitBox([Math.min(...all.map(b => b[0])), Math.min(...all.map(b => b[1])), Math.max(...all.map(b => b[2])), Math.max(...all.map(b => b[3]))], 0); }
      // internacional: enquadra só os países com curtas (Barra do Piraí aparece como aviso no canto)
      const away = data.regions.filter(r => r.region.id !== "BRA").map(r => r.region.b);
      return fitBox(away.length ? U(away) : [geo.origin[0] - 60, geo.origin[1] - 60, geo.origin[0] + 60, geo.origin[1] + 60], 220);
    }
    function hoverRegion(id, on) {
      svg.querySelector(`.sc-top[data-r="${id}"]`)?.classList.toggle("is-hover", on);
      pinsEl.querySelector(`.sc-pin[data-r="${id}"]`)?.classList.toggle("is-hover", on);
      listEl.querySelector(`.region-card-btn[data-r="${id}"]`)?.classList.toggle("is-hover", on);
    }
    // silhueta do lugar (para os cartões da lista)
    function silhouette(region) {
      const [x0, y0, x1, y1] = region.b, m = Math.max(x1 - x0, y1 - y0) * 0.08;
      const el = document.createElementNS(NS, "svg"); el.setAttribute("viewBox", `${x0 - m} ${y0 - m} ${x1 - x0 + 2 * m} ${y1 - y0 + 2 * m}`); el.setAttribute("class", "sc-sil"); el.setAttribute("aria-hidden", "true");
      const p = document.createElementNS(NS, "path"); p.setAttribute("d", region.d); el.append(p); return el;
    }
    function placePins() {
      if (!vb) return;
      const W = stageEl.clientWidth, k = W / vb[2], sideEl = svg.querySelector(".sc-side");
      if (sideEl) sideEl.setAttribute("transform", "translate(0 " + ((scale === "nacional" ? 9 : scale === "regional" ? 8 : 6) / k).toFixed(2) + ")");
      const geo = geoOf();
      pinsEl.querySelectorAll(".sc-pin").forEach(p => {
        const r = data.regions.find(x => x.region.id === p.dataset.r); if (!r) return;
        p.style.left = ((r.region.c[0] - vb[0]) * k) + "px"; p.style.top = ((r.region.c[1] - vb[1]) * k) + "px";
        p.classList.toggle("is-on", !!focus && focus.region === r.region);
      });
      // bolinhas que se encostam: procura a vaga livre mais perto
      const boxes = [], labels = [];
      pinsEl.querySelectorAll(".sc-pin").forEach(p => {
        let x = parseFloat(p.style.left), y = parseFloat(p.style.top); const w = p.offsetWidth || 20, h = p.offsetHeight || 20;
        const hit = (cx, cy) => boxes.some(b => Math.abs(b[0] - cx) < (b[2] + w) / 2 + 2 && Math.abs(b[1] - cy) < (b[3] + h) / 2 + 2);
        const cand = [];
        for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) cand.push([j * (w + 2), i * (h + 2)]);
        cand.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
        const ok = cand.find(([dx, dy]) => !hit(x + dx, y + dy)) || [0, 0];
        x += ok[0]; y += ok[1]; p.style.left = x + "px"; p.style.top = y + "px"; boxes.push([x, y, w, h]);
      });
      pinsEl.querySelectorAll(".sc-pin").forEach((p, i) => {
        const r = data.regions.find(x => x.region.id === p.dataset.r), lb = p.querySelector("b"); if (!r || !lb) return;
        const lw = lb.offsetWidth || 40, lh = lb.offsetHeight || 10, x = parseFloat(p.style.left), y = parseFloat(p.style.top) + boxes[i][3] / 2 + 2 + lh / 2;
        const regionW = (r.region.b[2] - r.region.b[0]) * k, small = regionW < lw * 1.15;
        const clash = boxes.some((b, j) => j !== i && Math.abs(b[0] - x) < (b[2] + lw) / 2 && Math.abs(b[1] - y) < (b[3] + lh) / 2) || labels.some(b => Math.abs(b[0] - x) < (b[2] + lw) / 2 + 3 && Math.abs(b[1] - y) < (b[3] + lh) / 2 + 1);
        p.classList.toggle("no-label", small || clash);
        if (!small && !clash) labels.push([x, y, lw, lh]);
      });
      const o = pinsEl.querySelector("[data-o]");
      if (o) {
        const ox = (geo.origin[0] - vb[0]) * k, oy = (geo.origin[1] - vb[1]) * k, out = ox < 0 || oy < 0 || ox > W || oy > stageEl.clientHeight;
        o.style.left = ox + "px"; o.style.top = oy + "px"; o.hidden = out;
        let hint = pinsEl.querySelector(".sc-home-hint");
        if (out) {
          if (!hint) { hint = element("span"); hint.className = "sc-home-hint"; pinsEl.append(hint); }
          const near = focus && !focus.none ? focus.region : data.regions.filter(x => x.region.id !== "BRA").map(x => x.region).sort((a, b) => kmFromHome(a.c) - kmFromHome(b.c))[0];
          // seta e canto apontam para onde a cidade realmente fica
          const dx = ox - W / 2, dy = oy - stageEl.clientHeight / 2, ang = Math.atan2(dy, dx), arrows = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
          const arrow = arrows[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
          hint.textContent = (dx < 0 ? arrow + " " : "") + (near ? kmText(near) : "Barra do Piraí") + (dx < 0 ? "" : " " + arrow);
          hint.style.left = dx < 0 ? "12px" : "auto"; hint.style.right = dx < 0 ? "auto" : "12px";
          hint.style.top = dy < 0 ? (stageEl.classList.contains("has-sheet") ? "72px" : "12px") : "auto"; hint.style.bottom = dy < 0 ? "auto" : "12px";
        } else if (hint) hint.remove();
      }
    }
    function animateTo(target, instant) {
      cancelAnimationFrame(vbAnim);
      const from = vb || target, t0 = performance.now(), dur = instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650;
      const step = now => {
        const p = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - p, 3);
        vb = from.map((v, i) => v + (target[i] - v) * e);
        svg.setAttribute("viewBox", vb.map(v => v.toFixed(1)).join(" "));
        placePins();
        if (p < 1) vbAnim = requestAnimationFrame(step);
      };
      vbAnim = requestAnimationFrame(step);
    }

    // ---- painel / gaveta ----
    function filmRow(it) {
      const li = element("li"), a = link("", "#acervo"), f = it.film;
      a.setAttribute("data-archive-route", filmProfileHref(f)); a.setAttribute("aria-haspopup", "dialog");
      if (f.awards && f.awards.length) { const tr = trophyIcon(); tr.classList.add("schools-map-film-icon"); a.append(tr); }
      const tw = element("span"); tw.className = "film-row-title"; tw.append(element("span", f.title));
      if (f.awards && f.awards.length) { const aw = element("span", f.awards[0].replace(/^1º lugar · /, "")); aw.className = "film-row-award"; tw.append(aw); }
      if (it.school || it.city) { const sc = element("span", [it.school, it.city].filter(Boolean).join(" · ")); sc.className = "film-row-school"; tw.append(sc); }
      const y = element("span", f.edition.year); y.className = "schools-map-film-year";
      a.append(tw, y); li.append(a);
      return li;
    }
    const unitS = () => scale === "regional" ? ["scaleCity", "scaleCities"] : scale === "nacional" ? ["scaleState", "scaleStates"] : ["scaleCountry", "scaleCountries"];
    const KEYS = {regional: {show: "scaleShowRegional", all: "scaleSulFluminense", list: "scaleListCities", back: "scaleAllCities"}, nacional: {show: "scaleShowNational", all: "scaleBrazil", list: "scaleListStates", back: "scaleAllStates"}, internacional: {show: "scaleShowInternational", all: "scaleWorld", list: "scaleListCountries", back: "scaleAllCountries"}};
    const K = k => t(KEYS[scale][k]);
    const abbr = n => { const w = n.split(/s+/).filter(x => x.length > 2); return (w.length > 1 ? w.map(x => x[0]).join("") : n.slice(0, 3)).toUpperCase(); };
    const schoolsOf = items => new Set(items.map(i => i.school).filter(Boolean)).size;
    function renderList() {
      const frag = document.createDocumentFragment();
      if (!focus || (sheetOn() && sheetSt === "list")) {
        const head = element("div"); head.className = "panel-summary-head";
        head.append(element("h4", plural(data.regions.length, ...unitS())), element("span", plural(data.total, "shortSingular", "shortPlural")));
        const grid = element("ul"); grid.className = "regions-grid";
        for (const r of stepItems()) {
          const li = element("li"), btn = element("button"); btn.type = "button"; btn.className = "region-card-btn";
          const emo = element("span", r.none ? "?" : ""); emo.className = "region-card-emoji sc-code";
          if (!r.none) { emo.append(silhouette(r.region)); btn.dataset.r = r.region.id; }
          const nm = element("span", r.none ? t("scaleNoPlace") : regionName(r.region, scale)); nm.className = "region-card-name";
          const aw = r.items.some(it => it.film.awards && it.film.awards.length);
          const tg = element("span", plural(r.items.length, "shortSingular", "shortPlural")); tg.className = "region-card-tag"; if (aw) tg.append(" · ", trophyIcon());
          btn.append(emo, nm, tg);
          btn.addEventListener("click", () => { if (sheetOn()) setSheetState("films", true); setFocus(r); });
          if (!r.none) { btn.addEventListener("mouseenter", () => hoverRegion(r.region.id, true)); btn.addEventListener("mouseleave", () => hoverRegion(r.region.id, false)); }
          li.append(btn); grid.append(li);
        }
        if (!data.total) grid.append(element("p", t("mapEmpty")));
        frag.append(head, grid);
      } else {
        const nav = element("div"); nav.className = "district-nav-bar";
        const back = element("button", K("back")); back.type = "button"; back.className = "district-back-btn";
        back.addEventListener("click", () => setFocus(null));
        const steps = element("div"); steps.className = "district-step-btns";
        for (const [lbl, d] of [["‹", -1], ["›", 1]]) { const b = element("button", lbl); b.type = "button"; b.addEventListener("click", () => step(d)); steps.append(b); }
        nav.append(back, steps);
        const hero = element("div"); hero.className = "district-hero-card"; hero.append(element("h4", focus.none ? t("scaleNoPlace") : regionName(focus.region, scale)));
        if (!focus.none) { const km = element("span", kmText(focus.region)); km.className = "sc-km"; hero.append(km); }
        const head = element("div"); head.className = "panel-summary-head"; head.append(element("h4", plural(focus.items.length, "shortSingular", "shortPlural")));
        if (!focus.none && schoolsOf(focus.items)) head.append(element("span", plural(schoolsOf(focus.items), "schoolSingular", "schoolPlural")));
        frag.append(nav, hero, head);
        if (focus.none) { const p = element("p", t("scaleNoPlaceNote")); p.className = "sc-note"; frag.append(p); }
        const ul = element("ul"); ul.className = "schools-map-films"; focus.items.forEach(it => ul.append(filmRow(it))); frag.append(ul);
      }
      if (data.total) {
        const foot = element("div"); foot.className = "sc-foot";
        const share = element("button", t("scaleShare")); share.type = "button"; share.className = "sc-share";
        share.addEventListener("click", () => shareView(share));
        const more = link(t("scaleSeeArchive") + " →", "#acervo", "sc-archive"); more.setAttribute("data-archive-route", "?acervo=filmes&mostra=" + scale + "#acervo");
        foot.append(share, more); frag.append(foot);
      }
      listEl.replaceChildren(frag);
      panel.scrollTop = 0;
    }
    function renderCaption() {
      wrap.querySelector(".sc-badge").textContent = K("show");
      wrap.querySelector(".sc-place").textContent = focus ? (focus.none ? t("scaleNoPlace") : regionName(focus.region, scale)) : K("all") + " · " + plural(data.regions.length, ...unitS());
      wrap.querySelector(".sc-count").textContent = plural(focus ? focus.items.length : data.total, "shortSingular", "shortPlural");
    }
    const viewParam = () => scale === "local" ? "" : scale + (focus && !focus.none ? ":" + focus.region.id : "");
    function viewUrl() {
      const u = new URL(location.href); u.search = ""; u.hash = "mapa-das-escolas";
      const v = viewParam(); if (v) u.searchParams.set("mapa", v);
      return u.href;
    }
    function syncUrl() {
      if (!["http:", "https:"].includes(location.protocol)) return;
      const u = new URL(location.href), v = viewParam();
      if (v) u.searchParams.set("mapa", v); else u.searchParams.delete("mapa");
      if (u.href !== location.href) try { history.replaceState(history.state, "", u); } catch (_e) {}
    }
    async function shareView(btn) {
      const url = viewUrl(), title = "FestCine · " + K("show") + (focus && !focus.none ? " · " + regionName(focus.region, scale) : "");
      try {
        if (navigator.share && matchMedia("(pointer:coarse)").matches) { await navigator.share({title, url}); return; }
        await navigator.clipboard.writeText(url);
        const old = btn.textContent; btn.textContent = "✓ " + t("scaleCopied"); btn.classList.add("is-done");
        setTimeout(() => { btn.textContent = old; btn.classList.remove("is-done"); }, 1800);
      } catch (_e) { prompt(t("scaleShare"), url); }
    }
    function setFocus(r) {
      focus = r || null;
      svg.classList.toggle("has-focus", !!(focus && !focus.none));
      svg.querySelectorAll(".sc-top.is-on,.sc-arc.is-on").forEach(u => u.classList.remove("is-on"));
      if (focus && !focus.none) svg.querySelectorAll(`[data-r="${focus.region.id}"]`).forEach(u => u.classList.add("is-on"));
      renderList(); renderCaption(); syncBar();
      if (!focus && sheetOn() && sheetSt === "films") setSheetState("map", true);
      animateTo(targetBox());
      syncUrl();
    }
    function step(d) {
      const items = stepItems(); if (!items.length) return;
      const i = focus ? items.findIndex(x => x === focus || (x.region && focus.region && x.region.id === focus.region.id)) : (d > 0 ? -1 : 0);
      setFocus(items[(i + d + items.length) % items.length]);
    }

    // ---- celular: mesmo desenho do mapa local (barra ‹ nome › no topo, cartão embaixo, lista em tela inteira) ----
    const mq = matchMedia("(max-width: 640px)");
    let nav = null, actions = null, disc = null, head = null, sheetSt = "map";
    const sheetOn = () => panel.parentNode === stageEl;
    function setSheetState(st, noRender) {
      if (!sheetOn()) return;
      sheetSt = st; stageEl.dataset.sheet = st; panel.scrollTop = 0;
      if (!noRender) renderList();
      syncBar();
      if (st !== "map") head.querySelector(".map-panel-back").focus({preventScroll: true});
    }
    function syncBar() {
      if (!nav) return;
      nav.querySelector(".md-title").textContent = focus ? (focus.none ? t("scaleNoPlace") : regionName(focus.region, scale)) : K("all");
      nav.querySelector(".md-count").textContent = focus ? plural(focus.items.length, "shortSingular", "shortPlural") + (focus.none ? "" : " · " + kmText(focus.region)) : plural(data.regions.length, ...unitS()) + " · " + plural(data.total, "shortSingular", "shortPlural");
      nav.querySelector(".md-prev").setAttribute("aria-label", t("scalePrev"));
      nav.querySelector(".md-next").setAttribute("aria-label", t("scaleNext"));
      const lb = nav.querySelector(".map-find-school"); lb.setAttribute("aria-label", K("list")); lb.title = lb.getAttribute("aria-label");
      disc.hidden = !focus;
      if (focus) {
        disc.querySelector(".discovery-school").textContent = focus.none ? t("scaleNoPlace") : regionName(focus.region, scale);
        disc.querySelector(".discovery-count").textContent = plural(focus.items.length, "shortSingular", "shortPlural");
        disc.querySelector(".discovery-feature").textContent = focus.items[0] ? focus.items[0].film.title : "";
        disc.querySelector(".discovery-films").textContent = t("mapViewFilms");
      }
      head.querySelector(".map-panel-title").textContent = (sheetSt === "films" ? t("scaleFilmsTitle") : K("list"));
      head.querySelector(".map-panel-back").textContent = t("mapBackToMap").replace(/^↑\s*/, "");
    }
    function applyMobile() {
      if (mq.matches === sheetOn()) return;
      if (mq.matches) {
        if (!nav) {
          nav = element("nav"); nav.className = "map-district-nav";
          nav.innerHTML = '<button type="button" class="md-arrow md-prev">‹</button><span class="md-context" aria-live="polite" aria-atomic="true"><b class="md-title"></b><span class="md-count"></span></span><button type="button" class="md-arrow md-next">›</button><button type="button" class="map-find-school"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></button>';
          nav.querySelector(".md-prev").addEventListener("click", ev => { ev.stopPropagation(); step(-1); });
          nav.querySelector(".md-next").addEventListener("click", ev => { ev.stopPropagation(); step(1); });
          nav.querySelector(".map-find-school").addEventListener("click", ev => { ev.stopPropagation(); setSheetState("list"); });
          actions = element("div"); actions.className = "map-explore-actions";
          actions.innerHTML = '<section class="map-discovery" hidden><div class="discovery-meta" aria-live="polite"><b class="discovery-school"></b><div class="discovery-preview"><span class="discovery-count"></span><strong class="discovery-feature"></strong></div></div><button type="button" class="discovery-films"></button><button type="button" class="discovery-close">×</button></section>';
          disc = actions.querySelector(".map-discovery");
          disc.querySelector(".discovery-close").setAttribute("aria-label", t("scalePrev"));
          disc.querySelector(".discovery-close").addEventListener("click", () => setFocus(null));
          disc.querySelector(".discovery-films").addEventListener("click", () => setSheetState("films"));
          head = element("div"); head.className = "sheet-head";
          head.innerHTML = '<strong class="map-panel-title"></strong><button type="button" class="map-panel-back"></button>';
          head.querySelector(".map-panel-back").addEventListener("click", () => setSheetState("map"));
        }
        panel.prepend(head); panel.classList.add("map-sheet");
        stageEl.prepend(nav); stageEl.append(panel); stageEl.after(actions);
        stageEl.classList.add("has-sheet"); sheetSt = "map"; stageEl.dataset.sheet = "map";
      } else {
        panel.classList.remove("map-sheet"); stageEl.classList.remove("has-sheet"); delete stageEl.dataset.sheet;
        head.remove(); nav.remove(); actions.remove(); wrap.append(panel);
      }
      if (data) { renderList(); syncBar(); animateTo(targetBox(), true); }
    }
    mq.addEventListener ? mq.addEventListener("change", applyMobile) : mq.addListener(applyMobile);

    // ---- trocar de escala ----
    function render() {
      data = collect();
      if (focus) focus = focus.none ? (data.none.length ? {none: true, items: data.none} : null) : data.regions.find(r => r.region.id === focus.region.id) || null;
      drawMap(); renderList(); renderCaption(); syncBar();
      setFocus(focus);
    }
    function renderTabs() {
      tabs.setAttribute("aria-label", t("scaleTabsLabel"));
      tabs.replaceChildren(...SCALES.map(s => {
        const b = element("button", t({local: "scaleLocal", regional: "scaleRegional", nacional: "scaleNational", internacional: "scaleInternational"}[s]));
        const n = films.filter(f => f.show === s && !/título não informado/i.test(f.note || "")).length;
        if (n) { const c = element("span", String(n)); c.className = "scale-tab-n"; c.setAttribute("aria-hidden", "true"); b.append(c); b.setAttribute("aria-label", b.firstChild.textContent + " · " + plural(n, "shortSingular", "shortPlural")); }
        b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(s === scale)); b.className = "scale-tab" + (s === scale ? " is-on" : "");
        b.addEventListener("click", () => setScale(s));
        return b;
      }));
    }
    let filtersHome = null;
    function placeFilters(isLocal) {
      const fl = section.querySelector(".schools-map-filters"); if (!fl) return;
      if (!isLocal && mq.matches) {
        if (fl.parentNode !== panel) { filtersHome = {parent: fl.parentNode, next: fl.nextSibling}; panel.insertBefore(fl, listEl); }
      } else if (filtersHome && fl.parentNode === panel) { filtersHome.parent.insertBefore(fl, filtersHome.next && filtersHome.next.parentNode === filtersHome.parent ? filtersHome.next : null); filtersHome = null; }
    }
    function setScale(s, keepUrl) {
      if (s === scale) return;
      scale = s; focus = null; vb = null;
      renderTabs();
      const isLocal = s === "local";
      localLayout.hidden = isLocal ? false : true; wrap.hidden = isLocal;
      if (!isLocal) { applyMobile(); render(); animateTo(targetBox(), true); }
      placeFilters(isLocal);
      if (!keepUrl) syncUrl();
    }
    stageEl.tabIndex = 0;
    stageEl.addEventListener("keydown", ev => {
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { step(1); ev.preventDefault(); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { step(-1); ev.preventDefault(); }
      else if (ev.key === "Escape" && focus) { setFocus(null); ev.preventDefault(); }
    });
    renderTabs();
    [yearSelect, awardedOnly].forEach(el => el.addEventListener("change", () => { if (scale !== "local") render(); }));
    stageEl.addEventListener("click", ev => { if (ev.target === stageEl || ev.target === svg || ev.target.closest(".sc-ctxg")) { if (focus) setFocus(null); } });
    new ResizeObserver(() => { if (scale !== "local" && data) animateTo(targetBox(), true); }).observe(stageEl);
    {
      const want = new URLSearchParams(location.search).get("mapa");
      if (want) {
        const [sc, id] = want.split(":");
        if (SCALES.includes(sc) && sc !== "local") {
          setScale(sc, true);
          const r = id && data.regions.find(x => x.region.id === id);
          if (r) setFocus(r);
        }
      }
    }
    // número do topo: de quantos estados e países vêm os curtas (conta só o que tem local informado)
    function updateKpi() {
      const states = new Set(["RJ"]), countries = new Set(["BRA"]);
      for (const f of films) {
        if (f.show === "nacional") { const p = placeOf(f, "nacional"); if (p) states.add(p.region.id); }
        if (f.show === "internacional") { const p = placeOf(f, "internacional"); if (p) countries.add(p.region.id); }
      }
      const local = schoolMapData.schools.length;
      const fill = (key, txt) => { const el = document.querySelector('[data-i18n="' + key + '"]'); if (el) el.textContent = txt; };
      fill("kpi3Title", t("kpi3Title").replace("{s}", states.size).replace("{c}", countries.size));
      fill("kpi3Sub", t("kpi3Sub").replace("{n}", local));
    }
    updateKpi();
    window.__festcineScaleLang = () => { renderTabs(); setTimeout(updateKpi, 0); if (scale !== "local") render(); };
  }
  setTimeout(setupScales, 0);
