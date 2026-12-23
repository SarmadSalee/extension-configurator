/* Aanbouw-configurator: keuzes, prijs, fotovoorbeeld, delen en offerte. */
(() => {
"use strict";
const C = window.CONFIG, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const GROEPEN = ["type", "gevel", "deur", "kleur", "dak", "zijwand"];
const start = () => ({
  breedte: C.maten.breedte.start, diepte: C.maten.diepte.start, hoogte: C.maten.hoogte.start,
  type: "steen", gevel: "steen", deur: "schuif", kleur: "antraciet", dak: "licht", zijwand: "ceder",
  opties: C.opties.filter(o => o.aan).map(o => o.id), dag: false, rond: false,
});
let S = start(), dims = false, schoon = false;
const get = (g, id = S[g]) => C[g].find(o => o.id === id);
const heeft = id => S.opties.includes(id);
const m = v => v.toFixed(2).replace(".", ",");
const euro = v => "€ " + Math.round(v).toLocaleString("nl-NL") + ",-";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- prijs ---------- */
function regels() {
  const vloer = S.breedte * S.diepte, gevelM2 = (S.breedte + 2 * S.diepte) * S.hoogte;
  const p = o => (o.prijs || 0) + (o.perM2 || 0) * vloer + (o.perM2Gevel || 0) * gevelM2 + (o.perMeter || 0) * S.breedte;
  const r = [[`${get("type").kort} ${m(S.breedte)} x ${m(S.diepte)} x ${m(S.hoogte)} m`, p(get("type")) + (S.hoogte - 2.7) * C.hoogteToeslagPerM2 * vloer]];
  if (S.type !== "serre") r.push([`Gevel: ${get("gevel").label}`, p(get("gevel"))]);
  r.push([`${get("deur").label}, ${get("kleur").label} ${get("kleur").ral}`, p(get("deur")) + p(get("kleur"))]);
  r.push([get("dak").label, p(get("dak"))]);
  r.push([`Zijwanden: ${get("zijwand").label}`, p(get("zijwand"))]);
  C.opties.filter(o => heeft(o.id)).forEach(o => r.push([o.label, p(o)]));
  r.push(["Montage", C.montage]);
  return r;
}
const totaal = () => Math.round(regels().reduce((a, r) => a + r[1], 0) / C.afronden) * C.afronden;
const optiePrijs = o => euro((o.prijs || 0) + (o.perM2 || 0) * S.breedte * S.diepte);

/* ---------- paneel ---------- */
const STAPPEN = [["1. Type & Maat", "type"], ["2. Gevel & Kozijnen", "gevel"], ["3. Dak & Lichtstraat", "dak"], ["4. Opties & Afwerking", "zijwand"]];
const kaarten = g => C[g].map(o => `<button class="card" role="radio" data-g="${g}" data-id="${o.id}"><img src="images/cards/${o.img}.webp" alt=""><span></span></button>`).join("");
function bouw() {
  $("#steps").innerHTML = STAPPEN.map(([t, s]) => `<button data-naar="${s}">${esc(t)}</button>`).join('<svg viewBox="0 0 5 9"><path d="M.8.8l3.4 3.7L.8 8.2"/></svg>');
  $("#scroll").innerHTML = `
  <section class="sec" id="sec-type"><h2>TYPE AANBOUW</h2><div class="grid" role="radiogroup" aria-label="Type aanbouw">${kaarten("type")}</div></section>
  <section class="sec" id="sec-maat"><h2>AFMETINGEN</h2><div class="maten">${Object.entries(C.maten).map(([k, o]) => `
    <div class="maat"><label for="r-${k}">${o.label}</label><div><input type="range" id="r-${k}" data-maat="${k}" min="${o.min}" max="${o.max}" step="${o.stap}"><input type="text" inputmode="decimal" id="t-${k}" data-maat="${k}" aria-label="${o.label} in meters"></div></div>`).join("")}</div></section>
  <section class="sec" id="sec-gevel"><h2>GEVELBEKLEDING</h2><div class="grid" role="radiogroup" aria-label="Gevelbekleding">${kaarten("gevel")}</div><p class="note" id="nvt" hidden>Een glazen serre heeft geen gevelbekleding. Kies je er toch een, dan wordt het type Modern Platdak.</p></section>
  <section class="sec" id="sec-deur"><h2>KOZIJNEN &amp; DEUREN</h2><div class="grid" role="radiogroup" aria-label="Kozijnen en deuren">${kaarten("deur")}<div class="kleuren" role="radiogroup" aria-label="Kleur kozijn">${C.kleur.map(k => `<button class="kleur" role="radio" data-g="kleur" data-id="${k.id}"><i style="background:${k.hex}"></i><span>${k.label}<small>${k.ral}</small></span></button>`).join("")}</div></div></section>
  <section class="sec" id="sec-dak"><h2>DAKOPTIES</h2><div class="grid" role="radiogroup" aria-label="Dakopties">${kaarten("dak")}</div></section>
  <section class="sec" id="sec-zijwand"><h2>ZIJWANDEN</h2><div class="grid" role="radiogroup" aria-label="Zijwanden">${kaarten("zijwand")}</div></section>
  <section class="sec" id="sec-opties"><h2>VERLICHTING &amp; AFWERKING</h2><div class="opts">${C.opties.map(o => `<button class="opt" role="checkbox" data-optie="${o.id}"><i></i><span>${o.label}<small>${o.uitleg}</small></span><em></em></button>`).join("")}</div></section>
  <button class="reset" id="reset">Opnieuw beginnen</button>`;
}
const HOTS = [ // plek op de foto (896 x 756)
  ["dak", 491, 296, "Dak & Lichtstraat", () => get("dak").hot, "dak"],
  ["gevel", 214, 334.5, "Gevelbekleding", () => S.type === "serre" ? "Volledig glas" : get("gevel").hot, "gevel"],
  ["deur", 447, 457.5, "Kozijnen & Deuren", () => `${get("deur").hot} (${get("kleur").label})`, "deur"],
  ["zijwand", 787, 427.5, "Zijwanden", () => get("zijwand").label, "zijwand"],
  ["licht", 693, 534, "Verlichting", () => heeft("wand") && S.type !== "serre" ? "Wandarmaturen" : heeft("spots") ? "Led-spots" : "Geen verlichting", "opties"],
];
$("#hots").innerHTML = HOTS.map(h => `<button class="hot" data-hot="${h[0]}" data-naar="${h[5]}" aria-label="${esc(h[3])}"><i></i><span><b>${esc(h[3])}</b><em style="font-style:normal"></em></span></button>`).join("");

let getoond = null, prijsRaf;
function toonPrijs(doel) {
  cancelAnimationFrame(prijsRaf);
  const van = getoond ?? doel, t0 = performance.now();
  const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 350)); getoond = van + (doel - van) * (1 - (1 - k) ** 3); $("#prijs").textContent = euro(getoond); if (k < 1) prijsRaf = requestAnimationFrame(f); };
  if (van === doel) { getoond = doel; $("#prijs").textContent = euro(doel); } else prijsRaf = requestAnimationFrame(f);
}
function toon() {
  const serre = S.type === "serre";
  $$("[data-g]").forEach(b => {
    const g = b.dataset.g, aan = S[g] === b.dataset.id && !(serre && g === "gevel");
    b.setAttribute("aria-checked", aan);
    if (g !== "kleur") { const o = get(g, b.dataset.id); b.lastElementChild.textContent = o.label + (o.toonKleur ? ` (${get("kleur").label})` : ""); }
  });
  $$("[data-optie]").forEach(b => { b.setAttribute("aria-checked", heeft(b.dataset.optie)); b.querySelector("em").textContent = optiePrijs(C.opties.find(o => o.id === b.dataset.optie)); });
  $("#sec-gevel").classList.toggle("nvt", serre); $("#nvt").hidden = !serre;
  for (const k in C.maten) {
    const o = C.maten[k], r = $("#r-" + k), t = $("#t-" + k);
    r.value = S[k]; r.style.setProperty("--p", (S[k] - o.min) / (o.max - o.min) * 100 + "%"); r.setAttribute("aria-valuetext", m(S[k]) + " meter");
    if (document.activeElement !== t) t.value = m(S[k]) + " m";
  }
  $("#s1").textContent = `${get("type").kort} • ${m(S.breedte)} x ${m(S.diepte)} m`;
  const kort = [serre ? "" : get("gevel").kort, `${get("deur").kort} ${get("kleur").label}`, get("dak").kort, ...C.opties.filter(o => heeft(o.id)).map(o => o.kort)].filter(Boolean).join(" • ");
  $("#s2").textContent = kort; $("#s2").title = kort;
  toonPrijs(totaal());
  HOTS.forEach(h => {
    const b = $(`[data-hot="${h[0]}"]`); b.querySelector("em").textContent = h[4]();
    b.style.left = (h[0] === "zijwand" ? Math.min(791, h[1] + kx(812) - 812) : h[0] === "deur" || h[0] === "dak" ? h[1] : kx(h[1])) / 8.96 + "%"; b.style.top = ky(h[2]) / 7.56 + "%";
  });
  $("#hots").hidden = schoon; $("#tfoto").setAttribute("aria-pressed", schoon && !S.rond);
  $("#tdag").setAttribute("aria-pressed", S.dag); $("#tmaat").setAttribute("aria-pressed", dims);
  tekenMaten(); teken(); toonRond();
}

