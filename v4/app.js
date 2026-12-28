/* Aanbouw-configurator: keuzes, prijs, fotovoorbeeld, delen en offerte. */
(() => {
"use strict";
const C = window.CONFIG, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const GROEPEN = { // groep in S -> lijst in config.js
  type: "type", gevel: "gevel", steenKleur: "steenKleur", keralitKleur: "keralitKleur", deur: "deur", roeden: "roeden", materiaal: "materiaal", kleur: "kleur",
  dak: "dak", monoDelen: "monoDelen", gableDelen: "gableDelen", groendak: "groendak", overhang: "overhang", overhangSpots: "overhangSpots", spotSchakeling: "spotSchakeling",
  afvoerpijp: "afvoerpijp", afvoerPlek: "afvoerPlekOpties", stopcontactPlek: "plek", dakbekleding: "dakbekleding",
  buitenlamp: "buitenlampOpties", lampSchakeling: "lampSchakeling", stopcontact: "stopcontact", kraan: "kraanOpties",
  insideVloer: "insideVloer", insideVerwarming: "insideVerwarming", radiatorPlek: "radiatorPlek", insideVerlichting: "insideVerlichting", lichtpunt: "lichtpuntOpties",
};
const start = () => ({
  breedte: C.maten.breedte.start, diepte: C.maten.diepte.start, hoogte: C.maten.hoogte.start,
  type: "steen", gevel: "steen", steenKleur: "geel", keralitKleur: "antraciet", deur: "schuif", roeden: "zonder", materiaal: "aluminium", kleur: "antraciet",
  dak: "plat", monoDelen: "2", gableDelen: "6", groendak: "geen", overhang: "geen", overhangSpots: "0", spotSchakeling: "geschakeld",
  afvoerpijp: "pvc", stopcontactPlek: "links", afvoerPlek: "links", dakbekleding: "aluminium",
  buitenlamp: "beide", lampSchakeling: "schakelaar", stopcontact: "geen", kraan: "geen",
  insideVloer: "geen", insideVerwarming: "geen", radiatorPlek: "links", insideVerlichting: "geen", lichtpunt: "geen",
  opties: C.opties.filter(o => o.aan).map(o => o.id), dag: false, rond: false, binnen: false,
  site: { entree: false, doorbraak: false, postcode: "" }, lang: "nl",
});
const extraAan = C.extraScripts.length > 0 && !!C.privacyUrl; // geen chat, tracking of cookiemelding zolang de privacypagina er niet is
let S = start(), dims = false, schoon = false;
const lijst = g => C[GROEPEN[g]], get = (g, id = S[g]) => lijst(g).find(o => o.id === id);
const heeft = id => S.opties.includes(id);
const tx = (o, k = "label", taal = S.lang) => (taal === "en" && o.en && (o.en[k] || o.en.label)) || o[k] || (k === "label" ? "" : tx(o, "label", taal)); // tekst in de gekozen taal
const kanten = g => S[g] === "beide" ? ["links", "rechts"] : S[g] === "geen" ? [] : [S[g]];
const m = v => v.toFixed(2).replace(".", S.lang === "en" ? "." : ",");
const euro = v => S.lang === "en" ? "€ " + Math.round(v).toLocaleString("en-GB") : "€ " + Math.round(v).toLocaleString("nl-NL") + ",-";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Keuzes die bij dit ontwerp niet bestaan: ze zijn niet zichtbaar in het paneel, de weergave of de prijs.
const nvt = g => {
  const serre = S.type === "serre", glas = S.dak === "glas";
  switch (g) {
    case "gevel": case "afvoerpijp": case "afvoerPlek": case "buitenlamp": return serre;
    case "steenKleur": return serre || S.gevel !== "steen";
    case "keralitKleur": return serre || S.gevel !== "keralit";
    case "roeden": return S.deur !== "tuin" && S.deur !== "frans";
    case "monoDelen": return S.dak !== "rooflight-mono1-4";
    case "gableDelen": return S.dak !== "rooflight-gable4-8";
    case "groendak": case "dakbekleding": return glas;
    case "overhangSpots": return S.overhang === "geen";
    case "spotSchakeling": return S.overhang === "geen" || S.overhangSpots === "0";
    case "lampSchakeling": return serre || S.buitenlamp === "geen";
    case "stopcontactPlek": return S.stopcontact === "geen";
    case "radiatorPlek": return S.insideVerwarming !== "radiatoren";
  }
  return false;
};
// Welke gevelfoto en welk 3D-materiaal hoort bij de keuze
const gevelId = () => S.gevel === "steen" ? (S.steenKleur === "geel" ? "steen" : "steen-" + S.steenKleur) : S.gevel === "keralit" ? "keralit-" + S.keralitKleur : S.gevel;

/* ---------- prijs ---------- */
const vloerM2 = () => S.breedte * S.diepte;
const bedrag = o => (o.prijs || 0) + (o.perM2 || 0) * vloerM2() + (o.perM2Gevel || 0) * (S.breedte + 2 * S.diepte) * S.hoogte + (o.perMeter || 0) * S.breedte;
const deurPrijs = (o, materiaal = S.materiaal, kleur = S.kleur) => {
  const p = o.perKleur && o.perKleur[kleur] && o.perKleur[kleur][materiaal];
  return p != null ? p : (o.perMateriaal ? o.perMateriaal[materiaal] : null);
};
const pijpPrijs = (o, plek = S.afvoerPlek) => plek === "beide" ? o.beide : plek === "geen" ? 0 : o.eenKant;
function vervoer() { const pc = parseInt(S.site.postcode, 10), z = C.vervoer.find(z => pc >= z.van && pc <= z.tot); return z ? z.prijs : null; }
// Eén regel per keuze: { tekst, bedrag, deel: buiten | binnen | project, open: prijs zit niet in het totaal, tarief: tekst bij nacalculatie }
function regels(taal = S.lang) {
  const l = T[taal], r = [], Z = C.prijsPerZijde, t = (g, k) => tx(get(g), k, taal);
  const zet = (deel, tekst, b, open = false, tarief = "", ca = false) => r.push({ deel, tekst, bedrag: open ? 0 : b, open: !!open, tarief, ca: ca && !open && b > 0 });
  const mk = g => !!get(g).markt; // gemiddelde marktprijs, geen eigen prijs
  const vraag = g => !!get(g).opAanvraag;
  const vb = g => S[g] === "beide" ? "" : ` (${l.vanBinnen})`;
  const maat = v => v.toFixed(2).replace(".", taal === "en" ? "." : ",");
  zet("buiten", `${t("type", "kort")} ${maat(S.breedte)} x ${maat(S.diepte)} x ${maat(S.hoogte)} m`, bedrag(get("type")) + (S.hoogte - 2.7) * (C.hoogteToeslagPerM2 || 0) * vloerM2(), vraag("type"));
  if (C.hoogteToeslagPerM2 == null && Math.abs(S.hoogte - 2.7) > .001) zet("buiten", `${l.hoogte} ${maat(S.hoogte)} m (${l.standaard} ${maat(2.7)} m)`, 0, true);
  if (!nvt("gevel")) { const k = !nvt("steenKleur") ? "steenKleur" : !nvt("keralitKleur") ? "keralitKleur" : ""; zet("buiten", `${l.rGevel}: ${t("gevel")}${k ? `, ${t(k).toLowerCase()}` : ""}`, bedrag(get("gevel")) + (k ? bedrag(get(k)) : 0), vraag("gevel"), "", mk("gevel")); }
  const dp = deurPrijs(get("deur"));
  zet("buiten", `${t("deur")}${nvt("roeden") ? "" : ` (${t("roeden").toLowerCase()})`}, ${t("materiaal").toLowerCase()}, ${t("kleur")} ${get("kleur").ral}`, (dp || 0) + bedrag(get("kleur")) + (nvt("roeden") ? 0 : deurPrijs(get("roeden")) || 0), dp == null || vraag("deur"), "", mk("deur"));
  const delen = !nvt("monoDelen") ? get("monoDelen") : !nvt("gableDelen") ? get("gableDelen") : null;
  zet("buiten", t("dak") + (delen ? `, ${tx(delen, "label", taal)}` : ""), bedrag(get("dak")) + (delen ? delen.aantal * get("dak").perStuk : 0), vraag("dak"), "", mk("dak"));
  if (!nvt("groendak") && S.groendak !== "geen") zet("buiten", `${l.groenSub}: ${t("groendak")}`, bedrag(get("groendak")));
  if (S.overhang !== "geen") zet("buiten", `Overhang: ${t("overhang")}`, bedrag(get("overhang")));
  if (!nvt("spotSchakeling")) zet("buiten", `${l.overhangSpotsSub}: ${S.overhangSpots} (${t("spotSchakeling").toLowerCase()})`, bedrag(get("overhangSpots")) + bedrag(get("spotSchakeling")));
  if (!nvt("dakbekleding")) zet("buiten", `${l.rDakrand}: ${t("dakbekleding")}`, bedrag(get("dakbekleding")));
  if (!nvt("afvoerpijp")) zet("buiten", `${l.rAfvoer}: ${t("afvoerpijp")}, ${t("afvoerPlek").toLowerCase()}`, pijpPrijs(get("afvoerpijp")));
  if (!nvt("lampSchakeling")) { const n = kanten("buitenlamp").length; zet("buiten", `${l.lampSub}: ${t("buitenlamp").toLowerCase()} (${t("lampSchakeling").toLowerCase()})`, n * Z.buitenlamp + (S.lampSchakeling === "dimmer" ? n * Z.dimmer : 0)); }
  if (S.stopcontact !== "geen") zet("buiten", `${l.stopcontactSub}: ${t("stopcontact").toLowerCase()}, ${t("stopcontactPlek").toLowerCase()}`, get("stopcontact").perZijde * kanten("stopcontactPlek").length);
  if (S.kraan !== "geen") zet("buiten", `${l.kraanSub}: ${t("kraan").toLowerCase()}`, Z.kraan * kanten("kraan").length);
  if (S.insideVloer !== "geen") zet("binnen", `${l.insideVloer}: ${t("insideVloer")}`, bedrag(get("insideVloer")), vraag("insideVloer"), "", mk("insideVloer"));
  zet("binnen", `${l.insideVerwarming}: ${t("insideVerwarming")}${nvt("radiatorPlek") ? "" : ", " + t("radiatorPlek").toLowerCase() + vb("radiatorPlek")}`, bedrag(get("insideVerwarming")) + (nvt("radiatorPlek") ? 0 : bedrag(get("radiatorPlek"))), vraag("insideVerwarming"), "", mk("insideVerwarming"));
  if (S.insideVerlichting !== "geen") zet("binnen", `${l.insideVerlichting}: ${t("insideVerlichting")}`, bedrag(get("insideVerlichting")), vraag("insideVerlichting"), "", mk("insideVerlichting"));
  if (S.lichtpunt !== "geen") zet("binnen", `${l.lichtpuntSub}: ${t("lichtpunt").toLowerCase()}${vb("lichtpunt")}`, bedrag(get("lichtpunt")));
  if (!heeft("stuc")) zet("binnen", l.rGips, 0);
  C.opties.filter(o => heeft(o.id)).forEach(o => zet(o.deel, tx(o, "label", taal), bedrag(o), !!(o.opAanvraag || o.perM2Nacalculatie), o.perM2Nacalculatie ? `${euro(o.perM2Nacalculatie)} ${l.perM2Na}` : ""));
  if (S.site.entree) zet("project", l.rEntree, C.siteKosten.entree);
  if (S.site.doorbraak) zet("project", l.rDoorbraak, C.siteKosten.doorbraak);
  zet("project", l.rMontage, C.montage);
  const v = vervoer(); zet("project", l.rVervoer, v || 0, v === null);
  return r;
}
const aantalOpen = () => regels().filter(r => r.open).length;
const som = deel => regels().reduce((a, r) => a + (!deel || r.deel === deel ? r.bedrag : 0), 0);
const totaal = () => Math.round(som() / C.afronden) * C.afronden;
// prijs op een keuzeknop
function prijsBij(g, o) {
  const Z = C.prijsPerZijde, n = o.id === "beide" ? 2 : o.id === "geen" ? 0 : 1;
  if (o.opAanvraag) return T[S.lang].volgt;
  let b;
  if (get("deur").opAanvraag && (g === "materiaal" || g === "roeden")) return ""; // de hele deur volgt al in de offerte
  if (Z[g]) b = Z[g] * n;
  else if (g === "lampSchakeling") b = o.id === "dimmer" ? Z.dimmer * kanten("buitenlamp").length : 0;
  else if (g === "stopcontact") b = o.perZijde * kanten("stopcontactPlek").length;
  else if (g === "stopcontactPlek") b = get("stopcontact").perZijde * n;
  else if (g === "afvoerPlek") b = pijpPrijs(get("afvoerpijp"), o.id);
  else if (g === "materiaal") { b = deurPrijs(get("deur"), o.id); if (b == null) return T[S.lang].volgt; }
  else if (g === "roeden") b = get("deur").perMateriaal ? deurPrijs(o) : 0;
  else if (g === "monoDelen" || g === "gableDelen") b = o.aantal * get("dak").perStuk;
  else b = bedrag(o);
  return b ? "+ " + ((g === "materiaal" ? get("deur") : o).markt ? T[S.lang].ca + " " : "") + euro(b) : "";
}

/* ---------- paneel ---------- */
const STAPPEN = [["stType", "type"], ["stGevel", "gevel"], ["stDak", "dak"], ["stAfwerking", "opties"], ["stBinnen", "inside"], ["stSite", "site"]];
const kaarten = (g, label, cls = "") => `<div class="grid ${cls}" role="radiogroup" aria-label="${esc(label)}">${lijst(g).map(o => `<button type="button" class="card" role="radio" data-g="${g}" data-id="${o.id}" aria-checked="false"><img src="images/cards/${o.img}.webp" alt="" onerror="this.onerror=null;this.src='images/cards/type0.webp'">${o.opAanvraag ? `<em>${esc(T[S.lang].volgt)}</em>` : ""}<span></span></button>`).join("")}</div>`;
// rij knoppen waarvan er altijd precies één gekozen is
const chips = (g, label, noot = "") => `<div class="keuze" data-blok="${g}"><h3 class="sub">${esc(label)}</h3><div class="kleuren" role="radiogroup" aria-label="${esc(label)}">${lijst(g).map(o => `<button type="button" class="kleur${o.hex ? "" : " kaal"}" role="radio" data-g="${g}" data-id="${o.id}" aria-checked="false">${o.hex ? `<i style="background:${o.hex}"></i>` : ""}<span></span></button>`).join("")}</div>${noot ? `<p class="note">${esc(noot)}</p>` : ""}</div>`;
const siteVraag = site => {
  const l = T[S.lang], entree = site === "entree";
  const q = entree ? l.entreeQ : l.doorbraakQ, u = entree ? l.entreeU : l.doorbraakU;
  return `<div class="vraag"><div class="vraagkop"><b>${esc(q)}</b><small>${esc(u)}</small></div><div class="seg" role="group" aria-label="${esc(q)}"><button type="button" data-site="${site}" data-waarde="0">${l.nee}</button><button type="button" data-site="${site}" data-waarde="1">${l.ja} <em>+ ${euro(C.siteKosten[site])}</em></button></div></div>`;
};
const grootMail = () => `mailto:${C.offerteEmail}?subject=${encodeURIComponent(T[S.lang].grootOnderwerp)}`;
function bouw() {
  const l = T[S.lang], nr = n => `<i>${n}</i>`;
  $("#steps").innerHTML = STAPPEN.map(([k, s], i) => `<button type="button" data-naar="${s}"><i>${i + 1}</i><span>${esc(l[k])}</span></button>`).join("");
  const optKnop = o => `<button type="button" class="opt" role="checkbox" aria-checked="false" data-optie="${o.id}"><i></i><span>${esc(tx(o))}<small>${esc(tx(o, "uitleg"))}</small></span><em></em></button>`;
  $("#scroll").innerHTML = `
  <section class="sec" id="sec-type"><div class="sechead"><h2>${nr(1)}${esc(l.secType)}</h2></div>${kaarten("type", l.secType)}<p class="note" id="startpunt" hidden>${esc(l.startpunt)}</p></section>
  <section class="sec" id="sec-maat"><div class="sechead"><h2>${nr(1)}${esc(l.secMaat)}</h2></div><div class="maten">${Object.entries(C.maten).map(([k, o]) => `
    <div class="maat"><label for="r-${k}">${esc(l[k])}</label><div><input type="range" id="r-${k}" data-maat="${k}" min="${o.min}" max="${o.max}" step="${o.stap}"><input type="text" inputmode="decimal" id="t-${k}" data-maat="${k}" aria-label="${esc(l[k])} (m)"></div></div>`).join("")}</div><p class="note">${esc(l.groter(m(C.maten.breedte.max), m(C.maten.diepte.max)))} <a href="${esc(grootMail())}">${esc(l.neemContact)}</a></p></section>
  <section class="sec" id="sec-gevel"><div class="sechead"><h2>${nr(2)}${esc(l.secGevel)}</h2></div>${kaarten("gevel", l.secGevel)}${chips("steenKleur", l.steenSub)}${chips("keralitKleur", l.keralitSub)}<p class="note" id="nvt" hidden>${esc(l.nvtNote)}</p></section>
  <section class="sec" id="sec-deur"><div class="sechead"><h2>${nr(2)}${esc(l.secDeur)}</h2></div>${kaarten("deur", l.secDeur)}${chips("roeden", l.roedenSub)}${chips("materiaal", l.materiaalSub)}${chips("kleur", l.kleurSub)}</section>
  <section class="sec" id="sec-dak"><div class="sechead"><h2>${nr(3)}${esc(l.secDak)}</h2></div>${kaarten("dak", l.secDak)}<p class="note daktip" id="daktip" hidden>${esc(l.dakTip)} <button type="button" id="dakrond">${esc(l.kijk360)}</button></p>${chips("monoDelen", l.delenSub, l.delenNote)}${chips("gableDelen", l.delenSub, l.delenNote)}${chips("groendak", l.groenSub)}${chips("overhang", "Overhang")}${chips("overhangSpots", l.overhangSpotsSub)}${chips("spotSchakeling", l.schakelSub)}</section>
  <section class="sec" id="sec-opties"><div class="sechead"><h2>${nr(4)}${esc(l.secOpties)}</h2></div><p class="note intro">${esc(l.plekNote)}</p>${chips("buitenlamp", l.lampSub)}${chips("lampSchakeling", l.lampSchakelSub)}${chips("stopcontact", l.stopcontactSub)}${chips("stopcontactPlek", l.stopPlekSub)}${chips("kraan", l.kraanSub)}</section>
  <section class="sec" id="sec-afvoerpijp"><div class="sechead"><h2>${nr(4)}${esc(l.secAfvoer)}</h2></div>${kaarten("afvoerpijp", l.secAfvoer, "cols-3")}${chips("afvoerPlek", l.plekSub)}</section>
  <section class="sec" id="sec-dakbekleding"><div class="sechead"><h2>${nr(4)}${esc(l.secDakrand)}</h2></div>${kaarten("dakbekleding", l.secDakrand, "cols-3")}</section>
  <section class="sec" id="sec-inside"><div class="sechead"><h2>${nr(5)}${esc(l.secInside)}</h2><span class="tag">${esc(l.nieuw)}</span></div><p class="note intro">${esc(l.insideNote)}</p>
    <h3 class="sub">${esc(l.insideVloer)}</h3>${kaarten("insideVloer", l.insideVloer)}
    <h3 class="sub">${esc(l.insideVerwarming)}</h3>${kaarten("insideVerwarming", l.insideVerwarming)}${chips("radiatorPlek", l.radiatorSub, l.binnenNote)}
    <h3 class="sub">${esc(l.insideVerlichting)}</h3>${kaarten("insideVerlichting", l.insideVerlichting)}${chips("lichtpunt", l.lichtpuntSub, l.binnenNote)}
    <h3 class="sub">${esc(l.optBinnen)}</h3><div class="opts">${C.opties.map(optKnop).join("")}</div>
  </section>
  <section class="sec" id="sec-site"><div class="sechead"><h2>${nr(6)}${esc(l.secSite)}</h2></div>
    ${siteVraag("entree")}${siteVraag("doorbraak")}
    <div class="vraag"><div class="vraagkop"><b>${esc(l.postcodeQ)}</b><small>${esc(l.postcodeU)}</small></div><input class="pc" id="site-postcode" type="text" inputmode="text" autocomplete="postal-code" placeholder="1234 AB" aria-label="${esc(l.postcodeQ)}" value="${esc(S.site.postcode)}"></div>
  </section>
  <button type="button" class="reset" id="reset">${esc(l.reset)}</button>${extraAan ? `<button type="button" class="reset" id="cookies">${esc(l.ckKnop)}</button>` : ""}`;
}
const HOTS = [ // plek op de foto (896 x 756)
  ["dak", 491, 296, "hDak", () => tx(get("dak"), "kort"), "dak"],
  ["gevel", 214, 334.5, "hGevel", () => S.type === "serre" ? T[S.lang].volglas : tx(get("gevel"), "kort") + (nvt("steenKleur") ? nvt("keralitKleur") ? "" : ` (${tx(get("keralitKleur")).toLowerCase()})` : ` (${tx(get("steenKleur")).toLowerCase()})`), "gevel"],
  ["deur", 447, 457.5, "hDeur", () => `${tx(get("deur"), "kort")} (${tx(get("kleur"))})`, "deur"],
  ["licht", 693, 474, "hLicht", () => nvt("lampSchakeling") ? T[S.lang].geenLamp : `${T[S.lang].lampSub}: ${tx(get("buitenlamp")).toLowerCase()}`, "opties"],
];
$("#hots").innerHTML = HOTS.map(h => `<button class="hot" data-hot="${h[0]}" data-naar="${h[5]}" ><i></i><span><b></b><em style="font-style:normal"></em></span></button>`).join("");

let getoond = null, prijsRaf;
function toonPrijs(doel) {
  cancelAnimationFrame(prijsRaf);
  const van = getoond ?? doel, t0 = performance.now();
  const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 350)); getoond = van + (doel - van) * (1 - (1 - k) ** 3); $("#prijs").textContent = euro(getoond); if (k < 1) prijsRaf = requestAnimationFrame(f); };
  if (van === doel) { getoond = doel; $("#prijs").textContent = euro(doel); } else prijsRaf = requestAnimationFrame(f);
}
// Hoeveel delen van een lichtstraat passen er op dit dak? Regel en maten staan bij lichtstraat in config.js.
const LICHTSTRAAT = { "rooflight-mono1-4": "monoDelen", "rooflight-gable4-8": "gableDelen" };
function maxDelen(dak) {
  const r = C.lichtstraat, naast = S.diepte < r.minDiepte - 1e-6 ? 0 : Math.floor((S.breedte - 2 * r.randVrij) / r.deelBreedte + 1e-6), n = dak === "rooflight-gable4-8" ? naast * 2 : naast;
  return Math.max(0, ...lijst(LICHTSTRAAT[dak]).map(o => o.aantal).filter(x => x <= n));
}
function pasLichtstraat() { // past de gekozen lichtstraat niet meer, dan minder delen of een plat dak
  const g = LICHTSTRAAT[S.dak]; if (!g) return;
  const max = maxDelen(S.dak); if (max && get(g).aantal <= max) return;
  if (max) { S[g] = String(max); melding(T[S.lang].delenAangepast(max)); } else { S.dak = "plat"; melding(T[S.lang].geenLichtstraat); }
}
function toon() {
  pasLichtstraat();
  const serre = S.type === "serre";
  $$("[data-g]").forEach(b => {
    const g = b.dataset.g, aan = S[g] === b.dataset.id && !(serre && g === "gevel");
    b.setAttribute("aria-checked", aan);
    const o = get(g, b.dataset.id);
    if (g === "dak" && LICHTSTRAAT[o.id]) b.hidden = !maxDelen(o.id);
    if (g === LICHTSTRAAT[S.dak]) b.hidden = o.aantal > maxDelen(S.dak);
    if (b.classList.contains("card")) b.lastElementChild.textContent = tx(o) + (o.toonKleur ? ` (${tx(get("kleur"))})` : "");
    else { const extra = g === "kleur" ? o.ral + (get("deur").perKleur && !get("deur").opAanvraag && S.materiaal === "aluminium" ? `, ${euro(deurPrijs(get("deur"), S.materiaal, o.id))}` : "") : prijsBij(g, o); b.lastElementChild.innerHTML = esc(tx(o)) + (extra ? `<small>${esc(extra)}</small>` : ""); }
  });
  $$("[data-optie]").forEach(b => { b.setAttribute("aria-checked", heeft(b.dataset.optie)); b.querySelector("em").textContent = (o => o.opAanvraag ? T[S.lang].volgt : o.perM2Nacalculatie ? `${euro(o.perM2Nacalculatie)} ${T[S.lang].perM2}` : euro(bedrag(o)))(C.opties.find(o => o.id === b.dataset.optie)); });
  $$("[data-blok]").forEach(b => { b.hidden = nvt(b.dataset.blok); });
  $("#sec-afvoerpijp").hidden = nvt("afvoerpijp"); $("#sec-dakbekleding").hidden = nvt("dakbekleding");
  $$("[data-site]").forEach(b => { if (b.dataset.waarde != null) b.setAttribute("aria-pressed", String(!!S.site[b.dataset.site] === (b.dataset.waarde === "1"))); });
  const pc = $("#site-postcode"); if (pc && document.activeElement !== pc) pc.value = S.site.postcode;
  $("#startpunt").hidden = S.type !== "hout"; $("#schaal").textContent = T[S.lang].schaal; $("#schaal").hidden = S.rond || S.binnen;
  $("#daktip").hidden = S.rond || S.dak === "plat" && S.groendak === "geen" || S.dak === "glas"; $("#sec-gevel").classList.toggle("nvt", serre); $("#nvt").hidden = !serre;
  for (const k in C.maten) {
    const o = C.maten[k], r = $("#r-" + k), t = $("#t-" + k);
    r.value = S[k]; r.style.setProperty("--p", (S[k] - o.min) / (o.max - o.min) * 100 + "%"); r.setAttribute("aria-valuetext", m(S[k]) + " meter");
    if (document.activeElement !== t) t.value = m(S[k]) + " m";
  }
  const l = T[S.lang], dt = $("#tabel"); if (dt) dt.innerHTML = tabel();
  document.title = l.title; $("h1").textContent = l.title;
  $("#offerte").textContent = l.offerte; $("#delen").textContent = l.delen; { const n = aantalOpen(); $("#prijslbl").textContent = l.prijs + (n ? `, ${l.excl(n)}` : ""); }
  $("#s1").textContent = `${tx(get("type"), "kort")} • ${m(S.breedte)} x ${m(S.diepte)} m`;
  const kort = [serre ? "" : tx(get("gevel"), "kort"), `${tx(get("deur"), "kort")} ${tx(get("kleur"))}`, tx(get("dak"), "kort"), nvt("groendak") || S.groendak === "geen" ? "" : tx(get("groendak"), "kort"), S.overhang === "geen" ? "" : tx(get("overhang"), "kort"), S.insideVerwarming === "geen" ? "" : tx(get("insideVerwarming"))].filter(Boolean).join(" • ");
  $("#s2").textContent = kort; $("#s2").title = kort;
  toonPrijs(totaal());
  $("#s4").textContent = `${l.buiten} ${euro(som("buiten"))}  •  ${l.binnen} ${euro(som("binnen"))}  •  ${l.project} ${euro(som("project"))}`;
  HOTS.forEach(h => {
    const b = $(`[data-hot="${h[0]}"]`); b.querySelector("b").textContent = l[h[3]]; b.setAttribute("aria-label", l[h[3]]); b.querySelector("em").textContent = h[4]();
    b.style.left = (h[0] === "deur" || h[0] === "dak" ? h[1] : kx(h[1])) / 8.96 + "%"; b.style.top = ky(h[2]) / 7.56 + "%";
  });
  $("#hots").hidden = schoon || S.binnen; $("#tfoto").setAttribute("aria-pressed", schoon && !S.rond);
  $("#tdag").setAttribute("aria-pressed", S.dag); $("#tmaat").setAttribute("aria-pressed", dims);
  $("#tbin").setAttribute("aria-pressed", S.binnen); $("#tbin").setAttribute("aria-label", l.insideView); $("#tbin span").textContent = l.insideView;
  $("#tfoto span").textContent = l.kFoto; $("#tdag span").textContent = l.kDag; $("#tmaat span").textContent = l.kMaat; $("#tfull span").textContent = l.kVol; $("#hint").textContent = l.hint; $("#trond").setAttribute("aria-label", l.kRond);
  $("#stage").setAttribute("aria-label", l.ariaStage); view.setAttribute("aria-label", l.ariaFoto); $(".panel").setAttribute("aria-label", l.ariaPaneel); $("#steps").setAttribute("aria-label", l.ariaStappen);
  $("#tuitleg span").textContent = l.uitleg; $("#tuitleg").setAttribute("aria-label", l.uitlegTitle);
  tekenMaten(); pasAan(); teken(); toonRond();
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
/* ---------- taal ---------- */
const T = {
  nl: {
    title: "STEL JE AANBOUW SAMEN",
    volgt: "volgt in offerte", ca: "ca.", caUitleg: "Bedragen met \"ca.\" zijn gemiddelde marktprijzen. De definitieve prijs staat in je offerte.", perM2: "per m²", perM2Na: "per m², op nacalculatie", standaard: "standaard", excl: n => `excl. ${n} ${n === 1 ? "post" : "posten"} in offerte`, openUitleg: "Posten met \"volgt in offerte\" en nacalculatie zitten niet in het totaal.",
    dakTip: "Een lichtstraat of groendak zie je niet op de foto, want die is van voren genomen.",
    ckTitel: "Cookies voor chat en statistiek", ckTekst: "Met je toestemming laden we de live chat en meten we het bezoek. Zonder toestemming werkt de configurator gewoon.", ckJa: "Toestaan", ckNee: "Weigeren", ckPrivacy: "Privacyverklaring", ckKnop: "Cookie-instellingen",
    mailKnop: "Verstuur per e-mail", mailOnderwerp: "Offerteaanvraag aanbouw",
    inbegrepen: "inbegrepen", sluiten: "Sluiten", bezig: "Bezig…",
    rGevel: "Gevel", rDakrand: "Dakrand", rAfvoer: "Afvoerpijp", rEntree: "Extra kraan (geen achteringang)", rDoorbraak: "Geveldoorbraak", rMontage: "Montage", rVervoer: "Vervoer",
    buiten: "Buiten", binnen: "Binnen", project: "Montage en project", afgerond: "afgerond op", geenLamp: "Geen buitenlamp", volglas: "Volledig glas",
    steenSub: "Kleur steenstrips", keralitSub: "Kleur Keralit", roedenSub: "Roeden", materiaalSub: "Materiaal kozijn", delenSub: "Aantal delen", groenSub: "Groendak", overhangSpotsSub: "Spots in overhang", schakelSub: "Schakeling spots",
    plekSub: "Plaats afvoerpijp", plekNote: "Links en rechts zijn gezien vanuit de tuin.", lampSub: "Buitenlamp", lampSchakelSub: "Schakeling buitenlamp", stopcontactSub: "Buitenstopcontact", stopPlekSub: "Plaats stopcontact", kraanSub: "Buitenkraan", radiatorSub: "Plaats radiator", lichtpuntSub: "Lichtpunt plafond",
    hDak: "Dak & Lichtstraat", hGevel: "Gevelbekleding", hDeur: "Kozijnen & Deuren", hLicht: "Verlichting",
    kFoto: "Fotorealistisch", kDag: "Dag / Avond", kMaat: "Afmetingen tonen", kVol: "Volledig scherm", kRond: "360 graden weergave", hint: "Sleep om te draaien, scroll of knijp om te zoomen",
    ariaStage: "Voorbeeld van je aanbouw", ariaFoto: "Foto van de aanbouw met jouw keuzes", ariaPaneel: "Samenstellen", ariaStappen: "Stappen",
    mBeeld: "Een afbeelding kon niet worden geladen. Controleer de map images/scene.", mWebgl: "360° werkt niet in deze browser. Je ziet de foto.", mRond: "De 360°-weergave kon niet worden geladen. Probeer het opnieuw.",
    mDakLicht: "De lichtstraat ligt op het dak en is van voren niet te zien.", mDakPlat: "Van voren zie je geen verschil met dit dak.", mGroen: "Het groendak is van voren niet te zien.", mBinnen: "Deze keuze zie je aan de binnenkant.", kijk360: "Bekijk in 360°", kijkBinnen: "Bekijk binnenkant",
    mDownload: "Downloaden werkt zodra de pagina op een website of lokale server staat.", mVol: "Volledig scherm is hier niet toegestaan.",
    offerteTitel: "Offerte aanvragen", offerteIntro: "Dit is jouw samenstelling. Vul je gegevens in voor een offerte op maat.", pcTitel: "Bijvoorbeeld 1234 AB", telTitel: "Minimaal 10 cijfers", showroom: "Ik wil graag een bezoek aan de showroom plannen (regio Amsterdam)",
    testTekst: "Je aanvraag is compleet, maar kan nog niet automatisch worden verstuurd. Gebruik de knop hieronder om hem per e-mail te sturen.", contact: "We nemen contact met je op via", groter: (b, d) => `Groter dan ${b} x ${d} m? Dan maken we een ontwerp op maat.`, neemContact: "Neem contact op", grootOnderwerp: "Aanbouw groter dan de configurator",
    delenNote: "Het aantal delen hangt af van de breedte: 0,80 m per deel en rondom 0,50 m dak.", delenAangepast: n => `Op deze maat passen maximaal ${n} ${n === 1 ? "deel" : "delen"}.`, geenLichtstraat: "Deze lichtstraat past niet op deze maat. Het dak is nu een plat dak.",
    binnenNote: "Links en rechts zijn hier van binnenuit gezien, met je gezicht naar de tuin.", vanBinnen: "van binnen gezien", rGips: "Wanden en plafond: gipsplaten zichtbaar (geen stucwerk)",
    schaal: "Voorbeeldfoto, niet op schaal", startpunt: "Deze houten aanbouw is een startpunt. Gevel, deuren, dak en overhang pas je hierna zelf aan.",
    deelBewaard: "Je ontwerp is bewaard in deze browser.", deelTekst: "Met de link opent iedereen precies dit ontwerp.", deelLink: "Link naar je ontwerp", kopieer: "Kopieer link", gekopieerd: "Gekopieerd", deelFoto: "Afbeelding downloaden", deelBericht: "Bekijk mijn aanbouw: ", deelOnderwerp: "Mijn aanbouw", deelTitel: "Opslaan & delen", bestand: "mijn-aanbouw.jpg",
    stType: "Type & maat", stGevel: "Gevel & kozijnen", stDak: "Dak & lichtstraat", stAfwerking: "Afwerking", stBinnen: "Binnenkant", stSite: "Klantvragen",
    secType: "TYPE AANBOUW", secMaat: "AFMETINGEN", secGevel: "GEVELBEKLEDING", secDeur: "KOZIJNEN & DEUREN", secDak: "DAKOPTIES",
    secAfvoer: "AFVOERPIJP", secDakrand: "DAKRAND", secOpties: "BUITENLAMP, STROOM & WATER", secInside: "BINNENKANT", secSite: "KLANTVRAGEN",
    kleurSub: "Kleur kozijn", nieuw: "Nieuw", insideView: "Binnenkant",
    insideNote: "Bepaal hoe je aanbouw er van binnen uitziet: vloer, verwarming en verlichting.",
    insideVloer: "Vloer", insideVerwarming: "Verwarming", insideVerlichting: "Verlichting",
    optBinnen: "Afwerking binnen",
    nvtNote: "Een glazen serre heeft geen gevelbekleding. Kies je er toch een, dan wordt het type Modern Platdak.",
    entreeQ: "Geen achteringang?", entreeU: "Extra kraan nodig bij plaatsing", doorbraakQ: "Geveldoorbraak?", doorbraakU: "Doorgang naar de bestaande woning",
    postcodeQ: "Postcode", postcodeU: "Voor de vervoerskosten in je offerte", nee: "Nee", ja: "Ja",
    breedte: "Breedte", diepte: "Diepte", hoogte: "Hoogte", m: " m",
    offerte: "OFFERTE AANVRAGEN", delen: "OPSLAAN & DELEN", reset: "Opnieuw beginnen",
    prijs: "incl. montage", total: "Totaal incl. montage",
    naam: "Naam", email: "E-mail", telefoon: "Telefoon", straat: "Straat en huisnummer", stad: "Plaats", postcode: "Postcode",
    opmerkingen: "Opmerkingen", stuur: "OFFERTE AANVRAGEN", terug: "Terug",
    sitevragen: "Klantvragen",
    test: "Je aanvraag is nog niet verzonden", verzonden: "Bedankt, je aanvraag is verstuurd", fout: "Versturen is niet gelukt.",
    uitleg: "Uitleg", uitlegTitle: "Zo werkt de configurator", uitlegIntro: "Stel je aanbouw samen en bekijk het resultaat direct in het voorbeeld. Zo gebruik je de knoppen onder het voorbeeld:", uitlegSluit: "Sluiten",
    uitlegStappen: [
      ["Kies je aanbouw", "Kies stap voor stap je type, maten, gevel, deuren, dak, afwerking en binnenkant. De prijs onderaan wordt direct bijgewerkt."],
      ["Bekijk de foto", "In de fotoweergave zie je een voorbeeld van je aanbouw met jouw keuzes. De foto is niet op schaal. Tik op de labels in de foto om snel een onderdeel aan te passen. Druk nogmaals op Fotorealistisch voor een schone foto zonder labels."],
      ["Draai in 360°", "Druk op 360° om je aanbouw in 3D van alle kanten te bekijken. Sleep om te draaien, scroll of knijp om te zoomen. Met de pijltjestoetsen en +/- werkt het ook."],
      ["Kijk naar binnen", "Met Binnenkant zie je de gekozen vloer, verwarming en verlichting in de fotoweergave en in 360°. Nogmaals klikken gaat terug naar de buitenkant."],
      ["Dag en avond", "Met Dag / Avond bekijk je je aanbouw in daglicht of in de avond met de lampen aan."],
      ["Afmetingen en scherm", "Met Afmetingen tonen zie je de breedte, diepte en hoogte op het voorbeeld. Met Volledig scherm bekijk je het voorbeeld groot."],
      ["Offerte of delen", "Vraag een offerte op maat aan of bewaar je ontwerp en deel het via een link. De getoonde prijzen zijn indicatief."],
    ],
  },
  en: {
    title: "DESIGN YOUR EXTENSION",
    volgt: "in your quote", ca: "approx.", caUitleg: "Amounts marked \"approx.\" are average market prices. Your quote gives the final price.", perM2: "per m²", perM2Na: "per m², charged afterwards", standaard: "standard", excl: n => `excl. ${n} ${n === 1 ? "item" : "items"} in your quote`, openUitleg: "Items marked \"in your quote\" or charged afterwards are not in the total.",
    dakTip: "A rooflight or green roof cannot be seen in the photo, because it is taken from the front.",
    ckTitel: "Cookies for chat and statistics", ckTekst: "With your permission we load the live chat and measure visits. The configurator works fine without it.", ckJa: "Allow", ckNee: "Decline", ckPrivacy: "Privacy statement", ckKnop: "Cookie settings",
    mailKnop: "Send by email", mailOnderwerp: "Extension quote request",
    inbegrepen: "included", sluiten: "Close", bezig: "Sending…",
    rGevel: "Cladding", rDakrand: "Roof edge", rAfvoer: "Drainpipe", rEntree: "Extra crane (no rear entrance)", rDoorbraak: "Facade breakthrough", rMontage: "Installation", rVervoer: "Transport",
    buiten: "Outside", binnen: "Inside", project: "Installation and site", afgerond: "rounded to", geenLamp: "No outside light", volglas: "All glass",
    steenSub: "Brick slip colour", keralitSub: "Keralit colour", roedenSub: "Glazing bars", materiaalSub: "Frame material", delenSub: "Number of sections", groenSub: "Green roof", overhangSpotsSub: "Overhang spots", schakelSub: "Spot switching",
    plekSub: "Drainpipe position", plekNote: "Left and right are as seen from the garden.", lampSub: "Outside light", lampSchakelSub: "Outside light switching", stopcontactSub: "Outside socket", stopPlekSub: "Socket position", kraanSub: "Outside tap", radiatorSub: "Radiator position", lichtpuntSub: "Ceiling light point",
    hDak: "Roof & Skylight", hGevel: "Cladding", hDeur: "Windows & Doors", hLicht: "Lighting",
    kFoto: "Photorealistic", kDag: "Day / Evening", kMaat: "Show dimensions", kVol: "Full screen", kRond: "360 degree view", hint: "Drag to rotate, scroll or pinch to zoom",
    ariaStage: "Preview of your extension", ariaFoto: "Photo of the extension with your choices", ariaPaneel: "Design panel", ariaStappen: "Steps",
    mBeeld: "An image could not be loaded. Check the images/scene folder.", mWebgl: "360° does not work in this browser. You are seeing the photo.", mRond: "The 360° view could not be loaded. Please try again.",
    mDakLicht: "The skylight is on the roof and cannot be seen from the front.", mDakPlat: "This roof looks the same from the front.", mGroen: "The green roof cannot be seen from the front.", mBinnen: "You can see this choice in the inside view.", kijk360: "View in 360°", kijkBinnen: "View inside",
    mDownload: "Downloading works once the page is on a website or local server.", mVol: "Full screen is not allowed here.",
    offerteTitel: "Request quote", offerteIntro: "This is your design. Fill in your details for a tailored quote.", pcTitel: "For example 1234 AB", telTitel: "At least 10 digits", showroom: "I would like to plan a showroom visit (Amsterdam area)",
    testTekst: "Your request is complete, but it cannot be sent automatically yet. Use the button below to send it by email.", contact: "We will contact you at", groter: (b, d) => `Larger than ${b} x ${d} m? Then we design it for you.`, neemContact: "Contact us", grootOnderwerp: "Extension larger than the configurator",
    delenNote: "The number of sections depends on the width: 0.80 m per section and 0.50 m of roof on all sides.", delenAangepast: n => `This size fits at most ${n} ${n === 1 ? "section" : "sections"}.`, geenLichtstraat: "This rooflight does not fit this size. The roof is now a flat roof.",
    binnenNote: "Left and right here are as seen from inside, facing the garden.", vanBinnen: "seen from inside", rGips: "Walls and ceiling: visible plasterboard (no plastering)",
    schaal: "Example photo, not to scale", startpunt: "This wooden extension is a starting point. You choose the cladding, doors, roof and overhang yourself in the next steps.",
    deelBewaard: "Your design is saved in this browser.", deelTekst: "Anyone with the link can open exactly this design.", deelLink: "Link to your design", kopieer: "Copy link", gekopieerd: "Copied", deelFoto: "Download image", deelBericht: "See my extension: ", deelOnderwerp: "My extension", deelTitel: "Save & share", bestand: "my-extension.jpg",
    stType: "Type & size", stGevel: "Facade & frames", stDak: "Roof & skylight", stAfwerking: "Finishing", stBinnen: "Inside", stSite: "Site questions",
    secType: "EXTENSION TYPE", secMaat: "DIMENSIONS", secGevel: "CLADDING", secDeur: "WINDOWS & DOORS", secDak: "ROOF OPTIONS",
    secAfvoer: "DRAINPIPE", secDakrand: "ROOF EDGE", secOpties: "OUTSIDE LIGHT, POWER & WATER", secInside: "INTERIOR", secSite: "SITE QUESTIONS",
    kleurSub: "Frame colour", nieuw: "New", insideView: "Inside",
    insideNote: "Choose how your extension looks inside: floor, heating and lighting.",
    insideVloer: "Floor", insideVerwarming: "Heating", insideVerlichting: "Lighting",
    optBinnen: "Interior finishing",
    nvtNote: "A glass conservatory has no wall cladding. If you choose one anyway, the type becomes Modern Flat Roof.",
    entreeQ: "No rear entrance?", entreeU: "Extra crane needed during installation", doorbraakQ: "Facade breakthrough?", doorbraakU: "Opening to the existing house",
    postcodeQ: "Postcode", postcodeU: "For the transport costs in your quote", nee: "No", ja: "Yes",
    breedte: "Width", diepte: "Depth", hoogte: "Height", m: " m",
    offerte: "REQUEST QUOTE", delen: "SAVE & SHARE", reset: "Start over",
    prijs: "incl. installation", total: "Total incl. installation",
    naam: "Name", email: "Email", telefoon: "Phone", straat: "Street and house number", stad: "Town", postcode: "Postcode",
    opmerkingen: "Remarks", stuur: "REQUEST QUOTE", terug: "Back",
    sitevragen: "Site questions",
    test: "Your request has not been sent yet", verzonden: "Thank you, your request has been sent", fout: "Sending failed.",
    uitleg: "Help", uitlegTitle: "How the configurator works", uitlegIntro: "Design your extension and see the result immediately in the preview. Here is how to use the buttons below the preview:", uitlegSluit: "Close",
    uitlegStappen: [
      ["Choose your extension", "Choose your type, dimensions, cladding, doors, roof, finishing and interior step by step. The price at the bottom updates instantly."],
      ["See the photo", "The photo view shows an example of your extension with your choices. It is not to scale. Click the labels on the photo to change a part quickly. Press Photorealistic again for a clean photo without labels."],
      ["Spin in 360°", "Press 360° to view your extension in 3D from every side. Drag to rotate, scroll or pinch to zoom. The arrow keys and +/- also work."],
      ["Look inside", "Inside shows your selected floor, heating and lighting in the photo view and in 360°. Click again to go back outside."],
      ["Day and evening", "Day / Evening shows your extension in daylight or in the evening with the lights on."],
      ["Dimensions and screen", "Show dimensions puts width, depth and height on the preview. Full Screen shows the preview large."],
      ["Quote or share", "Request a tailored quote or save your design and share it with a link. The prices shown are indicative."],
    ],
  },
};
const kleurStr2 = (c, f) => c.map(v => v * f);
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
function deuren(g, c, soort, roeden, materiaal) {
  const L = 232.3, R = 682.7, T = 370.3, H = 228.9, n = soort === "schuif" ? 2 : 4, w = (R - L) / n, dik = { kunststof: 4.5, hout: 2.5 }[materiaal] || 0; // kunststof en hout hebben bredere profielen
  const metaal = (x, y) => { g.fillStyle = "#c9cdd0"; g.fillRect(x, y, 2, 15); g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x + 2, y, .8, 15); };
  if (soort === "vouw") {
    for (let i = 0; i < n; i++) paneel(g, c, L + i * w, T, w, H, 7.5 + dik);
    [1, 3].forEach(i => { for (const y of [390, 482, 574]) { balk(g, c, L + i * w - 1.8, y, 3.6, 11); } });
    metaal(L + 2 * w - 4.6, 480); metaal(L + 2 * w + 3, 480);
  } else if (soort === "schuif" || soort === "4-deel") { // schuivende delen liggen iets achter de vaste delen
    const binnenste = i => n === 2 ? i === 1 : i === 1 || i === 2;
    for (let i = 0; i < n; i++) paneel(g, kleurStr2(c, binnenste(i) ? .86 : 1), L + i * w - (binnenste(i) ? 2 : 0), T + (binnenste(i) ? 1.5 : 0), w + (binnenste(i) ? 4 : 0), H - (binnenste(i) ? 1.5 : 0), 8 + dik);
    if (n === 2) metaal(L + w + 3, 480); else { metaal(L + 2 * w - 5, 480); metaal(L + 2 * w + 3.4, 480); }
  } else if (soort === "tuin" || soort === "frans") {
    for (let i = 0; i < n; i++) {
      const x = L + i * w, deur = i === 1 || i === 2, d = (deur ? 10 : 7) + dik * .7;
      const onder = deur && soort === "tuin" ? 34 : d * 1.25;
      if (deur && soort === "tuin") { g.fillStyle = kleurStr(c, .98); g.fillRect(x + d, T + H - onder, w - 2 * d, onder - d); balk(g, c, x + d, T + H - onder, w - 2 * d, 3); }
      const hh = H - onder - d;
      if (roeden) { balk(g, c, x + w / 2 - 1.4, T + d, 2.8, hh); for (const k of [1, 2, 3]) balk(g, c, x + d, T + d + hh * k / 4 - 1.4, w - 2 * d, 2.8); }
      paneel(g, c, x, T, w, H, d);
    }
    metaal(L + 2 * w - 6.5, 478); metaal(L + 2 * w + 4.5, 478);
  }
  if (materiaal === "hout") { // nerf in het geschilderde hout
    g.save(); g.strokeStyle = "rgba(0,0,0,.16)"; g.lineWidth = .5;
    for (let i = 0; i <= n; i++) for (const q of [-3.4, -1.2, 1.4, 3.8]) { const x = Math.min(R - 1, Math.max(L + 1, L + i * w + q)); g.beginPath(); g.moveTo(x, T); g.lineTo(x, T + H); g.stroke(); }
    for (const y of [2.2, 5, 7.6]) { g.beginPath(); g.moveTo(L, T + y); g.lineTo(R, T + y); g.moveTo(L, T + H - y); g.lineTo(R, T + H - y); g.stroke(); }
    g.restore();
  }
}
/* dakrand, overhang, afvoerpijpen, stopcontact en kraan op de foto */
const METAAL = { aluminium: [190, 196, 201], "aluminium-zwart": [30, 32, 34], zink: [126, 138, 146], pvc: [238, 239, 238], zwart: [30, 32, 34] };
const nacht = (c, dag) => dag ? c : c.map((v, i) => v * [.78, .77, .79][i]);
function dakrandFoto(g, soort, dag) { balk(g, nacht(METAAL[soort], dag), 101.5, 324.5, 711, 12.5); }
const OV = { l: 77, r: 837, b: 309, o: 328 }; // voorkant van de overhang; steekt 60 cm naar voren
function overhangFoto(g, id, rand, dag, spots) {
  const c = nacht({ "kunst-wit": [238, 239, 238], "kunst-zwart": [38, 40, 42], hout: [231, 224, 210] }[id], dag), { l, r, b, o } = OV;
  const sch = g.createLinearGradient(0, 337, 0, 372); sch.addColorStop(0, "rgba(0,0,0,.42)"); sch.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sch; g.fillRect(102, 337, 710, 35);
  g.beginPath(); g.moveTo(l, o); g.lineTo(r, o); g.lineTo(812.5, 338.5); g.lineTo(101.5, 338.5); g.closePath(); g.fillStyle = kleurStr(c, .66); g.fill();
  if (id === "hout") { g.strokeStyle = "rgba(60,45,30,.3)"; g.lineWidth = .7; for (let i = 1; i < 42; i++) { const k = i / 42; g.beginPath(); g.moveTo(l + (r - l) * k, o); g.lineTo(101.5 + 711 * k, 338.5); g.stroke(); } }
  balk(g, c, l, b, r - l, o - b);
  if (id === "hout") { g.fillStyle = "rgba(60,45,30,.25)"; g.fillRect(l, b + 11, r - l, .8); }
  if (rand) balk(g, nacht(METAAL[rand], dag), l - 1.5, b - 1.5, r - l + 3, 5);
  for (let i = 0; i < spots; i++) {
    const x = 101.5 + 711 * (i + .5) / spots, y = 333.4;
    if (!dag) { g.save(); g.globalCompositeOperation = "screen"; g.beginPath(); g.rect(x - 60, 338.5, 120, 110); g.clip(); for (const [rx, a] of [[13, .5], [24, .32], [36, .2]]) { g.save(); g.translate(x, 340); g.scale(rx / 90, 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, 90); q.addColorStop(0, `rgba(255,192,116,${a})`); q.addColorStop(.45, `rgba(255,178,98,${a * .4})`); q.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = q; g.fillRect(-90, 0, 180, 90); g.restore(); } g.restore(); }
    g.fillStyle = "#cfcac0"; g.beginPath(); g.ellipse(x, y, 6.4, 2.6, 0, 0, 7); g.fill(); g.fillStyle = dag ? "#fff6e2" : "#ffe2ae"; g.beginPath(); g.ellipse(x, y, 4.6, 1.8, 0, 0, 7); g.fill();
  }
}
const PIJP = { links: { x: 123.6, w: 10.4, gat: 120.5, bron: 137.5 }, rechts: { x: 780.8, w: 10.6, gat: 777.5, bron: 760 } };
function pijpWeg(g, kant) { const p = PIJP[kant]; g.drawImage(buf, p.bron * 2, 330 * 2, 17 * 2, 286 * 2, p.gat, 330, 17, 286); } // muur ernaast over de pijp heen
function pijpFoto(g, kant, soort, dag) {
  const c = nacht(METAAL[soort], dag), { x, w } = PIJP[kant], donker = kleurStr2(c, .8);
  g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x + w, 344, 2.4, 272);
  balk(g, c, x, 344, w, 272.5); balk(g, c, x - 2.4, 337.4, w + 4.8, 9);
  for (const y of [391, 487, 583]) balk(g, donker, x - 1.4, y, w + 2.8, 4.4);
}
const spiegel = (kant, x) => kant === "links" ? 914 - x : x; // de foto is symmetrisch rond x = 457
function stopcontactFoto(g, kant, dubbel, dag) {
  const w = dubbel ? 18 : 10, x = spiegel(kant, 726) - w / 2, y = 560; g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 1, y + 1.2, w, 10);
  g.fillStyle = dag ? "#e9eaea" : "#b9b9ba"; g.fillRect(x, y, w, 10); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = .6; g.strokeRect(x, y, w, 10);
  for (let i = 0; i < (dubbel ? 2 : 1); i++) { g.fillStyle = "#4a4e52"; g.beginPath(); g.arc(x + 5 + i * 8, y + 5, 2.7, 0, 7); g.fill(); }
}
function kraanFoto(g, kant, dag) {
  const x = spiegel(kant, 756), y = 545, c = nacht([200, 204, 208], dag); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 3, y + 2, 9, 12);
  balk(g, c, x - 4, y, 8, 5); balk(g, c, x - 1.6, y + 4, 3.6, 10); g.fillStyle = dag ? "#2f6fb0" : "#24527f"; g.fillRect(x - 5, y - 3.6, 10, 3);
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
  const id = ++beurt, mood = S.dag ? "dag" : "avond", serre = S.type === "serre", gid = gevelId(), lampen = serre ? [] : kanten("buitenlamp"), namen = { basis: mood, planten: `planten-${mood}` };
  if (S.binnen) { tekenBinnen(); return; }
  if (!serre && gid !== "steen" && lampen.length) namen.lamp = `gevel-${gid}-${mood}-lamp`;
  if (!serre && lampen.length < 2) namen.kaal = `gevel-${gid}-${mood}-kaal`;
  if (S.kleur !== "antraciet") namen.kozijn = `kozijn-${S.kleur}-${mood}`;
  const im = {}; try { await Promise.all(Object.entries(namen).map(async ([k, n]) => { im[k] = await laad(n); })); } catch (e) { melding(T[S.lang].mBeeld); return; }
  if (id !== beurt) return;
  const sleutel = JSON.stringify([namen, lampen, S.deur, S.roeden, S.materiaal, S.dak === "glas", S.dakbekleding, S.overhang, S.overhangSpots, S.afvoerpijp, S.afvoerPlek, S.stopcontact, S.stopcontactPlek, S.kraan, S.insideVerlichting === "dimbaar", serre]);
  if (sleutel !== vorige) {
    if (!eerste) { fxc.clearRect(0, 0, 1792, 1512); fxc.drawImage(view, 0, 0); fade.getAnimations().forEach(a => a.cancel()); fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 380, easing: "ease-out" }); }
    const c = RGB[S.kleur][mood], vol = i => bx.drawImage(i, 0, 0, 1792, 1512);
    bx.setTransform(1, 0, 0, 1, 0, 0); vol(im.basis); if (im.lamp) vol(im.lamp);
    if (im.kaal) for (const [kant, x] of [["links", 0], ["rechts", 914]]) if (!lampen.includes(kant)) { bx.save(); bx.beginPath(); bx.rect(x, 0, kant === "links" ? 914 : 878, 1512); bx.clip(); vol(im.kaal); bx.restore(); }
    if (im.kozijn) vol(im.kozijn);
    bx.setTransform(2, 0, 0, 2, 0, 0);
    if (serre) serreGlas(bx, c, im.basis);
    if (S.insideVerlichting === "dimbaar") { bx.fillStyle = S.dag ? "rgba(18,20,26,.08)" : "rgba(10,9,12,.2)"; bx.fillRect(232.3, 370.3, 219.7, 228.7); bx.fillRect(462.3, 370.3, 220.4, 228.7); }
    if (S.deur !== "schuif" || S.materiaal !== "aluminium") deuren(bx, c, S.deur, S.roeden === "met", S.materiaal);
    if (!serre) for (const kant of ["links", "rechts"]) if (!kanten("afvoerPlek").includes(kant)) pijpWeg(bx, kant);
    const rand = nvt("dakbekleding") ? "" : S.dakbekleding;
    if (rand) dakrandFoto(bx, rand, S.dag);
    if (S.overhang !== "geen") overhangFoto(bx, S.overhang, rand, S.dag, +S.overhangSpots);
    if (!serre) kanten("afvoerPlek").forEach(k => pijpFoto(bx, k, S.afvoerpijp, S.dag));
    if (S.stopcontact !== "geen") kanten("stopcontactPlek").forEach(k => stopcontactFoto(bx, k, S.stopcontact === "dubbel", S.dag));
    kanten("kraan").forEach(k => kraanFoto(bx, k, S.dag));
    if (S.dak === "glas") glasDak(bx, c, S.dag);
    bx.drawImage(im.planten, 0, 0, 896, 756);
    vorige = sleutel;
  }
  const a = X1().map(v => Math.round(v * 2)), b = Y1().map(v => Math.round(v * 2));
  vx.imageSmoothingQuality = "high";
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) vx.drawImage(buf, X0[i] * 2, Y0[j] * 2, (X0[i + 1] - X0[i]) * 2, (Y0[j + 1] - Y0[j]) * 2, a[i], b[j], a[i + 1] - a[i], b[j + 1] - b[j]);
  eerste = false;
}
/* ---------- binnenkant: interieurafbeelding (2D) op de foto-canvas ---------- */
function tekenBinnen() {
  const g = vx, dag = S.dag, vloer = S.insideVloer, verw = S.insideVerwarming, verlicht = S.insideVerlichting;
  const hex = get("kleur").hex, kozijn = hex === "#ffffff" ? "#f4f4f2" : hex;
  let zb = 17; const rnd = () => { zb = (zb * 16807) % 2147483647; return zb / 2147483647; };
  const lerp = (a, b, t) => a + (b - a) * t, mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
  const kaal = !heeft("stuc"); // zonder stucwerk blijven de gipsplaten zichtbaar
  const wall = kaal ? dag ? [[214, 213, 210], [190, 188, 184]] : [[186, 181, 174], [150, 145, 138]] : dag ? [[243, 238, 229], [224, 215, 201]] : [[214, 204, 189], [176, 164, 148]];
  const wallR = kaal ? dag ? [[205, 204, 201], [178, 176, 172]] : [[174, 169, 162], [136, 131, 125]] : dag ? [[232, 226, 216], [205, 196, 183]] : [[196, 186, 172], [154, 143, 128]];
  const ceil = kaal ? dag ? ["#dcdad5", "#c6c4bf"] : ["#b9b3a9", "#837d74"] : dag ? ["#f8f5ef", "#e9e3d8"] : ["#d8d0c3", "#8f877b"];
  const FL = 128, FR = 768, FT = 112, FB = 538, VX = 448, VY = 330;
  const farY = FB, nearY = 756, kY = (nearY - VY) / (farY - VY);
  const nearX = x => VX + (x - VX) * kY;
  const kC = (112 - VY) / (0 - VY), cNear = x => VX + (x - VX) * kC;
  const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const poly = (pts, c) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = c; g.fill(); };
  const path = pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };

  g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 896, 756);
  g.lineJoin = "round"; g.lineCap = "round";

  const wallPt = (side, t, frac) => { const x = side < 0 ? 128 * t : 896 - 128 * t, bot = 756 - 218 * t, top = 112 * t; return [x, bot - frac * (bot - top)]; };
  // wanden
  let wg = g.createLinearGradient(0, 0, 0, 756); wg.addColorStop(0, mix(wall[0], wall[0], 0)); wg.addColorStop(.55, mix(wall[0], wall[1], .35)); wg.addColorStop(1, mix(wall[0], wall[1], .85)); g.fillStyle = wg; g.fillRect(0, 0, 896, 756);
  const rp = [[cNear(FR), 0], [896, 0], [896, 756], [nearX(FR), 756], [FR, FB], [FR, FT]];
  let rg = g.createLinearGradient(FR, 0, 896, 0); rg.addColorStop(0, mix(wallR[0], wallR[1], .1)); rg.addColorStop(1, dag ? mix(wallR[0], wallR[1], .75) : mix(wallR[0], wallR[1], .95)); poly(rp, rg);
  //plint
  if (dag) { g.fillStyle = "rgba(255,255,255,.55)"; } else g.fillStyle = "rgba(255,240,215,.18)";
  path([[128, 538], [128, 526], [0, 730], [0, 756], [128, 538]]); g.fill();

  // plafond
  const cp = [[cNear(FL), 0], [cNear(FR), 0], [FR, FT], [FL, FT]];
  let cg = g.createLinearGradient(0, 0, 0, FT); cg.addColorStop(0, ceil[0]); cg.addColorStop(1, ceil[1]); poly(cp, cg);
  g.strokeStyle = dag ? "rgba(120,110,95,.25)" : "rgba(60,50,40,.35)"; g.lineWidth = 2; path(cp); g.stroke();
  const naad = (a, b) => { // naad tussen twee gipsplaten, met schroeven ernaast
    g.strokeStyle = dag ? "rgba(70,68,64,.55)" : "rgba(35,32,28,.6)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34)); g.fillStyle = dag ? "rgba(80,78,74,.5)" : "rgba(35,32,28,.5)";
    for (let i = 0; i < n; i++) for (const s of [-3.5, 3.5]) { const k = (i + .5) / n, v = Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1]); g.beginPath(); g.arc(lerp(a[0], b[0], k) + (v ? s : 0), lerp(a[1], b[1], k) + (v ? 0 : s), .9, 0, 7); g.fill(); }
  };
  if (kaal) {
    const plaat = [0, .3, .54, .73, .88, 1], hoog = [.62, .3, .72, .38, .6];
    for (const side of [-1, 1]) plaat.slice(1).forEach((t, i) => { if (t < 1) naad(wallPt(side, t, 0), wallPt(side, t, 1)); naad(wallPt(side, plaat[i], hoog[i]), wallPt(side, t, hoog[i])); });
    const dakPt = (u, q) => [lerp(lerp(cNear(FL), FL, q), lerp(cNear(FR), FR, q), u), FT * q];
    for (let i = 1; i < 8; i++) naad(dakPt(i / 8, 0), dakPt(i / 8, 1)); for (let i = 0; i < 8; i++) { const q = i % 2 ? .35 : .68; naad(dakPt(i / 8, q), dakPt((i + 1) / 8, q)); }
  }

  // vloer
  const fq = [[nearX(FL), nearY], [nearX(FR), nearY], [FR, FB], [FL, FB]];
  const FP = (u, q) => { const xf = lerp(FL, FR, u), yf = FB, xn = nearX(FL) + u * (nearX(FR) - nearX(FL)); return [lerp(xf, xn, q), lerp(yf, nearY, q)]; };
  g.save(); path(fq); g.clip();
  if (vloer === "tegels") {
    const rows = [0, .12, .28, .48, .72, 1], n = 6, base = dag ? [226, 221, 213] : [198, 190, 177];
    g.fillStyle = mix(base, base, 0); g.fillRect(0, 500, 896, 260);
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, a = FP(u0, rows[j]), b = FP(u1, rows[j]), c = FP(u1, rows[j + 1]), d = FP(u0, rows[j + 1]);
      const f = .94 + rnd() * .1, shade = dag && (i + j) % 2 ? 1.025 : 1; poly([a, b, c, d], `rgb(${base.map(v => Math.min(255, Math.round(v * f * shade))).join()})`);
    }
    g.strokeStyle = dag ? "rgba(135,130,122,.5)" : "rgba(90,84,76,.55)"; g.lineWidth = 1.5;
    for (let i = 0; i <= n; i++) { const a = FP(i / n, 0), b = FP(i / n, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    rows.forEach((q, j) => { if (!j) return; const a = FP(0, q), b = FP(1, q); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
  } else if (vloer === "hout") {
    const cols = 11, rows = [0, .16, .35, .58, .8, 1], base = dag ? [181, 139, 98] : [148, 111, 78];
    g.fillStyle = mix(base, base, 0); g.fillRect(0, 500, 896, 260);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows.length - 1; j++) {
      const off = (j % 2) * .5 / cols, u0 = Math.min(1, Math.max(0, i / cols + off - .25 / cols)), u1 = Math.min(1, Math.max(0, (i + 1) / cols + off - .25 / cols));
      if (u1 <= u0) continue;
      const a = FP(u0, rows[j]), b = FP(u1, rows[j]), c = FP(u1, rows[j + 1]), d = FP(u0, rows[j + 1]), f = .86 + rnd() * .28;
      poly([a, b, c, d], `rgb(${base.map(v => Math.min(255, Math.round(v * f))).join()})`);
    }
    g.strokeStyle = dag ? "rgba(88,56,32,.38)" : "rgba(50,31,17,.55)"; g.lineWidth = 1.2;
    for (let i = 0; i <= cols; i++) { const a = FP(i / cols, 0), b = FP(i / cols, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.strokeStyle = dag ? "rgba(92,58,34,.32)" : "rgba(52,32,18,.45)";
    rows.slice(1).forEach((q, j) => { for (let i = 0; i < cols; i++) { const off = ((j + 1) % 2) * .5 / cols, u = Math.min(1, (i + 1) / cols + off - .25 / cols); if (u >= 1) continue; const a = FP(u, q), w = 2.5 + rnd() * 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + w, a[1]); g.stroke(); } });
        g.strokeStyle = dag ? "rgba(120,80,45,.2)" : "rgba(60,36,20,.25)"; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const u = rnd(), q0 = rnd() * .8, q1 = Math.min(1, q0 + rnd() * .25), a = FP(u, q0), b = FP(u, q1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  } else {
    const base = dag ? [184, 181, 174] : [146, 143, 137];
    const bg = g.createLinearGradient(0, 520, 0, 756); bg.addColorStop(0, mix(base, [255, 255, 255], .16)); bg.addColorStop(1, mix(base, [0, 0, 0], .12)); g.fillStyle = bg; g.fillRect(0, 500, 896, 260);
    for (let i = 0; i < 26; i++) { const x = rnd() * 896, y = 530 + rnd() * 230, r = 30 + rnd() * 90; const q = g.createRadialGradient(x, y, 0, x, y, r); const d = rnd() < .5 ? "255,255,255" : "60,58,55"; q.addColorStop(0, `rgba(${d},.13)`); q.addColorStop(1, `rgba(${d},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.strokeStyle = dag ? "rgba(110,108,102,.35)" : "rgba(60,58,54,.4)"; g.lineWidth = 1.4;
    [.33, .66].forEach(u => { const a = FP(u, 0), b = FP(u, 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
  }
  // daglicht/avondlicht op de vloer
  let hl = g.createLinearGradient(0, FB, 0, 756); if (dag) { hl.addColorStop(0, "rgba(255,255,255,.36)"); hl.addColorStop(.45, "rgba(255,255,255,.06)"); hl.addColorStop(1, "rgba(255,255,255,0)"); } else { hl.addColorStop(0, "rgba(255,205,150,.06)"); hl.addColorStop(1, "rgba(255,160,80,0)"); }
  g.fillStyle = hl; g.fillRect(0, 500, 896, 260);
  if (verw === "vloerverwarming") { const q = g.createRadialGradient(448, 660, 10, 448, 660, 340); q.addColorStop(0, dag ? "rgba(255,178,110,.12)" : "rgba(255,150,70,.22)"); q.addColorStop(1, "rgba(255,150,70,0)"); g.fillStyle = q; g.fillRect(0, 500, 896, 260); }
  g.restore();
  // schaduw langs de randen
  g.strokeStyle = dag ? "rgba(90,78,62,.3)" : "rgba(20,15,10,.45)"; g.lineWidth = 2.5; path(fq); g.stroke();

  // achterwand (voorzijde met glaswand)
  let bw = g.createLinearGradient(0, FT, 0, FB); bw.addColorStop(0, dag ? "#f4f0e8" : "#cfc5b5"); bw.addColorStop(1, dag ? "#e6e0d5" : "#a99d8c"); // grotendeels bedekt door de penanten en de pui P(FL, FT, FR - FL, FB - FT, bw);
  g.fillStyle = dag ? "rgba(90,76,58,.16)" : "rgba(20,15,10,.25)"; g.fillRect(FL, FT, FR - FL, 8);

  // glaswand naar de tuin
  const dw = (FR - FL) * .655, dL = VX - dw / 2, dR = VX + dw / 2, dT = 138, dB = FB;
  g.fillStyle = kaal ? dag ? "#cfcdc9" : "#a19b92" : dag ? "#e9e4da" : "#b3a898"; g.fillRect(FL, FT, dL - FL, FB - FT); g.fillRect(dR, FT, FR - dR, FB - FT);
  g.fillStyle = dag ? "rgba(255,255,255,.25)" : "rgba(255,235,205,.06)"; g.fillRect(dL - 4, dT, 4, dB - dT); g.fillRect(dR, dT, 4, dB - dT);
  if (kaal) for (const [x0, x1, h] of [[FL, dL, 270], [dR, FR, 330]]) { const x = (x0 + x1) / 2; naad([x, FT], [x, FB]); naad([x0, h], [x, h]); naad([x, h + 90], [x1, h + 90]); }
  // tuin
  g.save(); g.beginPath(); g.rect(dL, dT, dR - dL, dB - dT); g.clip();
  const hz = dT + (dB - dT) * .52;
  let sg = g.createLinearGradient(0, dT, 0, hz); if (dag) { sg.addColorStop(0, "#8fb9e8"); sg.addColorStop(.7, "#cfe2f4"); sg.addColorStop(1, "#eef4f8"); } else { sg.addColorStop(0, "#2f3f74"); sg.addColorStop(.55, "#5d5f97"); sg.addColorStop(.88, "#b07e88"); sg.addColorStop(1, "#d99a6b"); } g.fillStyle = sg; g.fillRect(dL, dT, dR - dL, hz - dT);
  if (dag) { const q = g.createRadialGradient(dL + (dR - dL) * .72, dT + 50, 4, dL + (dR - dL) * .72, dT + 50, 110); q.addColorStop(0, "rgba(255,250,220,.9)"); q.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = q; g.fillRect(dL, dT, dR - dL, hz - dT); }
  let lg = g.createLinearGradient(0, hz, 0, dB); if (dag) { lg.addColorStop(0, "#769a4c"); lg.addColorStop(1, "#507235"); } else { lg.addColorStop(0, "#3c5632"); lg.addColorStop(1, "#263a22"); } g.fillStyle = lg; g.fillRect(dL, hz, dR - dL, dB - hz);
  g.fillStyle = dag ? "#55763a" : "#243a22"; for (let i = 0; i < 14; i++) { const x = dL + (i / 13) * (dR - dL), r = 14 + rnd() * 16; g.beginPath(); g.ellipse(x, hz + 2, r, r * .55, 0, Math.PI, 0); g.fill(); }
  if (!dag) for (const u of [.18, .82]) { const q = g.createRadialGradient(dL + (dR - dL) * u, dB - 22, 2, dL + (dR - dL) * u, dB - 22, 55); q.addColorStop(0, "rgba(255,190,110,.7)"); q.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = q; g.fillRect(dL, dB - 90, dR - dL, 90); }
  g.restore();

  // kozijn en deurpanelen
  const fw = { kunststof: 13, hout: 11 }[S.materiaal] || 9, n = S.deur === "schuif" ? 2 : 4, pw = (dR - dL - fw * 2) / n;
  const kader = (x, y, w, h) => { g.fillStyle = kozijn; g.fillRect(x, y, w, h); if (hex === "#ffffff") { g.strokeStyle = "rgba(70,75,80,.4)"; g.lineWidth = 1.2; g.strokeRect(x + .6, y + .6, w - 1.2, h - 1.2); } };
  kader(dL, dT, dR - dL, fw); kader(dL, dB - fw, dR - dL, fw); kader(dL, dT, fw, dB - dT); kader(dR - fw, dT, fw, dB - dT);
  for (let i = 1; i < n; i++) kader(dL + fw + i * pw - fw / 2, dT, fw, dB - dT);
  if (!nvt("roeden") && S.roeden === "met") for (let i = 0; i < n; i++) { const x = dL + fw + i * pw, y0 = dT + fw, hh = dB - dT - fw * 2 - (S.deur === "tuin" ? 50 : 0); kader(x + pw / 2 - 1.5, y0, 3, hh); for (const k of [1, 2, 3]) kader(x, y0 + hh * k / 4 - 1.5, pw, 3); }
  if (S.deur === "tuin") for (const i of [1, 2]) kader(dL + fw + i * pw, dB - fw - 50, pw, 50);
  // glans over glas
  g.save(); g.beginPath(); g.rect(dL + fw, dT + fw, dR - dL - fw * 2, dB - dT - fw * 2); g.clip();
  let gl = g.createLinearGradient(dL, dT, dR, dB); gl.addColorStop(0, dag ? "rgba(255,255,255,.16)" : "rgba(190,210,255,.08)"); gl.addColorStop(.45, "rgba(255,255,255,.02)"); gl.addColorStop(1, "rgba(20,30,45,.12)"); g.fillStyle = gl; g.fillRect(dL, dT, dR - dL, dB - dT);
  g.fillStyle = "rgba(255,255,255,.09)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(dL + 60 + i * 120, dT); g.lineTo(dL + 100 + i * 120, dT); g.lineTo(dL + 30 + i * 120, dB); g.lineTo(dL - 10 + i * 120, dB); g.fill(); }
  g.restore();
  // gordijnen
  for (const k of [0, 1]) {
    const x0 = k ? dR - 66 : dL, dir = k ? -1 : 1;
    for (let i = 0; i < 10; i++) {
      const x = x0 + dir * i * 6.6, a = .42 + .47 * (.5 + .5 * Math.sin(i * 1.7 + .6));
      let cg2 = g.createLinearGradient(x, 0, x + dir * 6.6, 0); cg2.addColorStop(0, dag ? `rgba(226,223,217,${a})` : `rgba(196,186,174,${a})`); cg2.addColorStop(.5, dag ? `rgba(248,246,242,${a})` : `rgba(214,202,186,${a})`); cg2.addColorStop(1, dag ? `rgba(196,192,185,${a})` : `rgba(160,150,138,${a})`); g.fillStyle = cg2; g.fillRect(Math.min(x, x + dir * 6.6), dT + 8, 6.8, dB - dT - 6);
    }
    g.fillStyle = dag ? "rgba(200,197,191,.9)" : "rgba(150,140,128,.9)"; g.fillRect(Math.min(x0, x0 + dir * 66), dT, 66, 7);
  }
  // handgrepen
  g.fillStyle = "#c9cdd0"; g.fillRect(VX - 8, 410, 3.5, 26); g.fillRect(VX + 5, 410, 3.5, 26);

  const wquad = (side, t1, t2, f1, f2, fill, stroke) => {
    const pts = [wallPt(side, t1, f1), wallPt(side, t2, f1), wallPt(side, t2, f2), wallPt(side, t1, f2)];
    path(pts); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.4; g.stroke(); }
    return pts;
  };
  const ws = dag ? "rgba(70,60,48,.45)" : "rgba(20,14,10,.55)";

  // verwarming
  if (verw === "radiatoren") {
    for (const side of kanten("radiatorPlek").map(k => k === "links" ? -1 : 1)) {
      const t1 = .34, t2 = .72, f1 = .16, f2 = .64;
      let rgrad = g.createLinearGradient(...wallPt(side, t1, f1), ...wallPt(side, t2, f1)); rgrad.addColorStop(0, dag ? "#ffffff" : "#d8d3cb"); rgrad.addColorStop(1, dag ? "#e3dfd8" : "#b9b2a8");
      wquad(side, t1, t2, f1, f2, rgrad, ws);
      g.strokeStyle = dag ? "rgba(120,118,112,.45)" : "rgba(50,46,40,.5)"; g.lineWidth = 1;
      for (let i = 1; i < 15; i++) { const t = lerp(t1, t2, i / 15), a = wallPt(side, t, f1 + .025), b = wallPt(side, t, f2 - .025); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      // leidingen en kraan
      g.strokeStyle = dag ? "#b9bcbe" : "#8a8782"; g.lineWidth = 2.6;
      const p1 = wallPt(side, lerp(t1, t2, .12), f1), p2 = wallPt(side, lerp(t1, t2, .88), f1), d1 = wallPt(side, lerp(t1, t2, .12), 0), d2 = wallPt(side, lerp(t1, t2, .88), 0);
      g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(d1[0], d1[1]); g.moveTo(p2[0], p2[1]); g.lineTo(d2[0], d2[1]); g.stroke();
      g.fillStyle = dag ? "#d8dadc" : "#a7a5a0"; const v = wallPt(side, lerp(t1, t2, .1), f1 - .045); g.beginPath(); g.arc(v[0], v[1], 4, 0, 7); g.fill();
    }
  } else if (verw === "warmtepomp") {
    const t1 = .3, t2 = .82, f1 = .72, f2 = .93;
    let hg = g.createLinearGradient(...wallPt(1, t1, f2), ...wallPt(1, t2, f1)); hg.addColorStop(0, dag ? "#ffffff" : "#dcd7cf"); hg.addColorStop(1, dag ? "#e4e0d9" : "#bbb4a9");
    //schaduw
    poly([wallPt(1, t1, f1 - .02), wallPt(1, t2, f1 - .02), wallPt(1, t2, f2 - .04), wallPt(1, t1, f2 - .04)], "rgba(0,0,0,.14)");
    wquad(1, t1, t2, f1, f2, hg, ws);
    const a = wallPt(1, t1 + .04, f1 + .04), b = wallPt(1, t2 - .04, f1 + .04); g.strokeStyle = dag ? "rgba(95,100,105,.7)" : "rgba(50,50,55,.8)"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    const dl = wallPt(1, t2 - .12, f2 - .045); g.fillStyle = dag ? "#5aa0c8" : "#7fd0ea"; g.beginPath(); g.arc(dl[0], dl[1], 2.6, 0, 7); g.fill();
    wquad(1, .28, .38, .52, .64, dag ? "#ffffff" : "#cfc9c0", ws); const sc = wallPt(1, .33, .58); g.fillStyle = dag ? "#cfd8da" : "#5f8792"; g.fillRect(sc[0] - 5, sc[1] - 4, 10, 8);
  } else if (verw === "vloerverwarming") {
    const t1 = .54, t2 = .8, f1 = .06, f2 = .34;
    wquad(-1, t1, t2, f1, f2, dag ? "#f3f1ed" : "#cfc8be", ws);
    for (let i = 0; i < 6; i++) { const t = lerp(t1, t2, (i + .7) / 6.7), a = wallPt(-1, t, f1 + .03), b = wallPt(-1, t, f2 - .03); g.strokeStyle = i % 2 ? (dag ? "#c96a4f" : "#a8503d") : (dag ? "#5b86a8" : "#52718c"); g.lineWidth = 2.6; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.strokeStyle = dag ? "#bdc0c2" : "#8b8984"; g.lineWidth = 2.1; for (const t of [t1 + .04, t2 - .04]) { const a = wallPt(-1, t, f1), b = wallPt(-1, t, 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    wquad(-1, .2, .3, .52, .65, dag ? "#ffffff" : "#cfc9c0", ws); const sc = wallPt(-1, .25, .585); g.fillStyle = dag ? "#cfd8da" : "#5f8792"; g.fillRect(sc[0] - 5, sc[1] - 4, 10, 8);
    // thermostaat rechts
    wquad(1, .24, .33, .54, .65, dag ? "#fbfbfa" : "#d6d0c7", ws); const ts = wallPt(1, .285, .595); g.fillStyle = dag ? "#9fb3b9" : "#5f8792"; g.fillRect(ts[0] - 5, ts[1] - 5, 10, 10);
  }

  // plafondverlichting
  const CP = (u, q) => { const xl = lerp(cNear(FL), FL, q), xr = lerp(cNear(FR), FR, q), y = lerp(0, FT, q); return [lerp(xl, xr, u), y]; };
  const lampPlek = verlicht === "geen" ? [] : verlicht === "bright-spot" ? [[.34, .48], [.66, .48]] : verlicht === "spots" ? [[.2, .3], [.5, .3], [.8, .3], [.2, .62], [.5, .62], [.8, .62]] : [[.24, .36], [.76, .36], [.24, .66], [.76, .66]];
  const glowC = verlicht === "dimbaar" ? "255,190,120" : verlicht === "bright-spot" ? "255,246,225" : "255,224,177";
  const gloed = dag ? .28 : 1, r0 = verlicht === "bright-spot" ? 15 : 8;
  lampPlek.forEach(([u, q], i) => {
    const [x, y] = CP(u, q), r = r0 * (1 - .42 * q), ry = r * .52, rx = r * 1.18;
    const gr = g.createRadialGradient(x, y, 0, x, y, rx * 4.2); gr.addColorStop(0, `rgba(${glowC},${.5 * gloed})`); gr.addColorStop(.35, `rgba(${glowC},${.16 * gloed})`); gr.addColorStop(1, `rgba(${glowC},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx * 4.2, ry * 4.2, 0, 0, 7); g.fill();
    g.fillStyle = dag ? "#e5e0d7" : "#9d958a"; g.beginPath(); g.ellipse(x, y, rx + 3, ry + 1.8, 0, 0, 7); g.fill();
    g.fillStyle = dag ? (verlicht === "dimbaar" ? "#fff1d8" : "#fff8e8") : verlicht === "dimbaar" ? "#ffc98a" : "#ffeccb"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    if (!dag) { let q2 = g.createRadialGradient(x, y, 0, x, y, rx * 1.9); q2.addColorStop(0, `rgba(${glowC},.95)`); q2.addColorStop(1, `rgba(${glowC},0)`); g.fillStyle = q2; g.beginPath(); g.ellipse(x, y, rx * 1.9, ry * 1.9, 0, 0, 7); g.fill(); }
  });
  kanten("lichtpunt").forEach(k => { // lichtpunt: opbouwlamp aan het plafond
    const [x, y] = CP(k === "links" ? .12 : .88, .72), a = g.createRadialGradient(x, y + 12, 0, x, y + 12, 70); a.addColorStop(0, `rgba(255,226,180,${.6 * gloed})`); a.addColorStop(1, "rgba(255,226,180,0)"); g.fillStyle = a; g.fillRect(x - 70, y - 58, 140, 140);
    g.fillStyle = "#3a3d40"; g.fillRect(x - 17, y, 34, 9); g.beginPath(); g.ellipse(x, y, 17, 5, 0, 0, 7); g.fill(); g.fillStyle = dag ? "#fff6e4" : "#ffe4b4"; g.beginPath(); g.ellipse(x, y + 9, 17, 5.4, 0, 0, 7); g.fill();
  });
  if (verlicht === "dimbaar") { // dimmer op de muur
    wquad(-1, .17, .28, .52, .69, dag ? "#f7f5f1" : "#d4cdc3", ws);
    const c = wallPt(-1, .225, .605); g.fillStyle = dag ? "#3d4348" : "#2c3033"; g.beginPath(); g.arc(c[0], c[1], 6.5, 0, 7); g.fill(); g.strokeStyle = dag ? "#8a9196" : "#6d7479"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + 4, c[1] - 3); g.stroke();
  }
  // avond: warme gloed over het interieur
  if (!dag) { let q = g.createRadialGradient(448, 300, 40, 448, 380, 520); q.addColorStop(0, `rgba(255,${verlicht === "dimbaar" ? 170 : 198},110,.12)`); q.addColorStop(1, "rgba(30,20,35,.26)"); g.fillStyle = q; g.fillRect(0, 0, 896, 756); }
  g.restore();
}

function tekenMaten() {
  const d = $("#dims"); if (!dims || S.binnen) { d.innerHTML = ""; return; }
  const l = kx(102), r = kx(812), t = ky(320), y = 631, hx = l - 14;
  const lijn = (a, b, c, e) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}"/>`;
  const chip = (x, y, s) => `<rect x="${x - 26}" y="${y - 9}" width="52" height="18" rx="9"/><text x="${x}" y="${y + 3.6}">${s} m</text>`;
  d.innerHTML = lijn(l, y, r, y) + lijn(l, y - 6, l, y + 6) + lijn(r, y - 6, r, y + 6)
    + lijn(hx, t, hx, 614) + lijn(hx - 6, t, hx + 6, t) + lijn(hx - 6, 614, hx + 6, 614)
    + lijn(r + 2, t - 3, r - 46, t - 47) + lijn(r - 3, t + 2, r + 7, t - 8) + lijn(r - 51, t - 42, r - 41, t - 52)
    + chip((l + r) / 2, y, m(S.breedte)) + chip(Math.max(28, hx), (t + 614) / 2 - 40, m(S.hoogte)) + chip(r - 22, t - 25, m(S.diepte));
}
function pasAan() { // foto vult het vlak (cover); de binnenkant-illustratie past helemaal in het vlak
  const s = $("#stage"), w = s.clientWidth, h = s.clientHeight, b = S.binnen, k = b ? Math.min(w / 896, h / 756) : Math.max(w / 896, h / 756), p = $("#photo").style;
  s.classList.toggle("bin", b); s.classList.toggle("avond", !S.dag);
  p.width = 896 * k + "px"; p.height = 756 * k + "px"; p.left = (w - 896 * k) / 2 + "px"; p.top = (b ? (h - 756 * k) / 2 : (h - 756 * k) * .72) + "px";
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
  try { await laadRond(); } catch (e) { k.classList.remove("bezig"); if (S.rond) { S.rond = false; toon(); melding(e.webgl ? T[S.lang].mWebgl : T[S.lang].mRond); } return; }
  k.classList.remove("bezig"); if (!S.rond) return;
  Rond.zet({ ...S, gevelId: gevelId(), nvt: Object.fromEntries(Object.keys(GROEPEN).map(g => [g, nvt(g)])) }, dims ? [m(S.breedte) + " m", m(S.diepte) + " m", m(S.hoogte) + " m"] : null);
  if (!st.classList.contains("in3d")) { st.classList.add("in3d"); Rond.aan(); $("#hint").classList.add("show"); clearTimeout(hintTimer); hintTimer = setTimeout(hintWeg, 6000); }
}

/* ---------- opslaan & delen ---------- */
const pak = () => btoa(JSON.stringify({ ...S, v: 4 })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const schoonPc = t => String(t).replace(/[^0-9A-Za-z ]/g, "").slice(0, 7);
function oudOntwerp(o) { // links en bewaarde ontwerpen van vóór 24-12-2026, met losse opties
  if ("lichtpunt" in o || !Array.isArray(o.opties)) return;
  const h = id => o.opties.includes(id), zijde = (l, r) => l && r ? "beide" : l ? "links" : r ? "rechts" : "geen";
  if (o.deur === "2-deel") o.deur = "schuif";
  if (o.deur === "tuin") o.roeden = "met";
  o.buitenlamp = h("wand") || h("buitenlamp-twee") ? "beide" : "geen"; o.lampSchakeling = h("dimmer") ? "dimmer" : "schakelaar";
  o.stopcontact = h("stroom") || h("stopcontact-dubbel") ? "dubbel" : h("stopcontact-enkel") ? "enkel" : "geen"; o.kraan = h("kraan") ? "links" : "geen";
  o.groendak = h("groen") ? "sedum" : "geen"; o.overhang = h("overhang-plastic") ? "kunst-wit" : h("overhang-hout") ? "hout" : "geen";
  o.overhangSpots = h("spots-aantal") && o.overhang !== "geen" ? "1" : "0"; o.spotSchakeling = h("spots-gestuurd") ? "automatisch" : "geschakeld";
  o.lichtpunt = h("puntlicht-beide") ? "beide" : zijde(h("puntlicht-links"), h("puntlicht-rechts"));
  if (h("radiator-links") || h("radiator-beide")) { o.insideVerwarming = "radiatoren"; o.radiatorPlek = h("radiator-beide") ? "beide" : "links"; }
  else if (o.insideVerwarming === "radiatoren") o.radiatorPlek = "beide";
  if (h("spots") && o.insideVerlichting !== "dimbaar") o.insideVerlichting = "spots";
}
function lees(t) {
  try {
    const o = JSON.parse(atob(t.replace(/-/g, "+").replace(/_/g, "/"))), n = start();
    for (const k in C.maten) if (Number.isFinite(+o[k])) n[k] = klem(k, +o[k]);
    oudOntwerp(o);
    for (const g in GROEPEN) if (typeof o[g] === "string" && lijst(g).some(x => x.id === o[g])) n[g] = o[g];
    if (!(o.v >= 4)) for (const g of ["radiatorPlek", "lichtpunt"]) n[g] = { links: "rechts", rechts: "links" }[n[g]] || n[g]; // tot v3 was links hier vanuit de tuin gezien
    if (Array.isArray(o.opties)) n.opties = C.opties.map(x => x.id).filter(x => o.opties.includes(x));
    n.dag = !!o.dag; n.rond = !!o.rond; n.binnen = !!o.binnen;
    if (o.site) { n.site.entree = !!o.site.entree; n.site.doorbraak = !!o.site.doorbraak; n.site.postcode = schoonPc(o.site.postcode || ""); }
    n.lang = o.lang === "en" ? "en" : "nl"; S = n; return true;
  } catch (e) { return false; }
}
const klem = (k, v) => { const o = C.maten[k]; return +(Math.min(o.max, Math.max(o.min, Math.round((v - o.min) / o.stap) * o.stap + o.min))).toFixed(2); };
const link = () => location.href.split("#")[0] + "#" + pak();
const bewaar = () => { try { localStorage.setItem("aanbouw", pak()); return true; } catch (e) { return false; } };

/* ---------- vensters ---------- */
const dlg = $("#dlg");
const open = h => { dlg.innerHTML = `<button class="x" aria-label="${T[S.lang].sluiten}">×</button>` + h; if (!dlg.open) dlg.showModal(); };
dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".x,[data-dicht]")) dlg.close(); });
let tt; function melding(t, knop, f) { const e = $("#toast"); e.textContent = t; if (knop) { const b = document.createElement("button"); b.textContent = knop; b.onclick = () => { e.classList.remove("show"); f(); }; e.append(b); } e.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("show"), knop ? 6000 : 3500); }
const tabel = () => {
  const l = T[S.lang], rs = regels(), rij = (a, b, c = "") => `<div${c ? ` class="${c}"` : ""}><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
  return `<div class="lines">${["buiten", "binnen", "project"].map(d => rij(l[d], euro(som(d)), "deel") + rs.filter(r => r.deel === d).map(r => rij(r.tekst, r.tarief || (r.open ? l.volgt : r.bedrag ? (r.ca ? l.ca + " " : "") + euro(r.bedrag) : l.inbegrepen))).join("")).join("")}${rij(l.total + (C.afronden > 1 ? ` (${l.afgerond} € ${C.afronden})` : ""), euro(totaal()))}</div>${rs.some(r => r.ca) ? `<p class="openstaand">${esc(l.caUitleg)}</p>` : ""}${rs.some(r => r.open) ? `<p class="openstaand">${esc(l.openUitleg)}</p>` : ""}`;
};

$("#delen").onclick = () => {
  const L = T[S.lang], ok = bewaar(), l = link(), t = encodeURIComponent(L.deelBericht + l);
  history.replaceState(null, "", "#" + pak());
  open(`<h2 id="dlgT">${esc(L.deelTitel)}</h2><p>${ok ? L.deelBewaard + " " : ""}${L.deelTekst}</p>
    <div class="link"><input readonly aria-label="${L.deelLink}" value="${esc(l)}"><button class="btn pri" id="kopieer">${L.kopieer}</button></div>
    <div class="acts"><a class="btn sec2" target="_blank" rel="noopener" href="https://wa.me/?text=${t}">WhatsApp</a><a class="btn sec2" href="mailto:?subject=${encodeURIComponent(L.deelOnderwerp)}&body=${t}">E-mail</a><button class="btn sec2" id="foto">${L.deelFoto}</button></div>`);
  $("#kopieer").onclick = async e => { const i = dlg.querySelector("input"); i.select(); try { await navigator.clipboard.writeText(l); } catch (x) { document.execCommand("copy"); } e.target.textContent = L.gekopieerd; };
  $("#foto").onclick = () => { try { const a = document.createElement("a"); a.href = S.rond && $("#stage").classList.contains("in3d") ? Rond.foto() : view.toDataURL("image/jpeg", .92); a.download = L.bestand; a.click(); } catch (e) { dlg.close(); melding(L.mDownload); } };
};
const mailLink = d => { // reserve als versturen niet kan: de klant mailt zelf, met de link naar het ontwerp
  const l = T[S.lang], w = (k, v) => v ? `${k}: ${v}` : "";
  const t = [w(l.naam, d.naam), w(l.email, d.email), w(l.telefoon, d.telefoon), w(l.straat, d.straat), w(l.postcode, `${d.postcode} ${d.plaats}`), d.showroom ? l.showroom : "", w(l.opmerkingen, d.opmerkingen.slice(0, 400)), w(`${l.total}, ${l.excl(aantalOpen())}`, euro(d.totaal)), "", d.link].filter((x, i) => x || i === 8);
  return `mailto:${C.offerteEmail}?subject=${encodeURIComponent(l.mailOnderwerp)}&body=${encodeURIComponent(t.join("\r\n"))}`;
};
$("#offerte").onclick = () => {
  const l = T[S.lang];
  open(`<h2 id="dlgT">${l.offerteTitel}</h2><p>${l.offerteIntro}</p><div id="tabel">${tabel()}</div>
  <form class="form" id="form">
    <label>${l.naam}<input name="naam" required autocomplete="name"></label>
    <label>${l.email}<input name="email" type="email" required autocomplete="email"></label>
    <label>${l.telefoon}<input name="telefoon" type="tel" required autocomplete="tel" pattern="[+]?(?:[ .\\(\\)\\-]*[0-9]){10,15} *" title="${l.telTitel}"></label>
    <label>${l.straat}<input name="straat" required autocomplete="street-address"></label>
    <label>${l.postcode}<input name="postcode" required autocomplete="postal-code" pattern="[1-9][0-9]{3} ?[A-Za-z]{2}" title="${l.pcTitel}" value="${esc(S.site.postcode)}"></label>
    <label>${l.stad}<input name="plaats" required autocomplete="address-level2"></label>
    <label class="wide">${l.opmerkingen}<textarea name="opmerkingen" rows="3"></textarea></label>
    <label class="honing" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="wide vink"><input type="checkbox" name="showroom" value="ja"><span>${l.showroom}</span></label>
    <div class="sitevragen wide" style="margin-top:.4rem">
      <h3 class="sub" style="margin-top:0">${l.sitevragen}</h3>
      ${siteVraag("entree")}${siteVraag("doorbraak")}
    </div>
    ${C.privacyUrl ? `<p class="wide note"><a href="${esc(C.privacyUrl)}" target="_blank" rel="noopener">${esc(l.ckPrivacy)}</a></p>` : ""}
    <div class="wide acts" style="margin-top:.4rem"><button class="btn pri" id="stuur">${l.stuur}</button><button type="button" class="btn sec2" data-dicht>${l.terug}</button></div></form>`);
  toon(); // zet ook de knoppen van de klantvragen in dit venster goed
  $("#form").elements.postcode.oninput = e => { S.site.postcode = schoonPc(e.target.value); toon(); };
  $("#form").onsubmit = async e => {
    e.preventDefault();
    const l = T[S.lang], f = Object.fromEntries(new FormData(e.target));
    const { rond, binnen, dag, ...ontwerp } = S;
    const data = { ...f, showroom: f.showroom === "ja", taal: S.lang, ontwerp, // regels altijd in het Nederlands
      regels: regels("nl").map(r => ({ deel: r.deel, omschrijving: r.tekst + (r.ca ? " (gemiddelde marktprijs)" : ""), bedrag: r.open ? null : Math.round(r.bedrag), toelichting: r.tarief })),
      subtotalen: { buiten: Math.round(som("buiten")), binnen: Math.round(som("binnen")), project: Math.round(som("project")) }, totaal: totaal(), link: link() };
    const mail = C.offerteEmail ? `<a class="btn sec2" href="${esc(mailLink(data))}">${l.mailKnop}</a>` : "";
    if (!C.offerteUrl) return open(`<h2 id="dlgT">${l.test}</h2><p>${l.testTekst}</p><div class="acts">${mail}<button class="btn sec2" data-dicht>${l.sluiten}</button></div>`);
    const k = $("#stuur"); k.disabled = true; k.textContent = l.bezig;
    try { const r = await fetch(C.offerteUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); if (!r.ok) throw r; open(`<h2 id="dlgT">${l.verzonden}</h2><p>${l.contact} ${esc(data.email)}.</p><button class="btn pri" data-dicht>${l.sluiten}</button>`); }
    catch (x) { k.disabled = false; k.textContent = l.stuur; const w = $("#fout") || Object.assign(document.createElement("p"), { id: "fout", className: "wide fout" }); w.setAttribute("role", "alert"); w.innerHTML = `${esc(l.fout)} ${mail}`; $("#form").append(w); w.scrollIntoView({ block: "nearest" }); }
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
  const lijn = mobiel() ? $("#stage").offsetHeight + 140 : scr.getBoundingClientRect().top + 170;
  const eind = mobiel() ? innerHeight + scrollY >= document.documentElement.scrollHeight - 4 : scr.scrollTop + scr.clientHeight >= scr.scrollHeight - 4;
  let n = 0;
  STAPPEN.forEach(([, s], i) => { const el = $("#sec-" + s); if (el && el.getBoundingClientRect().top < lijn) n = i; });
  if (eind && (mobiel() ? document.documentElement.scrollHeight > innerHeight + 8 : scr.scrollHeight > scr.clientHeight + 8)) n = STAPPEN.length - 1;
  $$("#steps button").forEach((b, i) => { b.classList.toggle("on", i === n); if (i === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  const p = mobiel() ? scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) : scr.scrollTop / Math.max(1, scr.scrollHeight - scr.clientHeight);
  $("#progress").style.transform = `scaleX(${Math.max(0, Math.min(1, p || 0))})`;
}
scr.addEventListener("scroll", stap, { passive: true }); addEventListener("scroll", stap, { passive: true }); addEventListener("resize", stap);

async function dakIn360() { S.binnen = false; S.rond = true; toon(); try { await laadRond(); Rond.kijk("dak"); } catch (x) {} }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "dakrond") { if (mobiel()) scrollTo({ top: $("#sec-dak").offsetTop - $("#stage").offsetHeight, behavior: "smooth" }); return dakIn360(); }
  if (b.id === "cookies") return cookieMelding();
  if (b.dataset.naar) return naar(b.dataset.naar);
  if (b.dataset.g) {
    const g = b.dataset.g, id = b.dataset.id;
    if (g === "type") { if (S.type !== id) Object.assign(S, { type: id }, get("type", id).kies); }
    else { if (g === "gevel" && S.type === "serre") { S.type = "steen"; if (S.dak === "glas") S.dak = "plat"; } S[g] = id; Object.assign(S, get(g).kies); }
    toon();
    const l = T[S.lang], binnenKeuze = g.startsWith("inside") || g === "radiatorPlek" || g === "lichtpunt", dakKeuze = ["dak", "monoDelen", "gableDelen", "groendak"].includes(g);
    if (S.rond && !binnenKeuze) { if (window.Rond && $("#stage").classList.contains("in3d")) Rond.kijk(dakKeuze ? "dak" : g === "roeden" || g === "materiaal" ? "deur" : g); }
    else if (binnenKeuze && !S.binnen) melding(l.mBinnen, l.kijkBinnen, () => { S.binnen = true; toon(); });
    else if (dakKeuze && !S.binnen && id !== "glas" && id !== "geen") melding(g === "groendak" ? l.mGroen : id === "plat" ? l.mDakPlat : l.mDakLicht, l.kijk360, dakIn360);
  }
  if (b.dataset.optie) { const o = b.dataset.optie; S.opties = heeft(o) ? S.opties.filter(x => x !== o) : [...S.opties, o]; toon(); if (o === "stuc" && !S.binnen) melding(T[S.lang].mBinnen, T[S.lang].kijkBinnen, () => { S.binnen = true; toon(); }); }
  if (b.id === "reset") { S = { ...start(), rond: S.rond, lang: S.lang }; try { localStorage.removeItem("aanbouw"); } catch (x) {} history.replaceState(null, "", location.href.split("#")[0]); toon(); mobiel() ? scrollTo({ top: 0 }) : scr.scrollTo({ top: 0 }); }
  if (b.dataset.site) {
    const site = b.dataset.site;
    S.site[site] = b.dataset.waarde != null ? b.dataset.waarde === "1" : !S.site[site];
    toon();
  }
});
// pijltjestoetsen binnen een keuzegroep
document.addEventListener("keydown", e => {
  const b = e.target.closest?.('[role="radio"]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !d) return;
  e.preventDefault(); const l = $$(`[data-g="${b.dataset.g}"]`).filter(x => !x.hidden), n = l[(l.indexOf(b) + d + l.length) % l.length]; n.focus(); n.click();
});
function maatInvoer(e) {
  const t = e.target, k = t.dataset?.maat; if (!k) return;
  if (t.type === "range") { S[k] = klem(k, +t.value); toon(); }
  else if (e.type === "change") {
    let v = parseFloat(t.value.replace(",", ".")), l = T[S.lang], o = C.maten[k];
    if (Number.isFinite(v)) {
      if (v > 20) v /= 100; // ingevuld in centimeters
      S[k] = klem(k, v);
    }
    t.blur(); toon();
    if (v > o.max && k !== "hoogte") melding(l.groter(m(C.maten.breedte.max), m(C.maten.diepte.max)), l.neemContact, () => { location.href = grootMail(); });
  }
}
scr.addEventListener("input", maatInvoer); scr.addEventListener("change", maatInvoer);
scr.addEventListener("input", e => { if (e.target.id === "site-postcode") { S.site.postcode = schoonPc(e.target.value); toon(); } });
scr.addEventListener("focusin", e => { if (e.target.type === "text") e.target.select(); });
scr.addEventListener("focusout", e => { const k = e.target.dataset?.maat; if (k && e.target.type === "text") setTimeout(() => e.target.value = m(S[k]) + " m"); });
// Fotorealistisch: schone foto zonder labels en maatlijnen; nogmaals klikken zet de labels terug
$("#tfoto").onclick = () => { if (S.rond) { S.rond = false; return toon(); } schoon = !schoon; if (schoon) dims = false; toon(); };
$("#trond").onclick = () => { S.rond = !S.rond; toon(); };
$("#tbin").onclick = () => { S.binnen = !S.binnen; toon(); };
$("#tdag").onclick = () => { S.dag = !S.dag; toon(); };
$("#tmaat").onclick = () => { dims = !dims; toon(); };
$("#tfull").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $("#stage").requestFullscreen?.().catch(() => melding(T[S.lang].mVol)); };
$("#tuitleg").onclick = () => {
  const l = T[S.lang];
  open(`<h2 id="dlgT">${esc(l.uitlegTitle)}</h2><p>${esc(l.uitlegIntro)}</p><div class="uitleg">${l.uitlegStappen.map(([t, u], i) => `<div class="uitleg-item"><i>${i + 1}</i><div><b>${esc(t)}</b><small>${esc(u)}</small></div></div>`).join("")}</div><div class="acts"><button class="btn pri" data-dicht>${esc(l.uitlegSluit)}</button></div>`);
};
document.addEventListener("fullscreenchange", () => $("#tfull").setAttribute("aria-pressed", !!document.fullscreenElement));

function zetTaal(t) {
  S.lang = t === "en" ? "en" : "nl";
  document.documentElement.lang = S.lang;
  $("#lang-nl").setAttribute("aria-pressed", S.lang === "nl");
  $("#lang-en").setAttribute("aria-pressed", S.lang === "en");
  bouw(); toon(); stap(); if ($("#cookie")) cookieMelding();
}
let bewaard = null; try { bewaard = localStorage.getItem("aanbouw"); } catch (e) {}
const laadHash = () => location.hash.length > 1 && lees(location.hash.slice(1));
if (!laadHash() && bewaard) lees(bewaard);
$("#lang-nl").onclick = () => zetTaal("nl");
$("#lang-en").onclick = () => zetTaal("en");
addEventListener("hashchange", () => { if (laadHash()) zetTaal(S.lang); });
zetTaal(S.lang);
/* ---------- chat en tracking: pas na toestemming ---------- */
let toestemming = null; try { toestemming = localStorage.getItem("aanbouw-cookies"); } catch (e) {}
let geladen = false;
const laadExtra = () => { if (geladen) return; geladen = true; C.extraScripts.forEach(x => { if (x.vooraf) Object.assign(window, x.vooraf); script(x.src || x).catch(() => {}); }); };
function kiesCookies(ja) {
  toestemming = ja ? "ja" : "nee"; try { localStorage.setItem("aanbouw-cookies", toestemming); } catch (e) {}
  $("#cookie").remove();
  if (ja) laadExtra(); else if (geladen) { history.replaceState(null, "", "#" + pak()); location.reload(); } // al geladen scripts stoppen pas na herladen
}
function cookieMelding() {
  const l = T[S.lang], d = $("#cookie") || document.body.appendChild(Object.assign(document.createElement("section"), { id: "cookie" }));
  d.setAttribute("aria-label", l.ckTitel);
  d.innerHTML = `<b>${esc(l.ckTitel)}</b><p>${esc(l.ckTekst)}${C.privacyUrl ? ` <a href="${esc(C.privacyUrl)}" target="_blank" rel="noopener">${esc(l.ckPrivacy)}</a>` : ""}</p><div><button type="button" class="btn">${esc(l.ckNee)}</button><button type="button" class="btn">${esc(l.ckJa)}</button></div>`;
  const [nee, ja] = d.querySelectorAll("button"); nee.onclick = () => kiesCookies(false); ja.onclick = () => kiesCookies(true);
}
if (extraAan) { if (toestemming === "ja") laadExtra(); else if (toestemming !== "nee") cookieMelding(); }
setTimeout(() => ["dag", "gevel-ceder-avond-lamp", "gevel-donker-avond-lamp", "gevel-stuc-avond-lamp", "kozijn-zwart-avond", "kozijn-wit-avond"].forEach(n => laad(n).catch(() => {})), 1200);
})();
