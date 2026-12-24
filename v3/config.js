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
    { id: "serre",  label: "Glazen Serre / Veranda", kort: "Glazen Serre",   img: "type2", perM2: 1290, kies: { deur: "vouw", dak: "glas" } },
    { id: "prefab", label: "Prefab Maatwerk",        kort: "Aanbouw Prefab", img: "type3", perM2: 990,  kies: { gevel: "stuc", deur: "vouw", dak: "plat" } },
  ],
  gevel: [
    { id: "steen",  label: "Lichtgele Steenstrip",     kort: "Steenstrips",    hot: "Lichtgele steenstrips",  img: "clad0", perM2Gevel: 85 },
    { id: "ceder",  label: "Natuurlijk Cederhout",     kort: "Cederhout",      hot: "Natuurlijk cederhout",   img: "clad1", perM2Gevel: 120 },
    { id: "donker", label: "Donker Verduurzaamd Hout", kort: "Donker hout",    hot: "Donker verduurzaamd hout", img: "clad2", perM2Gevel: 110 },
    { id: "stuc",   label: "Wit Stucwerk",             kort: "Wit stucwerk",   hot: "Wit stucwerk",           img: "clad3", perM2Gevel: 70 },
    // Priority 2: Keralit plastic cladding (reuses existing card image)
    { id: "keralit", label: "Keralit Plastic",        kort: "Keralit",        hot: "Keralit plastic",      img: "clad3", perM2Gevel: 130 },
  ],
  deur: [
    { id: "schuif", label: "Aluminium Schuifpui",       kort: "Aluminium Schuifpui", hot: "Aluminium schuifpui", toonKleur: true, img: "doors0", perMeter: 800 },
    { id: "vouw",   label: "Vouwwand / Harmonicadeuren", kort: "Vouwwand",          hot: "Vouwwand",            img: "doors1", perMeter: 1050 },
    { id: "tuin",   label: "Openslaande Tuindeuren",    kort: "Tuindeuren",          hot: "Openslaande deuren",  img: "doors2", perMeter: 650 },
    // Priority 2: French doors with/without glazing bars
    { id: "frans",  label: " Franse Deuren",          kort: "Franse Deuren",   hot: "Franse deuren",        img: "doors2", perMeter: 950 },
    // Priority 2: 2-part and 4-part sliding doors
    { id: "2-deel", label: "2-Deel Gleufschuif",     kort: "2-Deel",          hot: "2-deel gleufschuif",   img: "doors0", perMeter: 900 },
    { id: "4-deel", label: "4-Deel Gleufschuif",     kort: "4-Deel",          hot: "4-deel gleufschuif",   img: "doors1", perMeter: 1100 },
  ],
  kleur: [
    { id: "antraciet", label: "Antraciet", ral: "RAL 7016", hex: "#3c464f", prijs: 0 },
    { id: "zwart",     label: "Gitzwart",  ral: "RAL 9005", hex: "#17191a", prijs: 0 },
    { id: "wit",       label: "Wit",       ral: "RAL 9010", hex: "#ffffff", prijs: 0 },
    // Priority 3: English version support
  ],
  dak: [
    { id: "licht", label: "Plat dak met Lichtstraat",     kort: "Lichtstraat", hot: "Plat dak met lichtstraat",    img: "roof0", prijs: 2750 },
    { id: "plat",  label: "Plat dak (Zonder lichtstraat)", kort: "Plat dak",   hot: "Plat dak zonder lichtstraat", img: "roof1", prijs: 0 },
    { id: "glas",  label: "Glazen Dak / Veranda",         kort: "Glazen dak",  hot: "Glazen dak",                  img: "roof2", perM2: 260 },
    // Priority 2: Mono-pitch rooflight 1-4 sections
    { id: "rooflight-mono1-4", label: "Mono-pitch Dakraam 1-4 delen", kort: "Dakraam 1-4", hot: "Mono-pitch met 1-4 delen", img: "roof2", prijs: 1800 },
    // Priority 2: Mono-pitch rooflight 4-8 sections (gable)
    { id: "rooflight-gable4-8", label: "Gable Dakraam 4-8 delen", kort: "Dakraam 4-8", hot: "Gable dakraam 4-8 delen", img: "roof2", prijs: 5400 },
  ],
  zijwand: [
    { id: "ceder",  label: "Hout (Ceder)",  img: "zij0", prijs: 0 },
    { id: "donker", label: "Hout (Donker)", img: "zij1", prijs: 390 },
    { id: "grijs",  label: "Hout (Vergrijsd)", img: "zij2", prijs: 290 },
    // Priority 3: Additional wall options
  ],
  opties: [
    { id: "wand",    label: "Wandarmaturen",      uitleg: "2 up/down-lampen op de gevel", kort: "",          prijs: 290, aan: true },
    { id: "spots",   label: "Led-spots",          uitleg: "6 inbouwspots in het plafond", kort: "Led-spots", prijs: 450, aan: true },
    { id: "vloer",   label: "Vloerverwarming",    uitleg: "Aangesloten op je cv",         kort: "Vloerverwarming", perM2: 95 },
    { id: "stuc",    label: "Wanden en plafond gestuct", uitleg: "Klaar om te sausen",    kort: "Stucwerk binnen", perM2: 110 },
    { id: "stroom",  label: "Buitenstopcontact",  uitleg: "Spatwaterdicht, dubbel",       kort: "Stopcontact", prijs: 160 },
    { id: "kraan",   label: "Buitenkraan",        uitleg: "Vorstvrij",                    kort: "Buitenkraan", prijs: 310 },
    // Priority 2: Green roof
    { id: "groen",   label: "Groen Dak / Sedum",    uitleg: "Sedum mat",              kort: "Groendak", perM2: 355, aan: false },
    // Priority 2: Overhang options
    { id: "overhang-plastic", label: "Overhang Plastics",   uitleg: "Wit of zwart kunststof", kort: "Plastics", prijs: 750, aan: false },
    { id: "overhang-hout",    label: "Overhang Hout",       uitleg: "Ge primerd hout",        kort: "Hout",     prijs: 500, aan: false },
    // Priority 2: Overhang spots
    { id: "spots-aantal", label: "Aantal Spots",        uitleg: "1 t/m 6 inbouwspots",      kort: "Spots", prijs: 132, aan: false },
    { id: "spots-gestuurd",   label: "Gestuurde Spots",     uitleg: "Wissel- of automatische schakeling", kort: "Gestuurd", prijs: 70, aan: false },
    // Priority 2: Heating
    { id: "radiator-links", label: "Radiator Links",      uitleg: "Enkel radiator links",     kort: "Radiator L", prijs: 1450, aan: false },
    { id: "radiator-beide",   label: "Radiator Beide Kanten", uitleg: "Radiator aan beide kanten",  kort: "Radiator B", prijs: 2500, aan: false },
    // Priority 3: Light dimmer
    { id: "dimmer",  label: "Buitenlicht Dimmer",  uitleg: "Buitenlicht gedimd voor €50 per kant", kort: "Dimmer", prijs: 50, aan: false },
    // Priority 3: Outside socket (single/double)
    { id: "stopcontact-enkel", label: "Buitenstopcontact Enkel", uitleg: "Enkel stopcontact",        kort: "Enkel", prijs: 160, aan: false },
    { id: "stopcontact-dubbel", label: "Buitenstopcontact Dubbel", uitleg: "Dubbele stopcontact",      kort: "Dubbel", prijs: 231, aan: false },
    // Priority 3: Outside wall lights
    { id: "buitenlamp-twee", label: "Buitenlamp Twee",     uitleg: "Twee buitenlampen",        kort: "2x Lamp", prijs: 290, aan: false },
    // Priority 3: Ceiling light points
    { id: "puntlicht-links",   label: "Puntlicht Links",     uitleg: "Eén puntlicht links",      kort: "Links", prijs: 209, aan: false },
    { id: "puntlicht-rechts",  label: "Puntlicht Rechts",    uitleg: "Eén puntlicht rechts",     kort: "Rechts", prijs: 209, aan: false },
    { id: "puntlicht-beide",   label: "Puntlicht Beide Kanten", uitleg: "Puntlicht links en rechts", kort: "Beide", prijs: 418, aan: false },
  ],

  afvoerpijp: [
    { id: "pvc",   label: "PVC",               hot: "PVC afvoerpijp",   img: "afvoer-pvc",   prijs: 0 },
    { id: "zink",  label: "Zink",              hot: "Zink afvoerpijp",  img: "afvoer-zink",  prijs: 350 },
    { id: "zwart", label: "PVC Zwart",         hot: "PVC zwart",        img: "afvoer-zwart", prijs: 380 },
  ],
  dakbekleding: [
    { id: "plastic",  label: "Kunststof dakrand",   hot: "Kunststof",  img: "dakrand-plastic",   prijs: 0 },
    { id: "aluminium",label: "Aluminium dakrand",   hot: "Aluminium",  img: "dakrand-aluminium", prijs: 250 },
    { id: "hout",     label: "Houten dakrand",      hot: "Hout",       img: "dakrand-hout",      prijs: 400 },
  ],
  insideVloer: [
    { id: "tegels", label: "Tegels",       hot: "Tegels",       img: "vloer-tegels", prijs: 0 },
    { id: "hout",   label: "Houten vloer", hot: "Hout",         img: "vloer-hout",   prijs: 1200 },
    { id: "beton",  label: "Betonlook",    hot: "Beton",        img: "vloer-beton",  prijs: 800 },
  ],
  insideVerwarming: [
    { id: "vloerverwarming", label: "Vloerverwarming", hot: "Vloerverwarming", img: "verwarming-vloer",    prijs: 1500 },
    { id: "radiatoren",      label: "Radiatoren",      hot: "Radiatoren",      img: "verwarming-radiator", prijs: 1000 },
    { id: "warmtepomp",      label: "Warmtepomp",      hot: "Warmtepomp",      img: "verwarming-pomp",     prijs: 2500 },
  ],
  insideVerlichting: [
    { id: "bright-spot", label: "Bright Spot", hot: "Bright Spot", img: "verlichting-brightspot", prijs: 0 },
    { id: "spots",       label: "Spots",       hot: "Spots",       img: "verlichting-spots",      prijs: 400 },
    { id: "dimbaar",     label: "Dimbaar",     hot: "Dimbaar",     img: "verlichting-dimbaar",    prijs: 200 },
  ],
};