/* ---------- foto: lagen stapelen, daarna meebewegen met de maten ---------- */
const view = $("#view"), vx = view.getContext("2d"), fade = $("#fade"), fxc = fade.getContext("2d");
const buf = Object.assign(document.createElement("canvas"), { width: 1792, height: 1512 }), bx = buf.getContext("2d");
const cache = {};
const laad = n => cache[n] ||= new Promise((ok, nee) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[n]; nee(new Error(n)); }; i.src = `images/scene/${n}.webp`; });
// Kolommen/rijen van de foto die samen de aanbouw vormen; alleen die rekken mee.
const schaalX = () => 1 + .15 * Math.tanh((S.breedte / 6.2 - 1) * 1.7);
const schaalY = () => 1 + .85 * (S.hoogte / 2.7 - 1);
const stuk = (v, van, naar) => { let i = 1; while (i < van.length - 1 && v > van[i]) i++; return naar[i - 1] + (v - van[i - 1]) * (naar[i] - naar[i - 1]) / (van[i] - van[i - 1]); };
const X0 = [0, 102, 812, 896], Y0 = [0, 130, 318, 614, 756];
const X1 = () => { const s = schaalX(); return [0, 457 - 355 * s, 457 + 355 * s, 896]; };
const Y1 = () => { const d = 614 - 296 * schaalY() - 318; return [0, 130 + d, 318 + d, 614, 756]; };
const kx = x => stuk(x, X0, X1()), ky = y => stuk(y, Y0, Y1());

