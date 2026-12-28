/* 360°-weergave (three.js r147). Wordt pas geladen als iemand op 360° klikt.
   Alle texturen worden hier getekend, zodat dit ook werkt als je index.html met een dubbelklik opent.
   Maten in meters: de achtergevel van het huis staat op z = 0, de aanbouw groeit richting de tuin (+z). */
(() => {
"use strict";
THREE.ColorManagement.legacyMode = false; // kleurcodes kloppen dan met het scherm
const T = THREE, PI = Math.PI, DIK = .3, RAND = .17, GOOT = 3.7;
let el, svg, renderer, scene, cam, ctl, zon, hemel, binnen, lucht, huis, bouwsel = null;
let S = null, labels = null, actief = false, vuil = true, nieuw = false, reis = null, draaiTot = 0, vorigeMaat = "", raf = 0, binnenStand = null, zoomDoel = null, zoomTijd = 90, vorigNu = 0;
const spook = { huis: { m: [], o: 1 } };

/* ---------- texturen ---------- */
let zaad = 7; const rnd = (a = 1, b) => { zaad = (zaad * 16807) % 2147483647; const r = zaad / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const rgb = (c, f = 1) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * f)))).join()})`;
function doek(w, h, mx, my, teken) { // mx, my = aantal meters dat de textuur beslaat
  const c = document.createElement("canvas"); c.width = w; c.height = h; teken(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / mx, 1 / my); t.anisotropy = 8; return t;
}
const korrel = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${rnd(a)})` : `rgba(255,255,255,${rnd(a)})`; g.fillRect(rnd(w), rnd(h), rnd(1, 3), rnd(1, 2)); } };
const steen = (kleuren, voeg) => doek(1024, 1024, 1.76, 1.0, (g, w, h) => {
  g.fillStyle = voeg; g.fillRect(0, 0, w, h); korrel(g, w, h, 5000, .06);
  const rij = 16, bh = h / rij, bw = w / 8;
  for (let r = 0; r < rij; r++) for (let i = 0; i < 8; i++) {
    const c = kleuren[Math.floor(rnd(kleuren.length))], f = rnd(.93, 1.05), x = i * bw + (r % 2) * bw / 2;
    for (const dx of [0, -w]) { g.fillStyle = rgb(c, f); g.fillRect(x + dx + 3, r * bh + 4, bw - 7, bh - 9); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + dx + 3, r * bh + 4, bw - 7, 3); g.fillStyle = "rgba(0,0,0,.17)"; g.fillRect(x + dx + 3, r * bh + bh - 8, bw - 7, 3); }
  }
  korrel(g, w, h, 16000, .07);
});
const planken = (c, n, staand, spreiding, naad = .78) => doek(1024, 1024, staand ? 1.2 : 2.6, staand ? 2.6 : n * .14, (g, w, h) => {
  if (staand) { g.translate(w, 0); g.rotate(PI / 2); }
  const p = h / n;
  for (let i = 0; i < n; i++) {
    const f = rnd(1 - spreiding, 1 + spreiding); g.fillStyle = rgb(c, f); g.fillRect(0, i * p, w, p);
    for (let k = 0; k < 46; k++) { g.fillStyle = rnd() < .6 ? `rgba(40,20,5,${rnd(.1)})` : `rgba(255,235,205,${rnd(.1)})`; g.fillRect(0, i * p + rnd(p), w, rnd(1, 2.5)); }
    g.fillStyle = "rgba(255,255,255,.13)"; g.fillRect(0, i * p + p * .07, w, 2.5);
    g.fillStyle = `rgba(12,7,4,${naad})`; g.fillRect(0, (i + 1) * p - p * .075, w, p * .075);
  }
});
const cirkelGloed = (k, r) => doek(128, 256, 1, 1, (g, w, h) => { const q = g.createRadialGradient(w / 2, h * r, 2, w / 2, h * r, w / 2); q.addColorStop(0, `rgba(${k},.95)`); q.addColorStop(.35, `rgba(${k},.42)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); });

/* ---------- materialen: eenmalig gemaakt, daarna hergebruikt ---------- */
const M = {};
const mat = (naam, f) => M[naam] ||= f();
const std = o => new T.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o });
const effen = (hex, r = .8, me = 0) => mat("k" + hex + r + me, () => std({ color: hex, roughness: r, metalness: me }));
const keralit = c => std({ roughness: .5, map: doek(512, 1024, 2, 1.12, (g, w, h) => { // gladde kunststof delen met een dubbele groef
  g.fillStyle = rgb(c); g.fillRect(0, 0, w, h); const n = 8, p = h / n;
  for (let i = 0; i < n; i++) { g.fillStyle = rgb(c, .42); g.fillRect(0, i * p, w, 7); g.fillStyle = rgb(c, 1.18); g.fillRect(0, i * p + 7, w, 5); g.fillStyle = rgb(c, .74); g.fillRect(0, i * p + p / 2, w, 4); }
  korrel(g, w, h, 3000, .02);
}) });
const latten = staand => std({ roughness: .75, map: doek(1024, 1024, staand ? 1 : 2.4, staand ? 2.4 : 1, (g, w, h) => { // open latten met donkere tussenruimte
  if (staand) { g.translate(w, 0); g.rotate(PI / 2); }
  const n = 11, p = h / n; g.fillStyle = "#1d1916"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const b = p * .78; g.fillStyle = rgb([190, 146, 98], rnd(.9, 1.08)); g.fillRect(0, i * p, w, b);
    for (let k = 0; k < 26; k++) { g.fillStyle = rnd() < .6 ? `rgba(50,28,8,${rnd(.12)})` : `rgba(255,235,205,${rnd(.12)})`; g.fillRect(0, i * p + rnd(b - 2), w, rnd(1, 2.5)); }
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, i * p, w, 3); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, i * p + b - 4, w, 4);
  }
}) });
const GEVEL = {
  steen: () => std({ map: steen([[222, 194, 150], [230, 205, 164], [212, 184, 140], [205, 180, 142], [236, 214, 176]], "#d3c8b6") }),
  "steen-rood": () => std({ map: steen([[150, 78, 58], [163, 88, 66], [136, 68, 52], [156, 92, 72]], "#b3a79b") }),
  "steen-zwart": () => std({ map: steen([[60, 58, 58], [72, 69, 68], [50, 49, 50], [66, 62, 60]], "#4c4a49") }),
  "steen-wit": () => std({ map: steen([[232, 228, 219], [224, 219, 209], [238, 235, 228], [217, 211, 200]], "#d8d3c8") }),
  "keralit-antraciet": () => keralit([72, 79, 86]), "keralit-zwart": () => keralit([42, 43, 46]), "keralit-creme": () => keralit([229, 219, 192]), "keralit-groen": () => keralit([66, 95, 76]),
  ceder: () => std({ map: planken([203, 142, 93], 8, false, .06), roughness: .7 }),
  "frake-h": () => latten(false), "frake-v": () => latten(true),
  donker: () => std({ map: planken([82, 71, 62], 8, false, .09), roughness: .75 }),
  stuc: () => std({ map: doek(512, 512, 2, 2, (g, w, h) => { g.fillStyle = "#efeeea"; g.fillRect(0, 0, w, h); korrel(g, w, h, 9000, .035); }), roughness: .95 }),
};
const gevelMat = id => mat("gevel-" + id, GEVEL[id] || GEVEL.steen);
const profiel = () => { const h = { antraciet: 0x3f474f, zwart: 0x1b1d1e, wit: 0xf2f3f3 }[S.kleur] ?? new T.Color(window.CONFIG.kleur.find(k => k.id === S.kleur).hex).getHex(); return mat("prof" + h, () => std({ color: h, roughness: .42, metalness: .1, envMap: lucht.env, envMapIntensity: .5 })); };
const glas = (soort = "raam") => mat("glas-" + soort, () => std({ color: 0xe6eff4, roughness: .04, metalness: .92, transparent: true, opacity: soort === "dak" ? .4 : .24, depthWrite: false, side: T.DoubleSide, envMap: lucht.env, envMapIntensity: 1 }));

const METAAL = { aluminium: [0xc3c9ce, .35, .55], "aluminium-zwart": [0x1c1e20, .45, .3], zink: [0x7d8a93, .5, .45], pvc: [0xf0f1f0, .5, 0], zwart: [0x1f2123, .5, 0] };
const metaal = id => mat("metaal-" + id, () => { const [color, roughness, metalness] = METAAL[id]; return std({ color, roughness, metalness, envMap: lucht.env, envMapIntensity: .7 }); });
const OVERHANG = { "kunst-wit": () => effen(0xf1f2f1, .5), "kunst-zwart": () => effen(0x26282a, .5), hout: () => mat("ovhout", () => std({ map: planken([226, 219, 205], 8, true, .03, .35), roughness: .75 })) };
const kanten = g => S.nvt[g] ? [] : S[g] === "beide" ? [-1, 1] : S[g] === "links" ? [-1] : S[g] === "rechts" ? [1] : []; // links = vanuit de tuin gezien

/* ---------- bouwstenen ---------- */
function meterUV(geo, w, h, d, x, y, z) { // textuur loopt in meters door over losse vlakken
  const uv = geo.attributes.uv, a = [[d, h, -z, y], [d, h, z, y], [w, d, x, -z], [w, d, x, z], [w, h, x, y], [w, h, -x, y]];
  for (let i = 0; i < uv.count; i++) { const [b, hh, u0, v0] = a[i >> 2]; uv.setXY(i, u0 + (uv.getX(i) - .5) * b, v0 + (uv.getY(i) - .5) * hh); }
}
function doos(g, m, w, h, d, x, y, z, schaduw = true) {
  const geo = new T.BoxGeometry(w, h, d); meterUV(geo, w, h, d, x, y, z);
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = schaduw; g.add(o); return o;
}
function vlak(g, m, w, h, x, y, z, rx = 0, ry = 0) {
  const geo = new T.PlaneGeometry(w, h), uv = geo.attributes.uv; if (m.map && !m.userData.heel) for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; g.add(o); return o;
}
function buis(g, m, r, h, x, y, z, r2 = r, n = 18) { const o = new T.Mesh(new T.CylinderGeometry(r2, r, h, n), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
function staaf(g, m, a, b, d = .05) { // balk tussen twee punten
  const p = new T.Vector3(...a), q = new T.Vector3(...b), l = p.distanceTo(q), o = new T.Mesh(new T.BoxGeometry(d, d, l), m);
  o.position.copy(p).add(q).multiplyScalar(.5); o.lookAt(q); o.castShadow = true; g.add(o); return o;
}
function veelhoek(g, m, punten) { // vlak door 3 of 4 punten
  const geo = new T.BufferGeometry(), i = punten.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
  geo.setAttribute("position", new T.Float32BufferAttribute(i.flatMap(k => punten[k]), 3)); geo.computeVertexNormals();
  const o = new T.Mesh(geo, m); g.add(o); return o;
}
const p2 = m => mat("dubbel" + m.uuid, () => { const q = m.clone(); q.side = T.DoubleSide; return q; }); // zelfde materiaal, aan twee kanten zichtbaar
const hulp = new T.Object3D();
function blaadjes(g, plekken, kleur, maat) { // struiken: losse blaadjes op een bol
  const n = plekken.reduce((a, p) => a + p[4], 0), geo = new T.PlaneGeometry(maat, maat * 1.5), o = new T.InstancedMesh(geo, mat("blad" + kleur, () => std({ color: 0xffffff, side: T.DoubleSide, roughness: .9 })), n), c = new T.Color();
  let i = 0; for (const [x, y, z, r, k] of plekken) for (let j = 0; j < k; j++) {
    const a = rnd(2 * PI), v = Math.acos(rnd(-.35, 1)), s = r * rnd(.72, 1.05), dx = Math.sin(v) * Math.cos(a), dy = Math.cos(v), dz = Math.sin(v) * Math.sin(a);
    hulp.position.set(x + dx * s, Math.max(.03, y + dy * s * .85), z + dz * s); hulp.rotation.set(rnd(-1, 1), rnd(6.3), rnd(-1, 1)); hulp.scale.setScalar(rnd(.7, 1.3)); hulp.updateMatrix(); o.setMatrixAt(i, hulp.matrix);
    o.setColorAt(i++, c.set(kleur).multiplyScalar(rnd(.65, 1.2) * (.72 + .28 * dy)));
  }
  o.castShadow = o.receiveShadow = maat < .3; g.add(o);
}
function siergras(g, plekken) {
  const o = new T.InstancedMesh(new T.ConeGeometry(.007, 1, 3).translate(0, .5, 0), mat("gras", () => std({ color: 0xffffff })), plekken.length * 150), c = new T.Color(); let i = 0;
  for (const [x, z] of plekken) for (let j = 0; j < 150; j++) { const a = rnd(6.3), t = rnd(.5), r = rnd(.1); hulp.position.set(x + Math.cos(a) * r, .04, z + Math.sin(a) * r); hulp.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); const h = rnd(.6, 1.3); hulp.scale.set(j % 5 ? 1 : 2.6, h, j % 5 ? 1 : 2.6); hulp.updateMatrix(); o.setMatrixAt(i, hulp.matrix); o.setColorAt(i++, c.set(j % 5 ? (j % 2 ? 0x8b9a55 : 0xb9ab72) : 0xd9c39c)); }
  o.castShadow = true; g.add(o);
}

/* ---------- omgeving: lucht, tuin, huis ---------- */
function maakLucht() {
  const paneel = (boven, midden, onder) => doek(1024, 512, 1, 1, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h * .53); q.addColorStop(0, boven); q.addColorStop(.6, midden); q.addColorStop(1, onder); g.fillStyle = q; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = rnd(w), y = rnd(h * .16, h * .42), b = rnd(60, 190), d = rnd(3, 11); for (const dx of [-w, 0, w]) { g.save(); g.translate(x + dx, y); g.scale(b, d); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, "rgba(255,255,255,.3)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); } }
    g.fillStyle = "#7f8a70"; g.fillRect(0, h * .53, w, h);
  });
  lucht = { dag: paneel("#7ea9df", "#b9d2ee", "#e9f0f5"), avond: paneel("#4f76b8", "#86a5da", "#c9cfe2") };
  lucht.bol = new T.Mesh(new T.SphereGeometry(90, 32, 20), new T.MeshBasicMaterial({ map: lucht.dag, side: T.BackSide, fog: false, depthWrite: false })); scene.add(lucht.bol);
  const pm = new T.PMREMGenerator(renderer), tijdelijk = new T.Scene(), b = lucht.bol.clone(); tijdelijk.add(b); lucht.env = pm.fromScene(tijdelijk, 0, .1, 200).texture; pm.dispose();
}
function maakTuin() {
  const gazon = std({ roughness: 1, map: doek(512, 512, 2.2, 2.2, (g, w, h) => { g.fillStyle = "#5c7f35"; g.fillRect(0, 0, w, h); for (let i = 0; i < 24000; i++) { g.fillStyle = `hsla(${rnd(78, 102)},${rnd(34, 55)}%,${rnd(22, 42)}%,.75)`; g.fillRect(rnd(w), rnd(h), 1.3, rnd(2, 6)); } }) });
  const o = vlak(scene, gazon, 180, 180, 0, -.02, 0, -PI / 2); o.geometry.attributes.uv.needsUpdate = true;
  const ver = [], ver2 = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI + rnd(.1), r = rnd(27, 38); (i % 2 ? ver : ver2).push([Math.sin(a) * r, rnd(1, 2.2), Math.cos(a) * r, rnd(1.8, 3.4), 520]); }
  blaadjes(scene, ver, 0x54733a, .4); blaadjes(scene, ver2, 0x3f6033, .4);
}
function maakHuis() {
  huis = new T.Group();
  const L = -9.5, R = 4.7, B = R - L, mx = (L + R) / 2, D = 8, muur = std({ map: gevelMat("steen").map, color: 0xf0e6da });
  const pan = std({ roughness: .75, map: doek(512, 512, 1.2, 1.4, (g, w, h) => {
    const n = 4, b = w / n, r = h / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = rnd(.86, 1.12), q = g.createLinearGradient(x * b, 0, (x + 1) * b, 0); [[0, .55], [.18, 1.15], [.45, 1], [.8, .8], [1, .5]].forEach(([s, k]) => q.addColorStop(s, rgb([98, 82, 74], f * k))); g.fillStyle = q; g.fillRect(x * b, y * r, b, r); g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(x * b, (y + 1) * r - 11, b, 11); g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x * b, (y + 1) * r - 17, b, 5); } korrel(g, w, h, 5000, .08); }) });
  const wit = std({ color: 0xf1f0ec, roughness: .6 }), donker = std({ color: 0x3a4149, roughness: .6 }), ruit = std({ color: 0xb9cfe2, roughness: .06, metalness: .85, envMap: lucht.env }), zonp = std({ color: 0x27364d, roughness: .15, metalness: .7, envMap: lucht.env });
  // gevels; de opening naar de aanbouw maakt de aanbouw zelf
  for (const x of [L + .15, R - .15]) { doos(huis, muur, .3, GOOT, D, x, GOOT / 2, -D / 2); const s = new T.Shape([new T.Vector2(-D, GOOT), new T.Vector2(0, GOOT), new T.Vector2(-D / 2, GOOT + D / 2)]), m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), muur); m.rotation.y = -PI / 2; m.position.x = x + .15; m.castShadow = true; huis.add(m); }
  doos(huis, muur, B, GOOT, .3, mx, GOOT / 2, -D + .15);
  const sch = (D / 2 + .3) * Math.SQRT2;
  for (const k of [1, -1]) { const p = new T.Group(); p.position.set(mx, GOOT + D / 4 + .02, -D / 2 + k * (D / 4 + .15)); p.position.y -= .15; p.rotation.x = k * PI / 4; doos(p, pan, B + .24, .12, sch, 0, .06, 0); huis.add(p);
    if (k > 0) { // dakramen en zonnepanelen op de tuinkant
      for (const [x, z] of [[-3.1, 1.2], [-4.6, 1.2], [-2.9, -1.3]]) { doos(p, donker, .86, .1, 1.1, x - mx, .16, z); doos(p, ruit, .7, .03, .94, x - mx, .22, z); }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) doos(p, zonp, 1, .05, 1.5, -8.2 + i * 1.04 - mx, .2, -1.2 + j * 1.54);
    } }
  doos(huis, donker, B + .24, .14, .16, mx, GOOT - .28, .36);
  doos(huis, donker, B + .24, .1, .22, mx, GOOT + D / 2 + .12, -D / 2);
  for (const x of [-6.6, -1.9, 3.3]) { doos(huis, muur, .8, 1.1, .6, x, GOOT + D / 2 + .3, -D / 2); doos(huis, donker, .9, .08, .7, x, GOOT + D / 2 + .88, -D / 2); }
  // dakkapel
  const kb = 3.7, y0 = GOOT + .85, kh = 1.75, zf = -.75, kd = 2.7;
  doos(huis, donker, kb, kh, kd, .2, y0 + kh / 2, zf - kd / 2); doos(huis, wit, kb + .3, .24, kd + .3, .2, y0 + kh + .12, zf - kd / 2 + .12);
  doos(huis, wit, kb - .2, kh - .25, .06, .2, y0 + kh / 2 + .03, zf + .02);
  [[-1.05, .62], [-.3, .62], [.62, .7], [1.4, .62]].forEach(([x, b], i) => { if (i % 2) doos(huis, donker, b + .08, kh - .4, .05, .2 + x, y0 + kh / 2 + .03, zf + .045); doos(huis, ruit, b - .06, kh - .52, .04, .2 + x, y0 + kh / 2 + .03, zf + .06); });
  huis.traverse(o => { if (o.isMesh && !spook.huis.m.includes(o.material)) { o.material.transparent = true; spook.huis.m.push(o.material); } });
  M.huismuur = muur; scene.add(huis);
}

/* ---------- de aanbouw ---------- */
function raamwerk(g, p, x, w, y0, h, z, as = "z", d = .075) { // vast glas met kozijn, langs x (as z) of langs z (as x)
  const D = .09, zet = (b, hh, u, y) => as === "z" ? doos(g, p, b, hh, D, x + u, y, z) : doos(g, p, D, hh, b, z, y, x + u);
  zet(w, d, w / 2, y0 + d / 2); zet(w, d, w / 2, y0 + h - d / 2); zet(d, h, d / 2, y0 + h / 2); zet(d, h, w - d / 2, y0 + h / 2);
  as === "z" ? vlak(g, glas(), w - 2 * d, h - 2 * d, x + w / 2, y0 + h / 2, z) : vlak(g, glas(), w - 2 * d, h - 2 * d, z, y0 + h / 2, x + w / 2, 0, PI / 2);
}
function pui(g, p, ow, oh, z) {
  const schuif = S.deur === "schuif" || S.deur === "4-deel", n = S.deur === "schuif" ? 2 : 4, dik = { kunststof: .035, hout: .02 }[S.materiaal] || 0, roeden = !S.nvt.roeden && S.roeden === "met", x0 = -ow / 2, greep = effen(0xc9cdd0, .3, .7);
  doos(g, p, ow, .05, .2, 0, oh - .025, z); doos(g, p, ow, .04, .2, 0, .02, z); for (const k of [-1, 1]) doos(g, p, .05, oh, .2, k * (ow / 2 - .025), oh / 2, z);
  const b = (ow - .1) / n, h = oh - .09;
  for (let i = 0; i < n; i++) {
    const x = x0 + .05 + i * b, zz = z + (schuif ? ((n === 2 ? i : i === 1 || i === 2) ? -.05 : .05) : 0), tuin = S.deur === "tuin", deur = tuin && (i === 1 || i === 2);
    raamwerk(g, p, x, b, .04, h, zz, "z", (schuif ? .075 : S.deur === "frans" && (i === 1 || i === 2) ? .11 : .085) + dik);
    if (tuin || roeden) { const o = deur ? .42 : .1, hh = h - o - .09; if (deur) doos(g, p, b - .1, .34, .05, x + b / 2, .27, zz); if (roeden) { doos(g, p, .028, hh, .05, x + b / 2, .04 + o + hh / 2, zz); for (const k of [1, 2, 3]) doos(g, p, b - .12, .028, .05, x + b / 2, .04 + o + hh * k / 4, zz); } }
    if (S.deur === "vouw" && i % 2) for (const y of [.35, oh / 2, oh - .35]) buis(g, p, .018, .12, x, y, zz + .06);
  }
  const gr = (x, zz) => { doos(g, greep, .022, .24, .03, x, 1.05, zz + .075); };
  if (S.deur === "schuif") gr(x0 + .05 + b - .04, z + .05); else { const q = schuif ? z - .05 : z; gr(-.045, q); gr(.045, q); }
}
// maat van de opening voor de lichtstraat
function gatMaat(w, d) {
  if (S.dak === "licht") return { b: Math.min(w * .5, 3.4), d: Math.min(d * .42, 1.5) };
  if (S.dak === "rooflight-mono1-4") return { b: Math.min(w - 1, +S.monoDelen * .8), d: Math.min(d - 1, d * .5, 1.5), n: +S.monoDelen };
  if (S.dak === "rooflight-gable4-8") return { b: Math.min(w - 1, S.gableDelen / 2 * .8), d: Math.min(d - 1, d * .55, 1.9), n: S.gableDelen / 2 };
  return null;
}
const sedum = () => mat("sedum", () => std({ roughness: 1, map: doek(1024, 1024, 2, 2, (c, a, b) => {
  c.fillStyle = "#6d7a3c"; c.fillRect(0, 0, a, b);
  for (let i = 0; i < 9000; i++) { const t = rnd(); c.fillStyle = t < .62 ? `hsl(${rnd(68, 98)},${rnd(28, 48)}%,${rnd(24, 46)}%)` : t < .86 ? `hsl(${rnd(4, 22)},${rnd(35, 55)}%,${rnd(28, 44)}%)` : `hsl(${rnd(46, 56)},${rnd(50, 70)}%,${rnd(48, 62)}%)`; c.beginPath(); c.arc(rnd(a), rnd(b), rnd(2, 8), 0, 7); c.fill(); }
}) }));
function overhangdeel(g, w, d, h) { // steekt 60 cm uit boven de pui
  if (S.overhang === "geen") return;
  const m = OVERHANG[S.overhang](), epdm = effen(0x4b4e52, .9), y = h - RAND / 2, u = .6, W = w + .1;
  doos(g, [m, m, epdm, m, m, m], W, RAND, u, 0, y, d + .05 + u / 2);
  if (!S.nvt.dakbekleding) { const r = metaal(S.dakbekleding), yb = h + .02; doos(g, r, W + .04, .07, .05, 0, yb, d + .05 + u); for (const k of [-1, 1]) doos(g, r, .05, .07, u, k * (W / 2), yb, d + .05 + u / 2); }
  const n = +S.overhangSpots, sm = licht("ovspot", 0xffe0ac, .8, 2.6); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; buis(g, effen(0xcfcac0, .5), .058, .01, x, h - RAND - .004, d + .37); buis(g, sm, .042, .012, x, h - RAND - .008, d + .37);
    if (!S.dag) { const gm = mat("gloedspot", () => { const q = new T.MeshBasicMaterial({ map: cirkelGloed("255,190,110", .5), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .5 }); q.map.repeat.set(1, 1); q.userData.heel = true; return q; }); vlak(g, gm, 1.1, 1.3, x, .024, d + .5, -PI / 2).renderOrder = 2; } }
}
function dakdeel(g, w, d, h) {
  overhangdeel(g, w, d, h);
  const p = profiel(), rand = S.nvt.dakbekleding ? effen(0x3d454d, .5, .1) : metaal(S.dakbekleding), epdm = S.groendak === "sedum" && !S.nvt.groendak ? sedum() : mat("epdm", () => std({ roughness: .9, map: doek(512, 512, 3, 3, (c, a, b) => { c.fillStyle = "#4b4e52"; c.fillRect(0, 0, a, b); korrel(c, a, b, 9000, .05); c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(0, 0, 3, b); }) })), plafond = gestuct() ? effen(0xf4f1ea, .95) : wandMat();
  const y = h - RAND / 2, W = w + .1;
  if (S.dak === "glas") {
    const op = .38, yv = h - .02, ya = yv + op, n = Math.max(4, Math.round(w / .85));
    doos(g, p, W, RAND, .16, 0, y, d - .03); doos(g, p, W, .12, .1, 0, ya - .02, .06);
    for (let i = 0; i <= n; i++) { const x = -w / 2 + .035 + (w - .07) * i / n; staaf(g, p, [x, yv, d - .02], [x, ya, .05], .065); }
    veelhoek(g, glas("dak"), [[-w / 2, yv + .02, d], [w / 2, yv + .02, d], [w / 2, ya + .02, .04], [-w / 2, ya + .02, .04]]);
    for (const k of [-1, 1]) { doos(g, p, .1, RAND, d, k * (w / 2 - .02), y, d / 2); veelhoek(g, glas(), [[k * w / 2, yv, d], [k * w / 2, yv, .05], [k * w / 2, ya, .05]]); }
    return;
  }
  const gat = gatMaat(w, d), boei = effen(0x3d454d, .5, .1), dek = [boei, boei, epdm, plafond, boei, boei], dl = (b, dd, x, z) => doos(g, dek, b, RAND - .03, dd, x, y - .015, z);
  if (!gat) dl(w, d, 0, d / 2);
  else {
    const zb = (w - gat.b) / 2, vb = (d - gat.d) / 2; dl(zb, d, -w / 2 + zb / 2, d / 2); dl(zb, d, w / 2 - zb / 2, d / 2); dl(gat.b, vb, 0, vb / 2); dl(gat.b, vb, 0, d - vb / 2);
    const o = .14, by = h - .03 + o / 2, x = gat.b / 2, z = gat.d / 2, m = d / 2;
    for (const k of [-1, 1]) { doos(g, p, gat.b + .16, o, .08, 0, by, m + k * (z + .04)); doos(g, p, .08, o, gat.d + .16, k * (x + .04), by, m); }
    if (S.dak === "rooflight-mono1-4") { // één schuin glasvlak, hoog aan de kant van het huis
      const yo = by + o / 2, yh = yo + gat.d * .34, gd = glas("dak"), a = m - z - .03, v = m + z + .04;
      veelhoek(g, gd, [[-x, yo + .02, v], [x, yo + .02, v], [x, yh, a], [-x, yh, a]]); doos(g, p, gat.b + .16, yh - yo, .06, 0, (yo + yh) / 2, a - .03);
      for (const k of [-1, 1]) veelhoek(g, p2(p), [[k * (x + .04), yo, v], [k * (x + .04), yo, a], [k * (x + .04), yh, a]]);
      for (let i = 0; i <= gat.n; i++) { const q = -x + gat.b * i / gat.n; staaf(g, p, [q, yo + .02, v], [q, yh, a], .055); } staaf(g, p, [-x, yh, a], [x, yh, a], .06); staaf(g, p, [-x, yo + .02, v], [x, yo + .02, v], .05);
    } else if (S.dak === "rooflight-gable4-8") { // zadeldak: twee glasvlakken met een nok over de breedte
      const yo = by + o / 2, yt = yo + z * .75, gd = glas("dak");
      for (const q of [-1, 1]) { veelhoek(g, gd, [[-x, yo, m + q * z], [x, yo, m + q * z], [x, yt, m], [-x, yt, m]]); for (let i = 0; i <= gat.n; i++) { const a = -x + gat.b * i / gat.n; staaf(g, p, [a, yo, m + q * (z + .02)], [a, yt, m], .05); } staaf(g, p, [-x, yo, m + q * (z + .02)], [x, yo, m + q * (z + .02)], .05); }
      staaf(g, p, [-x - .03, yt, m], [x + .03, yt, m], .07); for (const k of [-1, 1]) veelhoek(g, gd, [[k * x, yo, m + z], [k * x, yo, m - z], [k * x, yt, m]]);
    } else {
    const yo = by + o / 2, yt = yo + gat.d * .3, nk = Math.max(0, x - z * .8), gd = glas("dak"); // schilddakje van glas
    veelhoek(g, gd, [[-x, yo, m + z], [x, yo, m + z], [nk, yt, m], [-nk, yt, m]]); veelhoek(g, gd, [[x, yo, m - z], [-x, yo, m - z], [-nk, yt, m], [nk, yt, m]]);
    for (const k of [-1, 1]) { veelhoek(g, gd, [[k * x, yo, m + z], [k * x, yo, m - z], [k * nk, yt, m]]); for (const q of [-1, 1]) staaf(g, p, [k * x, yo, m + q * z], [k * nk, yt, m], .045); }
    staaf(g, p, [-nk, yt, m], [nk, yt, m], .055); const n = Math.max(2, Math.round(nk * 2 / .75)); for (let i = 0; i <= n; i++) { const a = -nk + 2 * nk * i / n; for (const q of [-1, 1]) staaf(g, p, [a, yt, m], [a, yo, m + q * z], .035); } }
  }
  if (S.overhang === "geen") doos(g, rand, W, RAND + .05, .07, 0, y + .025, d + .015); for (const k of [-1, 1]) doos(g, rand, .07, RAND + .05, d, k * (w / 2 + .015), y + .025, d / 2);
}
// gipsplaten zolang er geen stucwerk is gekozen: naden om de 1,20 m, verspringende dwarsnaden en schroeven
const gestuct = () => S.opties.includes("stuc");
const gips = () => doek(1024, 1024, 2.4, 2.6, (c, a, b) => {
  c.fillStyle = "#cbc9c5"; c.fillRect(0, 0, a, b); korrel(c, a, b, 7000, .03);
  for (const [x, y] of [[0, b * .36], [a / 2, b * .7]]) {
    c.fillStyle = "rgba(70,68,64,.7)"; c.fillRect(x, 0, 5, b); c.fillRect(x, y, a / 2, 5);
    c.fillStyle = "rgba(90,88,84,.75)"; for (let i = 0; i < 9; i++) for (const s of [-16, 18]) c.fillRect((x + s + a) % a, b * (i + .5) / 9, 6, 6);
  }
});
const wandMat = () => gestuct() ? mat("wand", () => std({ color: 0xe9e2d6, roughness: .95 })) : mat("wandgips", () => std({ roughness: .95, map: gips() }));
function interieur(g, w, d, hw, open) {
  const vloerMat = {
    hout: () => mat("vloer-hout", () => std({ map: planken([178, 154, 128], 6, false, .05, .22), roughness: .55 })),
    tegels: () => mat("vloer-tegels", () => std({ roughness: .42, map: doek(1024, 1024, 2.4, 2.4, (c, a, b) => { c.fillStyle = "#cbc6be"; c.fillRect(0, 0, a, b); const n = 4, tw = a / n, th = b / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = rgb([219, 214, 205], rnd(.94, 1.05)); c.fillRect(x * tw + 3, y * th + 3, tw - 6, th - 6); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(x * tw + 3, y * th + 3, tw - 6, 2); } c.strokeStyle = "rgba(104,100,94,.8)"; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * tw, 0); c.lineTo(i * tw, b); c.moveTo(0, i * th); c.lineTo(a, i * th); c.stroke(); } korrel(c, a, b, 5000, .03); }) })),
    beton: () => mat("vloer-beton", () => std({ roughness: .82, map: doek(512, 512, 2.4, 2.4, (c, a, b) => { c.fillStyle = "#b3b0aa"; c.fillRect(0, 0, a, b); for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(${rnd() < .5 ? "255,255,255" : "62,60,56"},${rnd(.03, .09)})`; c.beginPath(); c.ellipse(rnd(a), rnd(b), rnd(10, 80), rnd(6, 40), rnd(3), 0, 7); c.fill(); } korrel(c, a, b, 9000, .05); }) })),
  };
  const vloer = (vloerMat[S.insideVloer === "geen" ? "beton" : S.insideVloer] || vloerMat.tegels)();
  const stof = effen(0xcfc8bc, .95), stof2 = effen(0xe2dcd1, .95), hout = effen(0x8a6a4c, .6), zwart = effen(0x25272a, .5), F = .02;
  const wb = open + 1.6, zk = -4; // doorkijk naar de woonkamer
  vlak(g, vloer, w - 2 * .1, d - .1, 0, F, (d - .1) / 2, -PI / 2); vlak(g, vloer, wb, -zk, 0, F - .005, zk / 2, -PI / 2);
  const m = mat("kamer", () => { const x = std({ color: 0xcfc6b8, roughness: .95, transparent: true }); spook.huis.m.push(x); return x; });
  vlak(g, m, wb, 2.7, 0, 1.35, zk); vlak(g, m, -zk, 2.7, -wb / 2, 1.35, zk / 2, 0, PI / 2); vlak(g, m, -zk, 2.7, wb / 2, 1.35, zk / 2, 0, -PI / 2); vlak(g, m, wb, -zk, 0, 2.7, zk / 2, PI / 2);
  // achterwand van de aanbouw = gevel van het huis met een brede doorgang
  const hm = [M.huismuur, M.huismuur, M.huismuur, M.huismuur, M.huismuur, M.huismuur], bi = mat("wandhuis" + gestuct(), () => { const x = std(gestuct() ? { color: 0xe9e2d6, roughness: .95, transparent: true } : { map: gips(), roughness: .95, transparent: true }); spook.huis.m.push(x); return x; });
  const L = -9.5, R = 4.7, od = Math.min(2.35, hw - .1);
  doos(g, hm, -open / 2 - L, GOOT, .3, (L - open / 2) / 2, GOOT / 2, -.15); doos(g, hm, R - open / 2, GOOT, .3, (R + open / 2) / 2, GOOT / 2, -.15); doos(g, hm, open, GOOT - od, .3, 0, (GOOT + od) / 2, -.15);
  const zb = (w - .2 - open) / 2; for (const k of [-1, 1]) vlak(g, bi, zb, hw, k * (open / 2 + zb / 2), hw / 2, .01); vlak(g, bi, open, hw - od, 0, (hw + od) / 2, .01);
  // bank, kleed en salontafel links
  const s = Math.min(1, d / 3.2), lx = -w / 2 + .55, zc = d * .46, bl = Math.min(2.3, w * .36);
  if (d >= 1.6) {
  vlak(g, effen(0xd8d1c5, 1), bl + .5, Math.min(2, d * .6), lx + bl / 2 + .3, F + .012, zc + .15, -PI / 2);
  doos(g, stof, bl, .3, .85 * s, lx + bl / 2, .27, zc - .62 * s); doos(g, stof, bl, .42, .2, lx + bl / 2, .6, zc - 1.0 * s); doos(g, stof, .8 * s, .3, 1.35 * s, lx + .4 * s, .27, zc + .1); doos(g, stof, .18, .5, 1.9 * s, lx, .5, zc - .15);
  for (let i = 0; i < 3; i++) { const k = doos(g, i === 1 ? effen(0x9a6238, .95) : stof2, .42, .36, .13, lx + .5 + i * (bl - .8) / 2, .63, zc - .82 * s); k.rotation.x = -.25; }
  const tx = lx + bl * .72, tz = zc + .35 * s; buis(g, effen(0xcdb99f, .6), .34, .05, tx, .4, tz); buis(g, effen(0xbda88c, .7), .2, .37, tx, .2, tz); buis(g, stof2, .05, .16, tx, .5, tz, .07); blaadjes(g, [[tx, .66, tz, .12, 60]], 0xf3efe4, .05);
  }
  // booglamp
  if (d > 1.9) { const x = lx + .1, z = .3; buis(g, zwart, .13, .03, x, .04, z); staaf(g, zwart, [x, .04, z], [x, 1.7, z], .02); staaf(g, zwart, [x, 1.7, z], [x + .5, 1.95, z + .15], .02); buis(g, licht("kap", 0xffe2b0, .35, .95), .2, .22, x + .5, 1.8, z + .15, .17); }
  if (w >= 3.6 && d >= 1.8) { // eettafel en plant alleen als er ruimte voor is
  // eethoek rechts
  const ex = w * .24, ez = d * .42, er = Math.min(.55, d * .2); buis(g, hout, er, .04, ex, .75, ez, er, 28); buis(g, zwart, .06, .72, ex, .37, ez); buis(g, zwart, .26, .02, ex, .03, ez);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = ex + Math.cos(a) * (er + .22), z = ez + Math.sin(a) * (er + .22); if (z > d - .55 || z < .3) continue; const st = new T.Group(); st.position.set(x, 0, z); st.rotation.y = -a + PI / 2; doos(st, stof, .44, .06, .42, 0, .46, 0); doos(st, stof, .44, .38, .05, 0, .68, .2); for (const u of [-.18, .18]) for (const v of [-.17, .17]) buis(st, zwart, .012, .44, u, .22, v, .012, 6); g.add(st); }
  const plaf = S.dak === "glas" ? h_() + .1 : hw; staaf(g, zwart, [ex, plaf, ez], [ex, 1.75, ez], .012); buis(g, zwart, .2, .15, ex, 1.68, ez, .05); buis(g, licht("peer", 0xffe0a8, .7, 1.6), .15, .01, ex, 1.6, ez);
  // plant
  const px = w / 2 - .6, pz = .45; if (d > 1.9) { buis(g, effen(0x3a3d40, .7), .15, .36, px, .19, pz, .19); blaadjes(g, [[px, .95, pz, .42, 150]], 0x4d7040, .13); }
  }
  // verwarming: radiator(en), warmtepomp of vloerverwarmingsverdeler
  const verw = S.insideVerwarming, wit = effen(0xf3f2ef, .55), grijs = effen(0x8a8d8f, .5), koper = effen(0xb8734f, .4, .5), blauw = effen(0x4e7794, .5);
  if (verw === "radiatoren") for (const k of kanten("radiatorPlek").map(k => -k)) { // links en rechts van binnenuit gezien
    const x = k * (w / 2 - DIK - .045), z = d - .62, rw = Math.min(.95, d * .34), rh = .58, y0 = .16;
    doos(g, wit, .075, rh, rw, x, y0 + rh / 2, z);
    for (let i = 0; i < 14; i++) doos(g, grijs, .012, rh - .1, .022, x - k * .042, y0 + rh / 2, z - rw / 2 + .08 + i * (rw - .16) / 13);
    for (const q of [-1, 1]) buis(g, grijs, .015, y0, x - k * .015, y0 / 2, z + q * (rw / 2 - .1));
  } else if (verw === "warmtepomp") {
    const x = w / 2 - DIK - .11, z = d * .62, lw = Math.min(1, d * .38), y = Math.min(hw - .42, 2.15);
    doos(g, wit, .2, .32, lw, x, y, z);
    doos(g, grijs, .02, .05, lw - .12, x - .105, y - .085, z);
    doos(g, effen(0x6fb6d8, .3, .4), .014, .055, .12, x - .106, y + .07, z - lw * .22);
    doos(g, wit, .04, .11, .14, w / 2 - DIK - .02, 1.3, d * .25); doos(g, effen(0x7fb6c4, .3, .3), .014, .05, .07, w / 2 - DIK - .046, 1.31, d * .25);
  } else if (verw === "vloerverwarming") {
    const x = -w / 2 + DIK + .06, z = d - .52, y = .43, mw = .46, mh = .52;
    doos(g, wit, .09, mh, mw, x, y, z);
    for (let i = 0; i < 6; i++) doos(g, i % 2 ? koper : blauw, .012, mh - .12, .024, x + .052, y, z - mw / 2 + .08 + i * (mw - .16) / 5);
    doos(g, wit, .04, .11, .14, w / 2 - DIK - .02, 1.35, d * .3); doos(g, effen(0x7fb6c4, .3, .3), .014, .05, .07, w / 2 - DIK - .046, 1.36, d * .3);
  }
  // plafondverlichting
  const verlicht = S.insideVerlichting, spil = verlicht === "dimbaar" ? 0xffc27a : verlicht === "bright-spot" ? 0xfff4e2 : 0xffe0b0;
  const spMat = licht("binnen-" + verlicht, spil, verlicht === "bright-spot" ? .35 : .25, verlicht === "dimbaar" ? 1.05 : verlicht === "bright-spot" ? 2.9 : 1.9), ring = effen(0xd9d4cb, .5);
  const gat = gatMaat(w, d), za = gat ? Math.max(.25, (d - gat.d) / 4) : d * .3, zv = gat ? d - Math.max(.45, (d - gat.d) / 4) : d * .72; // lampen blijven naast de lichtstraat
  let plekken;
  if (verlicht === "geen") plekken = [];
  else if (verlicht === "bright-spot") plekken = [[-w * .16, gat ? zv : d * .55, .078], [w * .16, gat ? zv : d * .55, .078]];
  else if (verlicht === "spots") plekken = [0, 1, 2, 3, 4, 5].map(i => [(i % 3 - 1) * w * .3, i < 3 ? za : zv, .046]);
  else plekken = [[-w * .24, za, .052], [w * .24, za, .052], [-w * .24, zv, .052], [w * .24, zv, .052]];
  for (const [x, z, r] of plekken) { buis(g, ring, r + .028, .008, x, hw - .004, z); buis(g, spMat, r, .012, x, hw - .012, z); }
  for (const k of kanten("lichtpunt").map(k => -k)) { const x = k * w * .36, z = d * .5; buis(g, zwart, .15, .07, x, hw - .035, z); buis(g, licht("lichtpunt", 0xffe2b4, .6, 2.2), .135, .012, x, hw - .074, z); }
  if (verlicht === "dimbaar") { const dx = -w / 2 + DIK + .03, dz = d * .28; doos(g, wit, .03, .16, .12, dx, 1.35, dz); buis(g, effen(0x2b2e31, .5), .04, .028, dx + .032, 1.36, dz).rotation.z = PI / 2; }
  // gordijnen
  const gm = mat("gordijn", () => std({ roughness: 1, map: doek(256, 8, .5, 1, (c, a, b) => { for (let x = 0; x < a; x++) { c.fillStyle = rgb([214, 211, 206], .84 + .16 * Math.sin(x / a * 2 * PI * 5)); c.fillRect(x, 0, 1, b); } }) }));
  if (S.type !== "serre") for (const k of [-1, 1]) doos(g, gm, .42, open_h() - .06, .09, k * (w * .3275 - .24), (open_h() - .06) / 2 + .03, d - DIK - .1);
}
const h_ = () => S.hoogte, open_h = () => S.hoogte - .36;
const licht = (naam, k, dag, avond) => { const m = mat("licht-" + naam, () => std({ color: 0xfff6e6, emissive: k })); m.emissiveIntensity = S.dag ? dag : avond; return m; };

