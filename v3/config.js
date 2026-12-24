/* =====================================================================
   PRODUCTEN & PRIJZEN – pas hier alles aan.
   prijs = vast bedrag in euro   perM2 = per m² vloer
   perM2Gevel = per m² gevel     perMeter = per meter breedte
   perStuk = per deel of spot    perZijde = per kant (links/rechts/beide)
   opAanvraag: true = nog geen prijs bekend; de klant ziet "volgt in offerte"
   en = Engelse tekst

   HERKOMST VAN DE PRIJZEN
   [SITE]      = prijs van de huidige site, overgenomen uit configurator-comparison.pdf (23-12-2026)
   [VOORBEELD] = nog een voorbeeldprijs; vóór livegang vervangen door de echte prijs
   ===================================================================== */
window.CONFIG = {
  offerteUrl: "",            // VERPLICHT vóór livegang: adres dat de offerteaanvraag (JSON, POST) ontvangt
  extraScripts: [],          // adressen van scripts voor live chat en tracking, bijv. ["https://..."]. Regel eerst de cookietoestemming.
  montage: 2000,             // [VOORBEELD] vast bedrag voor plaatsing
  afronden: 50,              // totaalprijs afronden op
  siteKosten: { entree: 1800, doorbraak: 3500 }, // [SITE] extra kraan, geveldoorbraak
  vervoer: [],               // vervoerskosten per postcodegebied, bijv. [{ van: 1000, tot: 1999, prijs: 150 }]. Leeg = "volgt in offerte"
  maten: {
    breedte: { label: "Breedte", min: 3.0, max: 8.8, stap: 0.1,  start: 6.2 },
    diepte:  { label: "Diepte",  min: 1.5, max: 5.0, stap: 0.1,  start: 3.5 },
    hoogte:  { label: "Hoogte",  min: 2.3, max: 3.0, stap: 0.05, start: 2.7 },
  },
  hoogteToeslagPerM2: 450,   // [VOORBEELD] per meter boven/onder 2,70 m, per m² vloer

  // [VOORBEELD] De huidige site rekent € 3.000 per m² vóór opties. Eerst het prijsmodel kiezen, dan deze bedragen aanpassen.
  type: [
    { id: "steen",  label: "Modern Platdak (Steen)", kort: "Aanbouw Modern", img: "type0", perM2: 1150, kies: { gevel: "steen", deur: "schuif", dak: "licht" }, en: { label: "Modern Flat Roof (Brick)", kort: "Modern extension" } },
    { id: "hout",   label: "Houten Aanbouw",         kort: "Aanbouw Hout",   img: "type1", perM2: 1050, kies: { gevel: "ceder", deur: "schuif", dak: "licht" }, en: { label: "Wooden Extension", kort: "Wooden extension" } },
    { id: "serre",  label: "Glazen Serre / Veranda", kort: "Glazen Serre",   img: "type2", perM2: 1290, kies: { deur: "vouw", dak: "glas" }, en: { label: "Glass Conservatory / Veranda", kort: "Glass conservatory" } },
    { id: "prefab", label: "Prefab Maatwerk",        kort: "Aanbouw Prefab", img: "type3", perM2: 990,  kies: { gevel: "stuc", deur: "vouw", dak: "plat" }, en: { label: "Custom Prefab", kort: "Prefab extension" } },
  ],
  // [VOORBEELD]
  gevel: [
    { id: "steen",   label: "Steenstrips",              kort: "Steenstrips",  img: "clad0", perM2Gevel: 85,  en: { label: "Brick slips" } },
    { id: "ceder",   label: "Natuurlijk Cederhout",     kort: "Cederhout",    img: "clad1", perM2Gevel: 120, en: { label: "Natural Cedar", kort: "Cedar" } },
    { id: "donker",  label: "Donker Verduurzaamd Hout", kort: "Donker hout",  img: "clad2", perM2Gevel: 110, en: { label: "Dark Treated Wood", kort: "Dark wood" } },
    { id: "stuc",    label: "Wit Stucwerk",             kort: "Wit stucwerk", img: "clad3", perM2Gevel: 70,  en: { label: "White Render", kort: "White render" } },
    { id: "keralit", label: "Keralit Kunststof",        kort: "Keralit",      img: "clad4", perM2Gevel: 130, en: { label: "Keralit Plastic", kort: "Keralit" } },
  ],
  steenKleur: [
    { id: "geel",  label: "Geel",  hex: "#dcc093", prijs: 0, en: { label: "Yellow" } },
    { id: "rood",  label: "Rood",  hex: "#9b4f3b", prijs: 0, en: { label: "Red" } },
    { id: "zwart", label: "Zwart", hex: "#3b3a3a", prijs: 0, en: { label: "Black" } },
    { id: "wit",   label: "Wit",   hex: "#e9e5dd", prijs: 0, en: { label: "White" } },
  ],
  keralitKleur: [
    { id: "antraciet", label: "Antraciet", hex: "#474e55", prijs: 0, en: { label: "Anthracite" } },
    { id: "zwart",     label: "Zwart",     hex: "#292a2c", prijs: 0, en: { label: "Black" } },
    { id: "creme",     label: "Crème",     hex: "#e6dcc0", prijs: 0, en: { label: "Cream" } },
    { id: "groen",     label: "Groen",     hex: "#40604b", prijs: 0, en: { label: "Green" } },
  ],
  // [VOORBEELD]
  deur: [
    { id: "schuif", label: "2-delige Schuifpui",         kort: "2-delige schuifpui", toonKleur: true, img: "doors0", perMeter: 800, en: { label: "2-part Sliding Door", kort: "2-part sliding door" } },
    { id: "4-deel", label: "4-delige Schuifpui",         kort: "4-delige schuifpui", img: "deur-4deel", perMeter: 1100, en: { label: "4-part Sliding Door", kort: "4-part sliding door" } },
    { id: "vouw",   label: "Vouwwand / Harmonicadeuren", kort: "Vouwwand",       img: "doors1", perMeter: 1050, en: { label: "Bifold Doors", kort: "Bifold doors" } },
    { id: "tuin",   label: "Openslaande Tuindeuren",     kort: "Tuindeuren",     img: "doors2", perMeter: 650, kies: { roeden: "met" }, en: { label: "Garden Doors with Panel", kort: "Garden doors" } },
    { id: "frans",  label: "Franse Deuren",              kort: "Franse deuren",  img: "deur-frans", perMeter: 950, kies: { roeden: "zonder" }, en: { label: "French Doors", kort: "French doors" } },
  ],
  roeden: [ // alleen bij tuindeuren en Franse deuren
    { id: "zonder", label: "Zonder roeden", prijs: 0, en: { label: "Without glazing bars" } },
    { id: "met",    label: "Met roeden",    prijs: 0, en: { label: "With glazing bars" } },
  ],
  materiaal: [ // de meterprijs van de deur geldt voor aluminium
    { id: "aluminium", label: "Aluminium", prijs: 0 },
    { id: "kunststof", label: "Kunststof", opAanvraag: true, en: { label: "Plastic" } },
    { id: "hout",      label: "Hout",      opAanvraag: true, en: { label: "Wood" } },
  ],
  kleur: [
    { id: "antraciet", label: "Antraciet", ral: "RAL 7016", hex: "#3c464f", prijs: 0, en: { label: "Anthracite" } },
    { id: "zwart",     label: "Gitzwart",  ral: "RAL 9005", hex: "#17191a", prijs: 0, en: { label: "Jet black" } },
    { id: "wit",       label: "Wit",       ral: "RAL 9010", hex: "#ffffff", prijs: 0, en: { label: "White" } },
  ],
  dak: [
    { id: "licht", label: "Plat dak met Lichtstraat",      kort: "Lichtstraat", img: "roof0", prijs: 2750, en: { label: "Flat Roof with Skylight", kort: "Skylight" } },           // [VOORBEELD]
    { id: "plat",  label: "Plat dak (Zonder lichtstraat)", kort: "Plat dak",    img: "roof1", prijs: 0, en: { label: "Flat Roof (No Skylight)", kort: "Flat roof" } },
    { id: "glas",  label: "Glazen Dak / Veranda",          kort: "Glazen dak",  img: "roof2", perM2: 260, en: { label: "Glass Roof / Veranda", kort: "Glass roof" } },              // [VOORBEELD]
    { id: "rooflight-mono1-4",   label: "Lessenaar Lichtstraat", kort: "Lessenaar lichtstraat", img: "dak-mono",  perStuk: 900, en: { label: "Mono-pitch Rooflight", kort: "Mono-pitch rooflight" } }, // [SITE] € 900 per deel
    { id: "rooflight-gable4-8",  label: "Zadeldak Lichtstraat",  kort: "Zadeldak lichtstraat",  img: "dak-zadel", perStuk: 900, en: { label: "Gable Rooflight", kort: "Gable rooflight" } },           // [SITE] € 900 per deel
  ],
  monoDelen:  [1, 2, 3, 4].map(n => ({ id: String(n), aantal: n, label: n === 1 ? "1 deel" : n + " delen", en: { label: n === 1 ? "1 section" : n + " sections" } })),
  gableDelen: [4, 6, 8].map(n => ({ id: String(n), aantal: n, label: n + " delen", en: { label: n + " sections" } })),
  groendak: [
    { id: "geen",  label: "Geen",       prijs: 0, en: { label: "None" } },
    { id: "sedum", label: "Sedummatten", kort: "Groendak", prijs: 3550, en: { label: "Sedum mat", kort: "Green roof" } }, // [SITE]
  ],
  overhang: [ // [SITE]
    { id: "geen",      label: "Geen",            prijs: 0, en: { label: "None" } },
    { id: "kunst-wit",   label: "Kunststof wit",   kort: "Overhang wit",   hex: "#f1f2f1", prijs: 750, en: { label: "White plastic", kort: "White overhang" } },
    { id: "kunst-zwart", label: "Kunststof zwart", kort: "Overhang zwart", hex: "#222426", prijs: 750, en: { label: "Black plastic", kort: "Black overhang" } },
    { id: "hout",        label: "Hout, wit gegrond", kort: "Overhang hout", hex: "#ebe5d8", prijs: 500, en: { label: "Wood, white primer", kort: "Wooden overhang" } },
  ],
  overhangSpots: [0, 1, 2, 3, 4, 5, 6].map(n => ({ id: String(n), aantal: n, prijs: n * 132, label: n ? String(n) : "Geen", en: { label: n ? String(n) : "None" } })), // [SITE] € 132 per spot
  spotSchakeling: [ // [SITE]
    { id: "geschakeld",  label: "Met schakelaar", prijs: 0,  en: { label: "Switched" } },
    { id: "automatisch", label: "Automatisch",    prijs: 70, en: { label: "Automatic" } },
  ],
  zijwand: [ // [VOORBEELD]
    { id: "ceder",  label: "Hout (Ceder)",     img: "zij0", prijs: 0, en: { label: "Wood (Cedar)" } },
    { id: "donker", label: "Hout (Donker)",    img: "zij1", prijs: 390, en: { label: "Wood (Dark)" } },
    { id: "grijs",  label: "Hout (Vergrijsd)", img: "zij2", prijs: 290, en: { label: "Wood (Weathered)" } },
  ],
  afvoerpijp: [
    { id: "pvc",   label: "PVC Wit",   img: "afvoer-pvc",   perZijde: 0, en: { label: "White PVC" } },
    { id: "zink",  label: "Zink",      img: "afvoer-zink",  perZijde: 99, en: { label: "Zinc" } },          // [SITE]
    { id: "zwart", label: "PVC Zwart", img: "afvoer-zwart", perZijde: 155, en: { label: "Black PVC" } },    // [CONTROLEER] afgeleid: hoogste pijpprijs op de site is € 310 voor beide kanten
  ],
  dakbekleding: [ // [SITE]
    { id: "aluminium",       label: "Aluminium",       img: "dakrand-aluminium", prijs: 0 },
    { id: "aluminium-zwart", label: "Zwart Aluminium", img: "dakrand-zwart",     prijs: 320, en: { label: "Black Aluminium" } },
    { id: "zink",            label: "Zink",            img: "dakrand-zink",      prijs: 710, en: { label: "Zinc" } },
  ],
  // links/rechts is overal gezien vanuit de tuin
  plek: [
    { id: "links",  label: "Links",  en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide",  label: "Beide",  en: { label: "Both" } },
  ],
  prijsPerZijde: { buitenlamp: 220, dimmer: 50, kraan: 528, lichtpunt: 209 }, // [SITE] (lamp: € 440 voor twee)
  lampSchakeling: [
    { id: "schakelaar", label: "Met schakelaar", en: { label: "Switched" } },
    { id: "dimmer",     label: "Met dimmer",     en: { label: "Dimmable" } },
  ],
  stopcontact: [ // [SITE]
    { id: "geen",   label: "Geen",   perZijde: 0,   en: { label: "None" } },
    { id: "enkel",  label: "Enkel",  perZijde: 160, en: { label: "Single" } },
    { id: "dubbel", label: "Dubbel", perZijde: 231, en: { label: "Double" } },
  ],
  insideVloer: [ // [VOORBEELD]
    { id: "tegels", label: "Tegels",       img: "vloer-tegels", prijs: 0, en: { label: "Tiles" } },
    { id: "hout",   label: "Houten vloer", img: "vloer-hout",   prijs: 1200, en: { label: "Wooden floor" } },
    { id: "beton",  label: "Betonlook",    img: "vloer-beton",  prijs: 800, en: { label: "Concrete look" } },
  ],
  insideVerwarming: [
    { id: "geen",            label: "Geen verwarming", img: "verwarming-geen",     prijs: 0, en: { label: "No heating" } },
    { id: "vloerverwarming", label: "Vloerverwarming", img: "verwarming-vloer",    prijs: 2850, en: { label: "Underfloor heating" } }, // [SITE]
    { id: "radiatoren",      label: "Radiatoren",      img: "verwarming-radiator", prijs: 0, en: { label: "Radiators" } },              // prijs staat bij radiatorPlek
    { id: "warmtepomp",      label: "Warmtepomp",      img: "verwarming-pomp",     prijs: 2500, en: { label: "Heat pump" } },          // [VOORBEELD]
  ],
  radiatorPlek: [ // [SITE]
    { id: "links",  label: "Links",  prijs: 1450, en: { label: "Left" } },
    { id: "rechts", label: "Rechts", prijs: 1450, en: { label: "Right" } },
    { id: "beide",  label: "Beide",  prijs: 2500, en: { label: "Both" } },
  ],
  insideVerlichting: [ // [VOORBEELD]
    { id: "bright-spot", label: "2 grote spots",    img: "verlichting-brightspot", prijs: 0, en: { label: "2 large spots" } },
    { id: "spots",       label: "6 led-spots",      img: "verlichting-spots",      prijs: 450, en: { label: "6 LED spots" } },
    { id: "dimbaar",     label: "Dimbare spots",    img: "verlichting-dimbaar",    prijs: 200, en: { label: "Dimmable spots" } },
  ],
  opties: [ // losse extra's die je vrij kunt combineren
    { id: "stuc", deel: "binnen", label: "Wanden en plafond gestuct", uitleg: "Klaar om te sausen", kort: "Stucwerk binnen", perM2: 110, en: { label: "Plastered walls and ceiling", uitleg: "Ready to paint", kort: "Interior plastering" } }, // [VOORBEELD]
  ],
};