const RGB = { antraciet: { avond: [47, 52, 60], dag: [62, 68, 77] }, zwart: { avond: [22, 23, 25], dag: [32, 33, 35] }, wit: { avond: [196, 201, 207], dag: [238, 240, 241] } };
const kleurStr = (c, f) => `rgb(${c.map(v => Math.min(255, Math.round(v * f))).join()})`;
function balk(g, c, x, y, w, h) { // profiel met licht/donker randje
  const v = w < h, q = v ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
  q.addColorStop(0, kleurStr(c, 1.18)); q.addColorStop(.22, kleurStr(c, 1)); q.addColorStop(.75, kleurStr(c, .93)); q.addColorStop(1, kleurStr(c, .6));
  g.fillStyle = q; g.fillRect(x, y, w, h);
}
function paneel(g, c, x, y, w, h, d) { // deurvleugel
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + d, y + d, w - 2 * d, 2.2); g.fillRect(x + d, y + d, 1.6, h - 2 * d);
  balk(g, c, x, y, w, d); balk(g, c, x, y + h - d * 1.25, w, d * 1.25); balk(g, c, x, y, d, h); balk(g, c, x + w - d, y, d, h);
  g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x + w - .5, y, 1, h);
}
function deuren(g, c, soort) {
  const L = 232.3, R = 682.7, T = 370.3, H = 228.9, n = 4, w = (R - L) / n;
  const metaal = (x, y) => { g.fillStyle = "#c9cdd0"; g.fillRect(x, y, 2, 15); g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x + 2, y, .8, 15); };
  if (soort === "vouw") {
    for (let i = 0; i < n; i++) paneel(g, c, L + i * w, T, w, H, 7.5);
    [1, 3].forEach(i => { for (const y of [390, 482, 574]) { balk(g, c, L + i * w - 1.8, y, 3.6, 11); } });
    metaal(L + 2 * w - 4.6, 480); metaal(L + 2 * w + 3, 480);
  } else if (soort === "tuin") {
    for (let i = 0; i < n; i++) {
      const x = L + i * w, deur = i === 1 || i === 2, d = deur ? 10 : 7;
      const onder = deur ? 34 : 7;
      if (deur) { g.fillStyle = kleurStr(c, .98); g.fillRect(x + d, T + H - onder, w - 2 * d, onder - d); balk(g, c, x + d, T + H - onder, w - 2 * d, 3); }
      const hh = H - onder - d; // roeden
      balk(g, c, x + w / 2 - 1.4, T + d, 2.8, hh); for (const k of [1, 2, 3]) balk(g, c, x + d, T + d + hh * k / 4 - 1.4, w - 2 * d, 2.8);
      paneel(g, c, x, T, w, H, d);
    }
    metaal(L + 2 * w - 6.5, 478); metaal(L + 2 * w + 4.5, 478);
  }
}
function serreGlas(g, c, bron) { // gevelpenanten worden glas
  const doe = (x, w, sx, sw) => { g.save(); g.translate(2 * x + w, 0); g.scale(-1, 1); g.drawImage(bron, sx * 2, 371 * 2, sw * 2, 227 * 2, x, 351, w, 250); g.restore();
    const q = g.createLinearGradient(x, 351, x + w, 600); q.addColorStop(0, "rgba(190,210,235,.2)"); q.addColorStop(.45, "rgba(190,210,235,.02)"); q.addColorStop(1, "rgba(0,0,0,.12)"); g.fillStyle = q; g.fillRect(x, 351, w, 250); };
  doe(101.5, 118.5, 234, 118); doe(696, 115.5, 566, 115);
  balk(g, c, 101.5, 337, 710, 21);
  [[101.5, 59.5], [161, 59], [696, 58], [754, 57.5]].forEach(([x, w]) => paneel(g, c, x, 357, w, 257, 7));
}
function glasDak(g, c, dag) {
  const yv = 319, yb = 285, l = 112, r = 802, il = 150, ir = 764;
  const pad = () => { g.beginPath(); g.moveTo(l, yv); g.lineTo(il, yb); g.lineTo(ir, yb); g.lineTo(r, yv); g.closePath(); };
  const q = g.createLinearGradient(0, yb, 0, yv);
  if (dag) { q.addColorStop(0, "rgba(214,228,240,.66)"); q.addColorStop(1, "rgba(236,243,248,.8)"); } else { q.addColorStop(0, "rgba(126,152,196,.62)"); q.addColorStop(.65, "rgba(170,176,190,.62)"); q.addColorStop(1, "rgba(226,190,140,.7)"); }
  pad(); g.fillStyle = q; g.fill();
  g.save(); pad(); g.clip(); g.fillStyle = "rgba(255,255,255,.13)"; for (let i = 0; i < 4; i++) { const x = 170 + i * 170; g.beginPath(); g.moveTo(x, yv); g.lineTo(x + 60, yb); g.lineTo(x + 105, yb); g.lineTo(x + 45, yv); g.fill(); } g.restore();
  g.lineCap = "butt"; for (let i = 0; i <= 8; i++) { const a = l + (r - l) * i / 8, b = il + (ir - il) * i / 8; g.strokeStyle = kleurStr(c, .62); g.lineWidth = 5; g.beginPath(); g.moveTo(a + .8, yv); g.lineTo(b + .8, yb); g.stroke(); g.strokeStyle = kleurStr(c, 1.05); g.lineWidth = 3.2; g.beginPath(); g.moveTo(a, yv); g.lineTo(b, yb); g.stroke(); }
  balk(g, c, il - 3, yb - 3, ir - il + 6, 5);
}
let beurt = 0, eerste = true, vorige = "";
async function teken() {
  const id = ++beurt, mood = S.dag ? "dag" : "avond", serre = S.type === "serre", lamp = heeft("wand"), namen = [mood];
  if (S.zijwand !== "ceder") namen.push(`zijwand-${S.zijwand}-${mood}`);
  if (!serre && (S.gevel !== "steen" || !lamp)) namen.push(`gevel-${S.gevel}-${mood}-${lamp ? "lamp" : "kaal"}`);
  if (S.kleur !== "antraciet") namen.push(`kozijn-${S.kleur}-${mood}`);
  if (serre) namen.push(`planten-${mood}`);
  let im; try { im = await Promise.all(namen.map(laad)); } catch (e) { melding("Een afbeelding kon niet worden geladen. Controleer de map images/scene."); return; }
  if (id !== beurt) return;
  const sleutel = JSON.stringify([namen, S.deur, S.dak, heeft("spots"), serre]);
  if (sleutel !== vorige) {
    if (!eerste) { fxc.clearRect(0, 0, 1792, 1512); fxc.drawImage(view, 0, 0); fade.getAnimations().forEach(a => a.cancel()); fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 380, easing: "ease-out" }); }
    const c = RGB[S.kleur][mood], planten = serre ? im.pop() : null;
    bx.setTransform(1, 0, 0, 1, 0, 0); im.forEach(i => bx.drawImage(i, 0, 0, 1792, 1512));
    bx.setTransform(2, 0, 0, 2, 0, 0);
    if (serre) serreGlas(bx, c, im[0]);
    if (!heeft("spots")) { bx.fillStyle = S.dag ? "rgba(18,20,26,.16)" : "rgba(10,9,12,.34)"; bx.fillRect(232.3, 370.3, 219.7, 228.7); bx.fillRect(462.3, 370.3, 220.4, 228.7); if (serre) { bx.fillRect(108, 364, 106, 243); bx.fillRect(703, 364, 102, 243); } }
    if (S.deur !== "schuif") deuren(bx, c, S.deur);
    if (S.dak === "glas") glasDak(bx, c, S.dag);
    if (planten) bx.drawImage(planten, 0, 0, 896, 756);
    vorige = sleutel;
  }
  const a = X1().map(v => Math.round(v * 2)), b = Y1().map(v => Math.round(v * 2));
  vx.imageSmoothingQuality = "high";
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) vx.drawImage(buf, X0[i] * 2, Y0[j] * 2, (X0[i + 1] - X0[i]) * 2, (Y0[j + 1] - Y0[j]) * 2, a[i], b[j], a[i + 1] - a[i], b[j + 1] - b[j]);
  eerste = false;
}
function tekenMaten() {
  const d = $("#dims"); if (!dims) { d.innerHTML = ""; return; }
  const l = kx(102), r = kx(812), t = ky(320), y = 631, hx = l - 14;
  const lijn = (a, b, c, e) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}"/>`;
  const chip = (x, y, s) => `<rect x="${x - 26}" y="${y - 9}" width="52" height="18" rx="9"/><text x="${x}" y="${y + 3.6}">${s} m</text>`;
  d.innerHTML = lijn(l, y, r, y) + lijn(l, y - 6, l, y + 6) + lijn(r, y - 6, r, y + 6)
    + lijn(hx, t, hx, 614) + lijn(hx - 6, t, hx + 6, t) + lijn(hx - 6, 614, hx + 6, 614)
    + lijn(r + 2, t - 3, r - 46, t - 47) + lijn(r - 3, t + 2, r + 7, t - 8) + lijn(r - 51, t - 42, r - 41, t - 52)
    + chip((l + r) / 2, y, m(S.breedte)) + chip(Math.max(28, hx), (t + 614) / 2 - 40, m(S.hoogte)) + chip(r - 22, t - 25, m(S.diepte));
}
function pasAan() { // foto vult het vlak, zoals object-fit: cover
  const s = $("#stage"), w = s.clientWidth, h = s.clientHeight, k = Math.max(w / 896, h / 756), p = $("#photo").style;
  p.width = 896 * k + "px"; p.height = 756 * k + "px"; p.left = (w - 896 * k) / 2 + "px"; p.top = (h - 756 * k) * .72 + "px";
}
new ResizeObserver(pasAan).observe($("#stage")); pasAan();

