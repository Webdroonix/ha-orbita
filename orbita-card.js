// Orbita – karta Lovelace: dom jako planeta, domownicy jako księżyce,
// światła jako satelity (klik = przełącz), stream i serwer gry jako statki.
// https://github.com/Webdroonix/ha-orbita
// type: custom:orbita-card
// people: [person.a, ...]  (domyślnie wszyscy)   lights: [light.a, ...]  (domyślnie wszystkie, max 12)
// weather: weather.x  temperature: sensor.x  moon: sensor.x
// stream: binary_sensor.x  stream_nazwa: stream
// mc_online: binary_sensor.x  mc_players: sensor.x  mc_nazwa: Serwer MC
// tryb: script.x | scene.x  tryb_stan: input_boolean.x  tryb_nazwa: Kosmos   (przycisk na planecie)
// jezyk: pl | en  (domyślnie język HA)
const KS_PL = { waxing_crescent: "przybywa (sierp)", first_quarter: "pierwsza kwadra", waxing_gibbous: "przybywa", full_moon: "pełnia", waning_gibbous: "ubywa", last_quarter: "ostatnia kwadra", waning_crescent: "ubywa (sierp)", new_moon: "nów" };
const OKO = { waxing_crescent: "🌒", first_quarter: "🌓", waxing_gibbous: "🌔", full_moon: "🌕", waning_gibbous: "🌖", last_quarter: "🌗", waning_crescent: "🌘", new_moon: "🌑" };
const POGODA = { sunny: "☀️", "clear-night": "🌙", cloudy: "☁️", partlycloudy: "⛅", rainy: "🌧️", pouring: "🌧️", snowy: "🌨️", "snowy-rainy": "🌨️", fog: "🌫️", windy: "💨", lightning: "⛈️", "lightning-rainy": "⛈️", hail: "🌨️" };
const KOLORY = ["#22d3ee", "#a78bfa", "#f472b6", "#fbbf24", "#34d399", "#60a5fa", "#fb7185"];
const KS_EN = { waxing_crescent: "waxing crescent", first_quarter: "first quarter", waxing_gibbous: "waxing gibbous", full_moon: "full moon", waning_gibbous: "waning gibbous", last_quarter: "last quarter", waning_crescent: "waning crescent", new_moon: "new moon" };
const TEKSTY = {
  pl: { dom: "w domu", poza: "poza domem", swiatel: "świateł", niedost: "niedostępne", wl: "włączone", wyl: "wyłączone",
    live: "● NA ŻYWO", offline: "offline", stream: "stream", serwer: "Serwer MC", graczy: "graczy", ksiezyc: "Księżyc",
    tryb: "Kosmos", uklad: "Układ Orbita", kosmos: "w kosmosie", fazy: KS_PL },
  en: { dom: "home", poza: "away", swiatel: "lights", niedost: "unavailable", wl: "on", wyl: "off",
    live: "● LIVE", offline: "offline", stream: "stream", serwer: "Game server", graczy: "players", ksiezyc: "Moon",
    tryb: "Cosmos", uklad: "Orbita system", kosmos: "in space", fazy: KS_EN },
};