function bouwAanbouw() {
  if (bouwsel) { scene.remove(bouwsel); bouwsel.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  zaad = 4242; const g = bouwsel = new T.Group(), w = S.breedte, d = S.diepte, h = S.hoogte, hw = h - RAND, serre = S.type === "serre", p = profiel(), wandB = wandMat();
  const ow = w * .655, oh = open_h(), pb = (w - ow) / 2;
  if (serre) {
    const n = Math.max(2, Math.round(d / 1)), b = d / n; for (const k of [-1, 1]) { for (let i = 0; i < n; i++) raamwerk(g, p, i * b, b, 0, hw, k * (w / 2 - .05), "x"); doos(g, p, .11, hw, .11, k * (w / 2 - .055), hw / 2, d - .055); }
    for (const k of [-1, 1]) for (const i of [0, 1]) raamwerk(g, p, k < 0 ? -w / 2 + i * pb / 2 : ow / 2 + i * pb / 2, pb / 2, 0, hw, d - .1);
    doos(g, p, ow, hw - oh, .11, 0, (hw + oh) / 2, d - .1); pui(g, p, ow, oh, d - .1);
  } else {
    const b = gevelMat(S.gevelId);
    doos(g, [wandB, b, b, b, b, b], DIK, hw, d, -w / 2 + DIK / 2, hw / 2, d / 2); doos(g, [b, wandB, b, b, b, b], DIK, hw, d, w / 2 - DIK / 2, hw / 2, d / 2);
    for (const k of [-1, 1]) doos(g, [b, b, b, b, b, wandB], pb - DIK, hw, DIK, k * (ow / 2 + (pb - DIK) / 2), hw / 2, d - DIK / 2);
    doos(g, [b, b, b, b, b, wandB], ow, hw - oh, DIK, 0, (hw + oh) / 2, d - DIK / 2); pui(g, p, ow, oh, d - .13);
  }
  dakdeel(g, w, d, h);
  const zink = metaal(S.afvoerpijp);
  for (const k of kanten("afvoerPlek")) { const x = k * (w / 2 - Math.min(.19, pb * .25)), z = d + .08; buis(g, zink, .042, hw - .1, x, (hw - .1) / 2, z); doos(g, zink, .13, .16, .11, x, hw - .1, z); for (const y of [.5, 1.5]) buis(g, zink, .05, .04, x, y, z); }
  // wandlampen met gloed op de gevel
  for (const k of kanten("buitenlamp")) {
    const x = k * (ow / 2 + pb * .47), y = Math.min(1.85, hw - .6); doos(g, effen(0x202225, .4, .3), .09, .2, .1, x, y, d + .06);
    for (const v of [-1, 1]) { const m = licht("lamp", 0xffd08a, .3, 2.2); doos(g, m, .06, .006, .07, x, y + v * .103, d + .06, false);
      if (!S.dag) { const gm = mat("gloed", () => { const q = new T.MeshBasicMaterial({ map: cirkelGloed("255,178,92", .92), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }); q.map.repeat.set(1, 1); q.userData.heel = true; return q; }); const o = vlak(g, gm, 1, 1, x, y + v * .45, d + .012); if (v < 0) o.rotation.z = PI; o.renderOrder = 2; } }
  }
  if (S.stopcontact !== "geen") for (const q of kanten("stopcontactPlek")) { const x = q * (ow / 2 + pb * .25), dub = S.stopcontact === "dubbel"; doos(g, effen(0xe9eaea, .5), dub ? .16 : .09, .09, .05, x, .45, d + .025); for (const k of dub ? [-1, 1] : [0]) doos(g, effen(0x4a4e52, .5), .06, .06, .01, x + k * .038, .45, d + .053); }
  for (const q of kanten("kraan")) { const x = q * (ow / 2 + pb * .52), m = effen(0xc0c4c7, .25, .8); buis(g, m, .02, .12, x, .6, d + .06).rotation.x = PI / 2; buis(g, m, .016, .09, x, .56, d + .11); buis(g, effen(0x2f6fb0, .5), .04, .015, x, .64, d + .08); }
  interieur(g, w, d, hw, w * .62);
  // terras en borders
  const tegel = mat("tegel", () => std({ roughness: .8, map: doek(1024, 1024, 2, 2, (c, a, b) => { for (let i = 0; i < 4; i++) { const x = i % 2 * a / 2, y = (i >> 1) * b / 2; c.fillStyle = rgb([164, 152, 146], rnd(.95, 1.04)); c.fillRect(x, y, a / 2, b / 2); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${rnd() < .5 ? "90,80,78" : "215,205,200"},.035)`; c.beginPath(); c.ellipse(x + rnd(a / 2), y + rnd(b / 2), rnd(20, 120), rnd(10, 50), rnd(3), 0, 7); c.fill(); } } c.strokeStyle = "rgba(60,54,52,.8)"; c.lineWidth = 5; for (const v of [0, .5, 1]) { c.beginPath(); c.moveTo(v * a, 0); c.lineTo(v * a, b); c.moveTo(0, v * b); c.lineTo(a, v * b); c.stroke(); } korrel(c, a, b, 9000, .05); }) }));
  const tl = 3.2, bb = .95; vlak(g, tegel, w, tl, 0, .012, d + tl / 2, -PI / 2);
  const aarde = effen(0x43352a, 1), opsluit = effen(0x4a4d50, .7), vast = [], bloem = [], hoog = [];
  for (const k of [-1, 1]) {
    doos(g, aarde, bb - .08, .08, tl, k * (w / 2 + bb / 2), .03, d + tl / 2); doos(g, opsluit, .05, .16, tl, k * (w / 2 + .025), .07, d + tl / 2); doos(g, opsluit, bb, .16, .05, k * (w / 2 + bb / 2), .07, d + tl);
    const x = k * (w / 2 + bb * .52); vast.push([x, .3, d + .5, .4, 420], [x + k * .05, .22, d + 2.75, .3, 260]); hoog.push([x - k * .05, .2, d + 2.1, .26, 200]); bloem.push([x, .56, d + .55, .3, 60], [x - k * .1, .4, d + .75, .2, 40]);
    siergras(g, [[x + k * .1, d + 1.45]]);
    const sp = licht("tuin", 0xffc680, .2, 2.4); buis(g, sp, .04, .05, k * (w / 2 + .2), .1, d + 1.3); if (!S.dag) { const gm = mat("gloedgrond", () => { const q = new T.MeshBasicMaterial({ map: cirkelGloed("255,170,80", .5), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .55 }); q.map.repeat.set(1, 1); q.userData.heel = true; return q; }); vlak(g, gm, 1.5, 3, k * (w / 2 - .35), .02, d + 1.3, -PI / 2); }
  }
  blaadjes(g, vast, 0x6d9440, .07); blaadjes(g, hoog, 0x7f9a6d, .05); blaadjes(g, bloem, 0xf6f3e6, .06);
  scene.add(g);
}

/* ---------- licht: dag of avond ---------- */
function stemming() {
  const d = S.dag; lucht.bol.material.map = d ? lucht.dag : lucht.avond; scene.fog.color.set(d ? 0xdde8f0 : 0xb4bfda);
  hemel.color.set(d ? 0xeaf2fb : 0xcdd3ea); hemel.groundColor.set(d ? 0xb9b2a4 : 0x8d8076); hemel.intensity = d ? .72 : .5;
  zon.color.set(d ? 0xfff2de : 0xb6c4ee); zon.intensity = d ? .66 : .16;
  const v = S.insideVerlichting; binnen.position.set(0, S.hoogte - .55, S.diepte * .55); binnen.distance = 6 + S.breedte * .6;
  binnen.color.set(v === "dimbaar" ? 0xffb670 : 0xffd6a0);
  binnen.intensity = (d ? (v === "dimbaar" ? .22 : v === "spots" ? .6 : .5) : (v === "dimbaar" ? .62 : v === "spots" ? 1.55 : 1.28)) * (S.binnen ? 1.2 : 1);
}

/* ---------- camera ---------- */
const BLIK = { tuin: [-.62, 1.3, 1], voor: [0, 1.4, .95], boven: [-.5, .82, 1.02] };
const doel = () => new T.Vector3(0, S.hoogte * .47, S.diepte * .55);
const afstand = () => { const a = el.clientWidth / Math.max(1, el.clientHeight), v = Math.tan(cam.fov * PI / 360); return Math.max((S.breedte + 2.6 + S.diepte * .45) / 2 / (v * a), 3.1 / v) + S.diepte * .5; };
function plek([az, pol, k]) { const r = afstand() * k, t = doel(); return new T.Vector3(t.x + r * Math.sin(pol) * Math.sin(az), t.y + r * Math.cos(pol), t.z + r * Math.sin(pol) * Math.cos(az)); }
const binnenDoel = () => new T.Vector3(0, Math.min(1, S.hoogte * .38), S.diepte * .42);
const binnenPlek = () => new T.Vector3(S.breedte * .32, Math.min(1.72, S.hoogte - .24), Math.max(.42, S.diepte - .38));
function afstandInst() { if (!ctl) return; cam.fov = S.binnen ? 64 : 36; cam.updateProjectionMatrix(); if (S.binnen) { ctl.minDistance = .55; ctl.maxDistance = Math.max(3.6, S.diepte * 1.3); } else { ctl.minDistance = 4.5; ctl.maxDistance = 20; } }
function ga(naar, t = doel()) { draaiTot = 0; zoomDoel = null; ctl.autoRotate = false; const a = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), b = new T.Spherical().setFromVector3(naar.clone().sub(t)); let dt = b.theta - a.theta; dt -= 2 * PI * Math.round(dt / (2 * PI)); b.theta = a.theta + dt; reis = { a, b, ta: ctl.target.clone(), tb: t, t0: performance.now(), ms: matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 850 }; }
// zoomen: scrollen, knijpen en +/- zetten alleen een doelafstand; beeld() schuift er elk frame vloeiend naartoe
const straal = () => cam.position.distanceTo(ctl.target);
function zoom(factor, tijd = 90) { reis = null; ctl.autoRotate = false; zoomTijd = tijd; zoomDoel = Math.min(ctl.maxDistance, Math.max(ctl.minDistance, (zoomDoel ?? straal()) * factor)); }
function zoomInvoer(c, bijAanraken) {
  c.addEventListener("wheel", e => {
    e.preventDefault(); let d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1); if (e.ctrlKey) d *= 6; // ctrlKey = knijpen op een trackpad
    if (!d) return; zoom(Math.exp(Math.max(-120, Math.min(120, d)) * .001)); bijAanraken();
  }, { passive: false });
  const vingers = new Map(); let vorige = 0;
  const tussen = () => { const [a, b] = [...vingers.values()]; return Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  const zet = e => vingers.set(e.pointerId, [e.clientX, e.clientY]), weg = e => { if (vingers.delete(e.pointerId) && vingers.size === 2) vorige = tussen(); };
  c.addEventListener("pointerdown", e => { if (e.pointerType !== "touch") return; zet(e); if (vingers.size === 2) { vorige = tussen(); bijAanraken(); } });
  c.addEventListener("pointermove", e => { if (!vingers.has(e.pointerId)) return; zet(e); if (vingers.size !== 2) return; const nu = tussen(); zoom(vorige / nu, 45); vorige = nu; });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) c.addEventListener(n, weg);
}
function kijk(groep) { // draai alleen als de keuze nu niet goed te zien is
  if (!S) return;
  if (groep === "binnen") { afstandInst(); if (S.binnen) ga(binnenPlek(), binnenDoel()); else ga(plek(BLIK.tuin), doel()); return; }
  if (S.binnen) return;
  const v = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(v);
  if (groep === "dak") { if (s.phi > 1.02 || Math.abs(s.theta) > 1.6) ga(plek(BLIK.boven)); } else if (Math.abs(s.theta) > 1.15 || s.phi < .95) ga(plek(groep === "deur" ? BLIK.voor : BLIK.tuin));
}

/* ---------- maatlijnen ---------- */
function tekenMaten() {
  if (!labels || (S && S.binnen)) { if (svg.innerHTML) svg.innerHTML = ""; return; }
  const W = el.clientWidth, H = el.clientHeight, w = S.breedte / 2, d = S.diepte, h = S.hoogte, k = cam.position.x < 0 ? -1 : 1, px = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 12, bw = fs * 5.6, bh = fs * 2;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = [[[-w, .03, d + .35], [w, .03, d + .35], labels[0]], [[k * w, h + .12, d], [k * w, h + .12, 0], labels[1]], [[-k * (w + .14), 0, d + .1], [-k * (w + .14), h, d + .1], labels[2]]].map(([a, b, t]) => {
    const p = px(...a), q = px(...b), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / l * 6, (q[0] - p[0]) / l * 6], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, lijn = (c, e) => `<line x1="${c[0]}" y1="${c[1]}" x2="${e[0]}" y2="${e[1]}"/>`, eind = c => lijn([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]]);
    return lijn(p, q) + eind(p) + eind(q) + `<rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2}"/><text x="${x}" y="${y + fs * .38}" style="font-size:${fs * 1.08}px">${t}</text>`;
  }).join("");
}

/* ---------- tekenen: alleen als er iets verandert ---------- */
function beeld(nu) {
  if (!actief) return; raf = requestAnimationFrame(beeld);
  const dt = Math.min(50, Math.max(0, nu - vorigNu)); vorigNu = nu;
  if (nieuw) { nieuw = false; const maat = [S.breedte, S.diepte, S.hoogte].join(); bouwAanbouw(); stemming();
    if (binnenStand === null) { binnenStand = !!S.binnen; afstandInst(); }
    else if (binnenStand !== !!S.binnen) { const nuBinnen = binnenStand = !!S.binnen; afstandInst(); if (nuBinnen) ga(binnenPlek(), binnenDoel()); else ga(plek(BLIK.tuin), doel()); }
    if (vorigeMaat && maat !== vorigeMaat && !reis && !S.binnen) { const v = doel().sub(ctl.target); cam.position.add(v); ctl.target.add(v); }
    vorigeMaat = maat; renderer.shadowMap.needsUpdate = true; vuil = true; }
  if (reis) { const k = Math.min(1, Math.max(0, (nu - reis.t0) / reis.ms)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, m = (a, b) => a + (b - a) * e; ctl.target.lerpVectors(reis.ta, reis.tb, e); cam.position.setFromSpherical(new T.Spherical(m(reis.a.radius, reis.b.radius), m(reis.a.phi, reis.b.phi), m(reis.a.theta, reis.b.theta))).add(ctl.target); if (k === 1) reis = null; vuil = true; }
  if (ctl.autoRotate && nu > draaiTot) ctl.autoRotate = false;
  if (zoomDoel !== null) { // zelfde snelheid op elk scherm, ook bij 120 Hz of een gemist frame
    const v = cam.position.clone().sub(ctl.target), l = v.length(); let n = l + (zoomDoel - l) * (1 - Math.exp(-dt / zoomTijd));
    if (Math.abs(zoomDoel - n) < .002) { n = zoomDoel; zoomDoel = null; } cam.position.copy(ctl.target).add(v.setLength(n)); vuil = true;
  }
  if (ctl.update()) vuil = true;
  // wat voor de camera staat wordt doorzichtig, zodat je de aanbouw rondom ziet
  const op = { huis: cam.position.z < .4 ? .1 : 1 };
  for (const n in spook) { const s = spook[n]; if (Math.abs(op[n] - s.o) > .004) { s.o += (op[n] - s.o) * .14; vuil = true; } else s.o = op[n]; for (const m of s.m) { m.opacity = s.o; m.depthWrite = s.o > .85; } }
  if (vuil) { vuil = false; renderer.render(scene, cam); tekenMaten(); }
}
function maatVlak() { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); vuil = true; }

window.Rond = {
  start(vak, bijAanraken) {
    el = vak; renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); // lichtgewicht, geen dure antialiasing
    renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    const c = renderer.domElement; c.tabIndex = 0; c.setAttribute("role", "img"); c.setAttribute("aria-label", "3D-model van de aanbouw. Draai met de pijltjestoetsen, zoom met plus en min."); el.append(c);
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "maatlijnen"); svg.setAttribute("aria-hidden", "true"); el.append(svg);
    scene = new T.Scene(); scene.fog = new T.Fog(0xdde8f0, 26, 85); cam = new T.PerspectiveCamera(36, 1, .1, 220);
    hemel = new T.HemisphereLight(); scene.add(hemel); zon = new T.DirectionalLight(); zon.position.set(8, 13, 15); zon.castShadow = true; zon.shadow.mapSize.set(1024, 1024); Object.assign(zon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); zon.shadow.bias = -.0005; zon.shadow.normalBias = .025; scene.add(zon);
    binnen = new T.PointLight(0xffc58a, 1, 9, 1.6); binnen.castShadow = true; binnen.shadow.mapSize.set(512, 512); binnen.shadow.bias = -.004; binnen.shadow.camera.near = .2; scene.add(binnen);
    renderer.shadowMap.autoUpdate = false; // schaduwen alleen opnieuw berekenen als het ontwerp verandert
    renderer.setPixelRatio(1); // vaste, lage pixelratio voor goede prestaties op elk scherm
    maakLucht(); maakTuin(); maakHuis();
    ctl = new T.OrbitControls(cam, c); Object.assign(ctl, { enableDamping: true, dampingFactor: .16, enablePan: false, enableZoom: false, minDistance: 4.5, maxDistance: 20, minPolarAngle: .12, maxPolarAngle: 1.52, rotateSpeed: .5, autoRotateSpeed: 1.2 });
    ctl.touches.TWO = null; zoomInvoer(c, bijAanraken); // zoomen doen we zelf, OrbitControls doet alleen het draaien
    ctl.addEventListener("change", () => { vuil = true; }); // ook tekenen als OrbitControls buiten beeld() om bijwerkt
    ctl.addEventListener("start", () => { reis = null; ctl.autoRotate = false; bijAanraken(); });
    c.addEventListener("keydown", e => {
      const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), k = e.key;
      if (k === "+" || k === "=" || k === "-") { e.preventDefault(); zoom(k === "-" ? 1.08 : .92); bijAanraken(); return; }
      if (k === "ArrowLeft") s.theta -= .12; else if (k === "ArrowRight") s.theta += .12; else if (k === "ArrowUp") s.phi = Math.max(.12, s.phi - .08); else if (k === "ArrowDown") s.phi = Math.min(1.52, s.phi + .08); else return;
      e.preventDefault(); reis = null; ctl.autoRotate = false; cam.position.setFromSpherical(s).add(ctl.target); vuil = true; bijAanraken();
    });
    c.addEventListener("webglcontextrestored", () => { nieuw = true; });
    new ResizeObserver(maatVlak).observe(el);
  },
  zet(keuzes, maten) { S = { ...keuzes }; labels = maten; nieuw = true; },
  aan() {
    if (actief) return; actief = true; maatVlak();
    if (!vorigeMaat) { afstandInst(); binnenStand = !!S.binnen; if (S.binnen) { cam.position.copy(binnenPlek()); ctl.target.copy(binnenDoel()); } else { cam.position.copy(plek(BLIK.tuin)); ctl.target.copy(doel()); if (!matchMedia("(prefers-reduced-motion:reduce)").matches) { ctl.autoRotate = true; draaiTot = performance.now() + 15000; } } } // één kort rondje bij openen
    vuil = true; raf = requestAnimationFrame(beeld);
  },
  uit() { actief = false; cancelAnimationFrame(raf); },
  kijk,
  foto: () => renderer.domElement.toDataURL("image/jpeg", .92),
};
})();