/* ---------- 360°: rond.js en three.js worden pas geladen als ze nodig zijn ---------- */
let rondKlaar = null, hintTimer;
const script = src => new Promise((ok, nee) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); nee(new Error(src)); }; document.head.append(s); });
const hintWeg = () => { clearTimeout(hintTimer); $("#hint").classList.remove("show"); };
const laadRond = () => rondKlaar ||= (async () => {
  if (!window.THREE) await script("vendor/three.min.js");
  if (!THREE.OrbitControls) await script("vendor/OrbitControls.js");
  if (!window.Rond) await script("rond.js");
  try { Rond.start($("#rond"), hintWeg); } catch (e) { $("#rond").replaceChildren(); e.webgl = true; throw e; }
})().catch(e => { rondKlaar = null; throw e; });
async function toonRond() {
  const k = $("#trond"), st = $("#stage"); k.setAttribute("aria-pressed", S.rond);
  if (!S.rond) { if (st.classList.contains("in3d")) { st.classList.remove("in3d"); Rond.uit(); hintWeg(); } return; }
  k.classList.add("bezig");
  try { await laadRond(); } catch (e) { k.classList.remove("bezig"); if (S.rond) { S.rond = false; toon(); melding(e.webgl ? "360° werkt niet in deze browser. Je ziet de foto." : "De 360°-weergave kon niet worden geladen. Probeer het opnieuw."); } return; }
  k.classList.remove("bezig"); if (!S.rond) return;
  Rond.zet(S, dims ? [m(S.breedte) + " m", m(S.diepte) + " m", m(S.hoogte) + " m"] : null);
  if (!st.classList.contains("in3d")) { st.classList.add("in3d"); Rond.aan(); $("#hint").classList.add("show"); clearTimeout(hintTimer); hintTimer = setTimeout(hintWeg, 6000); }
}