class OrbitaCard extends HTMLElement {
  setConfig(c) {
    this.c = Object.assign({ height: 620 }, c || {});
    this._sig = "";
  }
  static getStubConfig() { return {}; }
  get ludzieIds() { return this.c.people || Object.keys(this._h.states).filter((e) => e.startsWith("person.")); }
  get swiatlaIds() { return this.c.lights || Object.keys(this._h.states).filter((e) => e.startsWith("light.")).slice(0, 12); }
  get T() {
    const j = (this.c.jezyk || this._h?.locale?.language || this._h?.language || "pl").slice(0, 2);
    return TEKSTY[j] || TEKSTY.en;
  }
  getCardSize() { return 8; }
  connectedCallback() {
    if (this._ro) return;
    this._ro = new ResizeObserver(() => { const m = (this.clientWidth || 1000) < 620; if (m !== this._mob) this.render(); });
    this._ro.observe(this);
  }
  disconnectedCallback() { this._ro?.disconnect(); this._ro = null; }
  set hass(h) {
    this._h = h;
    const ids = [...this.ludzieIds, ...this.swiatlaIds, this.c.stream, this.c.mc_players, this.c.mc_online, this.c.temperature, this.c.weather, this.c.moon, this.c.tryb_stan].filter(Boolean);
    const sig = ids.map((e) => { const s = h.states[e]; return s ? s.state + (s.attributes.entity_picture || "") : "x"; }).join("|");
    if (sig === this._sig) return;
    this._sig = sig;
    this.render();
  }
  st(e) { return e && this._h.states[e]; }
  imie(e) { const s = this.st(e); return (s && (s.attributes.friendly_name || e)) || e; }
  more(e) { this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: e } })); }

  render() {
    if (!this._h) return;
    const mob = (this.clientWidth || 1000) < 620;
    this._mob = mob;
    const W = mob ? 530 : 1000, H = mob ? 760 : this.c.height, cx = W / 2, cy = mob ? 370 : H / 2;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const temp = this.st(this.c.temperature), pog = this.st(this.c.weather), ks = this.st(this.c.moon);
    const live = this.st(this.c.stream)?.state === "on";
    const mcOn = this.st(this.c.mc_online)?.state === "on";
    const gracze = this.st(this.c.mc_players)?.state ?? "0";
    const kosmos = this.st(this.c.tryb_stan)?.state === "on";
    const T = this.T, trybN = this.c.tryb_nazwa || T.tryb;

    // księżyce = domownicy: w domu bliska orbita, poza domem daleka
    const ludzie = this.ludzieIds.map((e, i) => {
      const s = this.st(e); const dom = s?.state === "home";
      return { e, i, dom, s, nazwa: (s?.attributes.friendly_name || e).split(" ")[0], pic: s?.attributes.entity_picture, gdzie: dom ? T.dom : (!s ? "?" : s.state === "not_home" ? T.poza : (this._h.formatEntityState?.(s) || s.state)) };
    });
    const bliscy = ludzie.filter((p) => p.dom), dalecy = ludzie.filter((p) => !p.dom);
    const R1 = mob ? 142 : 155, R2 = mob ? 212 : 218, RS = mob ? 92 : 105;

    let defs = `<defs>
      <radialGradient id="pl" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".45" stop-color="#3b82f6"/><stop offset=".8" stop-color="#4c1d95"/><stop offset="1" stop-color="#1e1040"/></radialGradient>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#38bdf8" stop-opacity=".4"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
      <filter id="blask"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    ludzie.forEach((p) => { if (p.pic) defs += `<clipPath id="k${p.i}"><circle r="26"/></clipPath>`; });
    defs += `</defs>`;

    const ksiezyc = (p, k, n, R, czas, off = 0) => {
      const kol = KOLORY[p.i % KOLORY.length];
      const start = (360 / Math.max(n, 1)) * k + off;
      const wn = p.pic
        ? `<image href="${p.pic}" x="-26" y="-26" width="52" height="52" clip-path="url(#k${p.i})" preserveAspectRatio="xMidYMid slice"/>`
        : `<text y="9" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">${p.nazwa[0] || "?"}</text>`;
      return `<g class="orb" style="--start:${start}deg;--czas:${czas}s">
        <g transform="translate(${R},0)"><g class="kontra" style="--start:${start}deg;--czas:${czas}s">
          <g class="klik" data-e="${p.e}">
            <circle r="31" fill="${kol}" opacity=".25" filter="url(#blask)"/>
            <circle r="28" fill="#0d1330" stroke="${kol}" stroke-width="3"/>${wn}
            <text y="50" text-anchor="middle" class="et">${p.nazwa}</text>
            <text y="66" text-anchor="middle" class="et2">${p.dom ? "🏠 " + T.dom : "🚀 " + p.gdzie}</text>
          </g></g></g></g>`;
    };

    // satelity = światła (na stałych pozycjach na pierścieniu, klik = toggle)
    const lista = this.swiatlaIds;
    const swiatla = lista.map((e, i, a) => {
      const s = this.st(e); const on = s?.state === "on"; const off = !s || s.state === "unavailable";
      const kat = (-90 + (360 / a.length) * i) * Math.PI / 180;
      const x = cx + Math.cos(kat) * RS * 1.0, y = cy + Math.sin(kat) * RS * 1.0;
      let kol = "#fbbf24";
      if (on && s.attributes.rgb_color) kol = `rgb(${s.attributes.rgb_color.join(",")})`;
      const nazwa = (s?.attributes.friendly_name || e).replace(/^light\./, "");
      return `<g class="sat klik ${on ? "on" : ""} ${off ? "nied" : ""}" data-t="${e}" transform="translate(${x},${y})">
        <title>${nazwa}: ${off ? T.niedost : on ? T.wl : T.wyl}</title>
        ${on ? `<circle r="15" fill="${kol}" opacity=".45" filter="url(#blask)"/>` : ""}
        <rect x="-8" y="-8" width="16" height="16" rx="4" fill="${on ? kol : "#2a3160"}" stroke="${on ? "#fff" : "#5b6488"}" stroke-width="1.5" transform="rotate(45)"/>
        <line x1="-17" y1="0" x2="-10" y2="0" stroke="#7c87b3" stroke-width="2"/><line x1="10" y1="0" x2="17" y2="0" stroke="#7c87b3" stroke-width="2"/>
      </g>`;
    }).join("");
    const ileOn = lista.filter((e) => this.st(e)?.state === "on").length;

    // gwiazdy tła (stałe, z ziarna)
    let gw = "", z = 7; const los = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 110; i++) gw += `<circle cx="${(los() * W).toFixed(0)}" cy="${(los() * H).toFixed(0)}" r="${(los() * 1.4 + .3).toFixed(1)}" fill="#fff" class="gw" style="animation-delay:${(los() * 5).toFixed(1)}s"/>`;

    const t = temp ? `${Math.round(parseFloat(temp.state))}°` : "";
    const ikona = pog ? (POGODA[pog.state] || "🌡️") : "";

    this.shadowRoot.innerHTML = `
    <style>
      :host { display:block; }
      ha-card { overflow:hidden; border-radius: var(--ha-card-border-radius, 22px);
        background: radial-gradient(ellipse at 30% 20%, rgba(124,58,237,.35), transparent 60%), radial-gradient(ellipse at 80% 90%, rgba(6,182,212,.25), transparent 55%), #060a1c; }
      svg { width:100%; height:auto; display:block; font-family: var(--paper-font-body1_-_font-family, system-ui); }
      .gw { animation: migaj 4s ease-in-out infinite alternate; } @keyframes migaj { from{opacity:.15} to{opacity:.9} }
      .orb { transform-origin:0 0; transform: translate(${cx}px,${cy}px) rotate(var(--start)); animation: kraz var(--czas) linear infinite; }
      @keyframes kraz { from { transform: translate(${cx}px,${cy}px) rotate(var(--start)); } to { transform: translate(${cx}px,${cy}px) rotate(calc(var(--start) + 360deg)); } }
      .kontra { transform-origin:0 0; animation: kontra var(--czas) linear infinite; }
      @keyframes kontra { from { transform: rotate(calc(-1 * var(--start))); } to { transform: rotate(calc(-1 * var(--start) - 360deg)); } }
      .klik { cursor:pointer; } .klik:hover { filter: brightness(1.3); }
      .et { fill:#e6ecff; font-size:${mob ? 19 : 15}px; font-weight:600; } .et2 { fill:#a5b0d6; font-size:${mob ? 15 : 12}px; }
      .tor { fill:none; stroke: rgba(167,139,250,.25); stroke-width:1.5; stroke-dasharray: 3 7; }
      .sat.nied { opacity:.35; } .sat.on rect { animation: puls 2.4s ease-in-out infinite; }
      @keyframes puls { 50% { opacity:.7 } }
      .napis { fill:#e6ecff; paint-order:stroke; stroke:rgba(5,8,22,.55); stroke-width:3px; } .maly { fill:#c7d2fe; font-size:${mob ? 15 : 13}px; paint-order:stroke; stroke:rgba(5,8,22,.6); stroke-width:3px; }
      .live { animation: miga 1.2s steps(2) infinite; } @keyframes miga { 50% { opacity:.3 } }
      .wiazka { animation: wiazka 2s ease-out infinite; transform-origin: center; } @keyframes wiazka { from{opacity:.9} to{opacity:0} }
      .rakieta { animation: lot 6s ease-in-out infinite alternate; } @keyframes lot { from{transform:translateY(0)} to{transform:translateY(-10px)} }
      .pierscien { animation: obrot 40s linear infinite; transform-origin:${cx}px ${cy}px; } @keyframes obrot { to { transform: rotate(360deg); } }
      .przycisk rect { fill: ${kosmos ? "rgba(167,139,250,.55)" : "rgba(34,211,238,.18)"}; stroke: ${kosmos ? "#c4b5fd" : "#22d3ee"}; }
      @media (prefers-reduced-motion: reduce) { .orb,.kontra,.gw,.pierscien,.rakieta,.wiazka,.live { animation:none !important; } }
    </style>
    <ha-card>
      <svg viewBox="0 0 ${W} ${H}">
        ${defs}${gw}
        <circle cx="${cx}" cy="${cy}" r="${R1}" class="tor"/><circle cx="${cx}" cy="${cy}" r="${R2}" class="tor"/>
        <g class="pierscien"><circle cx="${cx}" cy="${cy}" r="${RS}" fill="none" stroke="rgba(103,232,249,.3)" stroke-width="10"/></g>
        <circle cx="${cx}" cy="${cy}" r="95" fill="url(#glow)"/>
        <circle cx="${cx}" cy="${cy}" r="68" fill="url(#pl)"/>
        <g opacity=".15" fill="#fff"><ellipse cx="${cx - 6}" cy="${cy - 26}" rx="56" ry="6"/><ellipse cx="${cx + 4}" cy="${cy + 14}" rx="60" ry="5"/></g>
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" class="napis" font-size="30" font-weight="700">${ikona} ${t}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="maly">💡 ${ileOn}/${lista.length} ${T.swiatel}</text>
        ${this.c.tryb ? `<g class="przycisk klik" data-s="${this.c.tryb}" transform="translate(${cx - 46},${cy + 30})"><rect width="92" height="24" rx="12" stroke-width="1.5"/><text x="46" y="16.5" text-anchor="middle" font-size="12" fill="#e6ecff" font-weight="600">🚀 ${trybN}${kosmos ? " ON" : ""}</text></g>` : ""}
        ${swiatla}
        ${bliscy.map((p, k) => ksiezyc(p, k, bliscy.length, R1, 60)).join("")}
        ${dalecy.map((p, k) => ksiezyc(p, k, dalecy.length, R2, 110, 90)).join("")}
        <!-- statek: stream -->
        ${this.c.stream ? `<g class="klik" data-e="${this.c.stream}" transform="translate(${mob ? 40 : 70},${mob ? 50 : 70})">
          ${live ? `<circle r="30" fill="none" stroke="#fb7185" stroke-width="3" class="wiazka"/>` : ""}
          <circle r="22" fill="${live ? "#be123c" : "#2a3160"}" stroke="${live ? "#fb7185" : "#5b6488"}" stroke-width="2"/>
          <text y="8" text-anchor="middle" font-size="22">📡</text>
          <text x="34" y="-2" class="napis ${live ? "live" : ""}" font-size="16" font-weight="700">${live ? T.live : T.offline}</text>
          <text x="34" y="16" class="maly">${this.c.stream_nazwa || T.stream}</text></g>` : ""}
        <!-- statek: serwer MC -->
        ${this.c.mc_online ? `<g class="klik" data-e="${this.c.mc_players || this.c.mc_online}" transform="translate(${mob ? 300 : W - 200},${mob ? 50 : 70})">
          <g class="rakieta"><circle r="22" fill="${mcOn ? "#065f46" : "#2a3160"}" stroke="${mcOn ? "#34d399" : "#5b6488"}" stroke-width="2"/>
          <text y="8" text-anchor="middle" font-size="22">🪐</text></g>
          <text x="34" y="-2" class="napis" font-size="16" font-weight="700">${this.c.mc_nazwa || T.serwer}</text>
          <text x="34" y="16" class="maly">${mcOn ? `online · ${T.graczy}: ${gracze}` : T.offline}</text></g>` : ""}
        <!-- księżyc -->
        ${ks ? `<g class="klik" data-e="${this.c.moon}" transform="translate(${mob ? 40 : W - 200},${H - (mob ? 90 : 60)})"><text font-size="30" y="10">${OKO[ks.state] || "🌙"}</text>
          <text x="44" y="-2" class="napis" font-size="15" font-weight="600">${T.ksiezyc}</text><text x="44" y="16" class="maly">${T.fazy[ks.state] || ks.state}</text></g>` : ""}
        <text x="${mob ? 40 : 40}" y="${H - (mob ? 30 : 30)}" class="maly">🪐 ${T.uklad} · ${bliscy.length} ${T.dom} · ${dalecy.length} ${T.kosmos}</text>
      </svg>
    </ha-card>`;

    this.shadowRoot.querySelectorAll("[data-e]").forEach((el) => el.addEventListener("click", (ev) => { ev.stopPropagation(); this.more(el.dataset.e); }));
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => el.addEventListener("click", (ev) => {
      ev.stopPropagation(); const s = this.st(el.dataset.t); if (!s || s.state === "unavailable") return this.more(el.dataset.t);
      this._h.callService("light", "toggle", { entity_id: el.dataset.t });
    }));
    this.shadowRoot.querySelectorAll("[data-s]").forEach((el) => el.addEventListener("click", (ev) => {
      ev.stopPropagation(); const e = el.dataset.s, d = e.split(".")[0];
      this._h.callService(["script", "scene", "automation"].includes(d) ? d : "homeassistant", d === "automation" ? "trigger" : "turn_on", { entity_id: e });
    }));
  }
}
if (!customElements.get("orbita-card")) {
  customElements.define("orbita-card", OrbitaCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "orbita-card", name: "Orbita – układ domu", preview: true,
    description: "Dom jako planeta, domownicy jako księżyce, światła jako satelity (klik = przełącz)." });
}
