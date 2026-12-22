/* =====================================================================
   PRODUCTEN & PRIJZEN – pas hier alles aan.
   prijs = vast bedrag in euro   perM2 = per m² vloer
   perM2Gevel = per m² gevel     perMeter = per meter breedte
   Alle bedragen zijn voorbeeldprijzen.
   ===================================================================== */
window.CONFIG = {
  offerteUrl: "",            // vul hier het adres in dat de offerteaanvraag (JSON, POST) ontvangt
  montage: 2000,             // vast bedrag voor plaatsing
  afronden: 50,              // totaalprijs afronden op
  maten: {
    breedte: { label: "Breedte", min: 3.0, max: 8.8, stap: 0.1,  start: 6.2 },
    diepte:  { label: "Diepte",  min: 1.5, max: 5.0, stap: 0.1,  start: 3.5 },
    hoogte:  { label: "Hoogte",  min: 2.3, max: 3.0, stap: 0.05, start: 2.7 },
  },
  hoogteToeslagPerM2: 450,   // per meter boven/onder 2,70 m, per m² vloer

  type: [
    { id: "steen",  label: "Modern Platdak (Steen)", kort: "Aanbouw Modern", img: "type0", perM2: 1150, kies: { gevel: "steen", deur: "schuif", dak: "licht" } },
    { id: "hout",   label: "Houten Aanbouw",         kort: "Aanbouw Hout",   img: "type1", perM2: 1050, kies: { gevel: "ceder", deur: "schuif", dak: "licht" } },
    { id: "serre",  label: "Glazen Serre / Veranda", kort: "Glazen Serre",   img: "type2", perM2: 1290, kies: { deur: "vouw", dak: "glas" } },
    { id: "prefab", label: "Prefab Maatwerk",        kort: "Aanbouw Prefab", img: "type3", perM2: 990,  kies: { gevel: "stuc", deur: "vouw", dak: "plat" } },
  ],
  gevel: [
    { id: "steen",  label: "Lichtgele Steenstrip",     kort: "Steenstrips",    hot: "Lichtgele steenstrips",  img: "clad0", perM2Gevel: 85 },
    { id: "ceder",  label: "Natuurlijk Cederhout",     kort: "Cederhout",      hot: "Natuurlijk cederhout",   img: "clad1", perM2Gevel: 120 },
    { id: "donker", label: "Donker Verduurzaamd Hout", kort: "Donker hout",    hot: "Donker verduurzaamd hout", img: "clad2", perM2Gevel: 110 },
    { id: "stuc",   label: "Wit Stucwerk",             kort: "Wit stucwerk",   hot: "Wit stucwerk",           img: "clad3", perM2Gevel: 70 },
  ],
  deur: [
    { id: "schuif", label: "Aluminium Schuifpui",       kort: "Aluminium Schuifpui", hot: "Aluminium schuifpui", toonKleur: true, img: "doors0", perMeter: 800 },
    { id: "vouw",   label: "Vouwwand / Harmonicadeuren", kort: "Vouwwand",          hot: "Vouwwand",            img: "doors1", perMeter: 1050 },
    { id: "tuin",   label: "Openslaande Tuindeuren",    kort: "Tuindeuren",          hot: "Openslaande deuren",  img: "doors2", perMeter: 650 },
  ],
  kleur: [
    { id: "antraciet", label: "Antraciet", ral: "RAL 7016", hex: "#3c464f", prijs: 0 },
    { id: "zwart",     label: "Gitzwart",  ral: "RAL 9005", hex: "#17191a", prijs: 0 },
    { id: "wit",       label: "Wit",       ral: "RAL 9010", hex: "#ffffff", prijs: 0 },
  ],
  dak: [
    { id: "licht", label: "Plat dak met Lichtstraat",     kort: "Lichtstraat", hot: "Plat dak met lichtstraat",    img: "roof0", prijs: 2750 },
    { id: "plat",  label: "Plat dak (Zonder lichtstraat)", kort: "Plat dak",   hot: "Plat dak zonder lichtstraat", img: "roof1", prijs: 0 },
    { id: "glas",  label: "Glazen Dak / Veranda",         kort: "Glazen dak",  hot: "Glazen dak",                  img: "roof2", perM2: 260 },
  ],
  zijwand: [
    { id: "ceder",  label: "Hout (Ceder)",  img: "zij0", prijs: 0 },
    { id: "donker", label: "Hout (Donker)", img: "zij1", prijs: 390 },
    { id: "grijs",  label: "Hout (Vergrijsd)", img: "zij2", prijs: 290 },
  ],
  opties: [
    { id: "wand",    label: "Wandarmaturen",      uitleg: "2 up/down-lampen op de gevel", kort: "",          prijs: 290, aan: true },
    { id: "spots",   label: "Led-spots",          uitleg: "6 inbouwspots in het plafond", kort: "Led-spots", prijs: 450, aan: true },
    { id: "vloer",   label: "Vloerverwarming",    uitleg: "Aangesloten op je cv",         kort: "Vloerverwarming", perM2: 95 },
    { id: "stuc",    label: "Wanden en plafond gestuct", uitleg: "Klaar om te sausen",    kort: "Stucwerk binnen", perM2: 110 },
    { id: "stroom",  label: "Buitenstopcontact",  uitleg: "Spatwaterdicht, dubbel",       kort: "Stopcontact", prijs: 160 },
    { id: "kraan",   label: "Buitenkraan",        uitleg: "Vorstvrij",                    kort: "Buitenkraan", prijs: 310 },
  ],
};