/* ---------- opslaan & delen ---------- */
const pak = () => btoa(JSON.stringify({ ...S })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function lees(t) {
  try {
    const o = JSON.parse(atob(t.replace(/-/g, "+").replace(/_/g, "/"))), n = start();
    for (const k in C.maten) if (Number.isFinite(+o[k])) n[k] = klem(k, +o[k]);
    for (const g of GROEPEN) if (get(g, o[g])) n[g] = o[g];
    if (Array.isArray(o.opties)) n.opties = C.opties.map(x => x.id).filter(x => o.opties.includes(x));
    n.dag = !!o.dag; n.rond = !!o.rond; S = n; return true;
  } catch (e) { return false; }
}
const klem = (k, v) => { const o = C.maten[k]; return +(Math.min(o.max, Math.max(o.min, Math.round((v - o.min) / o.stap) * o.stap + o.min))).toFixed(2); };
const link = () => location.href.split("#")[0] + "#" + pak();
const bewaar = () => { try { localStorage.setItem("aanbouw", pak()); return true; } catch (e) { return false; } };

/* ---------- vensters ---------- */
const dlg = $("#dlg");
const open = h => { dlg.innerHTML = `<button class="x" aria-label="Sluiten">×</button>` + h; if (!dlg.open) dlg.showModal(); };
dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".x,[data-dicht]")) dlg.close(); });
let tt; function melding(t, knop, f) { const e = $("#toast"); e.textContent = t; if (knop) { const b = document.createElement("button"); b.textContent = knop; b.onclick = () => { e.classList.remove("show"); f(); }; e.append(b); } e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), knop ? 6000 : 3500); }
const tabel = () => `<div class="lines">${regels().map(r => `<div><span>${esc(r[0])}</span><span>${r[1] ? euro(r[1]) : "inbegrepen"}</span></div>`).join("")}<div><span>Totaal incl. montage</span><span>${euro(totaal())}</span></div></div>`;

$("#delen").onclick = () => {
  const ok = bewaar(), l = link(), t = encodeURIComponent("Bekijk mijn aanbouw: " + l);
  history.replaceState(null, "", "#" + pak());
  open(`<h2 id="dlgT">Opslaan &amp; delen</h2><p>${ok ? "Je ontwerp is bewaard in deze browser. " : ""}Met de link opent iedereen precies dit ontwerp.</p>
    <div class="link"><input readonly aria-label="Link naar je ontwerp" value="${esc(l)}"><button class="btn pri" id="kopieer">Kopieer link</button></div>
    <div class="acts"><a class="btn sec2" target="_blank" rel="noopener" href="https://wa.me/?text=${t}">WhatsApp</a><a class="btn sec2" href="mailto:?subject=Mijn%20aanbouw&body=${t}">E-mail</a><button class="btn sec2" id="foto">Afbeelding downloaden</button></div>`);
  $("#kopieer").onclick = async e => { const i = dlg.querySelector("input"); i.select(); try { await navigator.clipboard.writeText(l); } catch (x) { document.execCommand("copy"); } e.target.textContent = "Gekopieerd"; };
  $("#foto").onclick = () => { try { const a = document.createElement("a"); a.href = S.rond && $("#stage").classList.contains("in3d") ? Rond.foto() : view.toDataURL("image/jpeg", .92); a.download = "mijn-aanbouw.jpg"; a.click(); } catch (e) { dlg.close(); melding("Downloaden werkt zodra de pagina op een website of lokale server staat."); } };
};
$("#offerte").onclick = () => {
  open(`<h2 id="dlgT">Offerte aanvragen</h2><p>Dit is jouw samenstelling. Vul je gegevens in voor een offerte op maat.</p>${tabel()}
  <form class="form" id="form">
    <label>Naam<input name="naam" required autocomplete="name"></label><label>E-mail<input name="email" type="email" required autocomplete="email"></label>
    <label>Telefoon<input name="telefoon" type="tel" autocomplete="tel"></label><label>Postcode<input name="postcode" required autocomplete="postal-code" pattern="[1-9][0-9]{3} ?[A-Za-z]{2}" title="Bijvoorbeeld 1234 AB"></label>
    <label class="wide">Opmerkingen<textarea name="opmerkingen" rows="3"></textarea></label>
    <div class="wide acts" style="margin-top:.4rem"><button class="btn pri" id="stuur">OFFERTE AANVRAGEN</button><button type="button" class="btn sec2" data-dicht>Terug</button></div></form>`);
  $("#form").onsubmit = async e => {
    e.preventDefault();
    const data = { ...Object.fromEntries(new FormData(e.target)), ontwerp: { ...S }, regels: regels().map(([omschrijving, bedrag]) => ({ omschrijving, bedrag: Math.round(bedrag) })), totaal: totaal(), link: link() };
    if (!C.offerteUrl) { console.log("Offerteaanvraag", data); return open(`<h2 id="dlgT">Testversie: nog niet verzonden</h2><p>De aanvraag is compleet, maar er is nog geen ontvangstadres ingesteld. Vul <b>offerteUrl</b> in config.js in om aanvragen te ontvangen.</p><button class="btn pri" data-dicht>Sluiten</button>`); }
    const k = $("#stuur"); k.disabled = true; k.textContent = "Bezig…";
    try { const r = await fetch(C.offerteUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); if (!r.ok) throw r; open(`<h2 id="dlgT">Bedankt, je aanvraag is verstuurd</h2><p>We nemen contact met je op via ${esc(data.email)}.</p><button class="btn pri" data-dicht>Sluiten</button>`); }
    catch (x) { k.disabled = false; k.textContent = "OFFERTE AANVRAGEN"; melding("Versturen is niet gelukt. Controleer je verbinding en probeer het opnieuw."); }
  };
};

/* ---------- bediening ---------- */
const scr = $("#scroll"), mobiel = () => innerWidth <= 900;
function naar(id) {
  const s = $("#sec-" + id);
  if (mobiel()) scrollTo({ top: s.getBoundingClientRect().top + scrollY - $("#stage").offsetHeight, behavior: "smooth" });
  else scr.scrollTo({ top: s.offsetTop, behavior: "smooth" });
  s.classList.remove("flash"); void s.offsetWidth; s.classList.add("flash");
}
function stap() {
  let n = 2;
  const top = id => $("#sec-" + id).getBoundingClientRect().top, lijn = mobiel() ? $("#stage").offsetHeight + 140 : scr.getBoundingClientRect().top + scr.clientHeight * .45;
  const eind = mobiel() ? innerHeight + scrollY >= document.documentElement.scrollHeight - 4 : scr.scrollTop + scr.clientHeight >= scr.scrollHeight - 4;
  if (top("dak") < lijn) n = 3; if (top("zijwand") < lijn || eind) n = 4;
  $$("#steps button").forEach((b, i) => { b.classList.toggle("on", i < n); if (i === n - 1) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
}
scr.addEventListener("scroll", stap, { passive: true }); addEventListener("scroll", stap, { passive: true }); addEventListener("resize", stap);

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.naar) return naar(b.dataset.naar);
  if (b.dataset.g) {
    const g = b.dataset.g, id = b.dataset.id;
    if (g === "type") { if (S.type !== id) Object.assign(S, { type: id }, get("type", id).kies); }
    else { if (g === "gevel" && S.type === "serre") { S.type = "steen"; if (S.dak === "glas") S.dak = "licht"; } S[g] = id; }
    toon();
    if (S.rond) { if (window.Rond && $("#stage").classList.contains("in3d")) Rond.kijk(g); }
    else if (g === "dak" && id !== "glas") melding(id === "licht" ? "De lichtstraat ligt op het dak en is van voren niet te zien." : "Van voren zie je geen verschil met dit dak.", "Bekijk in 360°", async () => { S.rond = true; toon(); try { await laadRond(); Rond.kijk("dak"); } catch (x) {} });
  }
  if (b.dataset.optie) { const o = b.dataset.optie; S.opties = heeft(o) ? S.opties.filter(x => x !== o) : [...S.opties, o]; toon(); }
  if (b.id === "reset") { S = { ...start(), rond: S.rond }; try { localStorage.removeItem("aanbouw"); } catch (x) {} history.replaceState(null, "", location.href.split("#")[0]); toon(); mobiel() ? scrollTo({ top: 0 }) : scr.scrollTo({ top: 0 }); }
});
// pijltjestoetsen binnen een keuzegroep
document.addEventListener("keydown", e => {
  const b = e.target.closest?.('[role="radio"]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !d) return;
  e.preventDefault(); const l = $$(`[data-g="${b.dataset.g}"]`), n = l[(l.indexOf(b) + d + l.length) % l.length]; n.focus(); n.click();
});
function maatInvoer(e) {
  const t = e.target, k = t.dataset?.maat; if (!k) return;
  if (t.type === "range") { S[k] = klem(k, +t.value); toon(); }
  else if (e.type === "change") { const v = parseFloat(t.value.replace(",", ".")); if (Number.isFinite(v)) S[k] = klem(k, v > 20 ? v / 100 : v); t.blur(); toon(); }
}
bouw();
scr.addEventListener("input", maatInvoer); scr.addEventListener("change", maatInvoer);
scr.addEventListener("focusin", e => { if (e.target.type === "text") e.target.select(); });
scr.addEventListener("focusout", e => { const k = e.target.dataset?.maat; if (k && e.target.type === "text") setTimeout(() => e.target.value = m(S[k]) + " m"); });
// Fotorealistisch: schone foto zonder labels en maatlijnen; nogmaals klikken zet de labels terug
$("#tfoto").onclick = () => { if (S.rond) { S.rond = false; return toon(); } schoon = !schoon; if (schoon) dims = false; toon(); };
$("#trond").onclick = () => { S.rond = !S.rond; toon(); };
$("#tdag").onclick = () => { S.dag = !S.dag; toon(); };
$("#tmaat").onclick = () => { dims = !dims; toon(); };
$("#tfull").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $("#stage").requestFullscreen?.().catch(() => melding("Volledig scherm is hier niet toegestaan.")); };
document.addEventListener("fullscreenchange", () => $("#tfull").setAttribute("aria-pressed", !!document.fullscreenElement));

let bewaard = null; try { bewaard = localStorage.getItem("aanbouw"); } catch (e) {}
const laadHash = () => location.hash.length > 1 && lees(location.hash.slice(1));
if (!laadHash() && bewaard) lees(bewaard);
addEventListener("hashchange", () => { if (laadHash()) toon(); });
toon(); stap();
setTimeout(() => ["dag", "gevel-ceder-avond-lamp", "gevel-donker-avond-lamp", "gevel-stuc-avond-lamp", "kozijn-zwart-avond", "kozijn-wit-avond"].forEach(n => laad(n).catch(() => {})), 1200);
})();
