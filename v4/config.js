/* =====================================================================
   PRODUCTEN & PRIJZEN – pas hier alles aan.
   prijs = vast bedrag in euro   perM2 = per m² vloer
   perM2Gevel = per m² gevel     perMeter = per meter breedte
   perStuk = per deel of spot    perZijde = per kant (links/rechts/beide)
   perMateriaal = vast bedrag per kozijnmateriaal    perM2Nacalculatie = tarief dat pas achteraf wordt berekend
   opAanvraag: true = geen prijs bekend; de klant ziet "volgt in offerte" en het bedrag zit niet in het totaal.
                      Prijs bekend? Vervang opAanvraag: true door bijvoorbeeld prijs: 1200
   en = Engelse tekst

   HERKOMST VAN DE PRIJZEN (nagelopen op equipe-aanbouw.com op 28-12-2026)
   [SITE]    = prijs van de huidige site
   [OFFERTE] = staat niet op de huidige site; "volgt in offerte" tot de prijs is bevestigd. Prijs bekend? Vervang opAanvraag: true
               door prijs, perM2, of bij een deur perMateriaal: { aluminium: 0, kunststof: 0, hout: 0 }
   ===================================================================== */
window.CONFIG = {
  // Adres dat de aanvragen ontvangt. Op het eigen domein is dat offerte.php, naast index.html. Op een testadres of bij dubbelklikken
  // draait geen PHP; dan blijft dit leeg en kan de klant de aanvraag zelf mailen.
  offerteUrl: /(^$|\.github\.io$|\.vercel\.app$)/.test(location.hostname) ? "" : "offerte.php",
  offerteEmail: "info@equipebouw.nl", // reserve als versturen niet lukt, en het adres voor aanbouwen groter dan de maximale maat
  privacyUrl: "",            // adres van de privacyverklaring. Zolang dit leeg is, blijven cookiemelding, chat en tracking helemaal uit.
  extraScripts: [            // live chat en tracking van de huidige site; laden pas als privacyUrl is ingevuld én de bezoeker toestemming geeft. Leeg = geen cookiemelding.
    { src: "https://connect.livechatinc.com/api/v1/script/c7bd8667-3711-40eb-8cc1-91587adc73b6/widget.js" },
    { src: "https://sitelead.nl/wp-content/plugins/sitelead/public/js/tracking.js?v=1.0.0", vooraf: { siteleadConfig: { apiKey: "LI-TJKDMXHON1GSOBYB", apiUrl: "https://sitelead.nl/wp-json/sitelead/v1", debug: false } } },
  ],
  montage: 0,                // [SITE] de huidige site rekent geen apart bedrag; 0 = "inbegrepen"
  afronden: 1,               // totaalprijs afronden op
  siteKosten: { entree: 1800, doorbraak: 3500 }, // [SITE] extra kraan, geveldoorbraak
  vervoer: [],               // vervoerskosten per postcodegebied, bijv. [{ van: 1000, tot: 1999, prijs: 150 }]. Leeg = "volgt in offerte". De huidige site heeft alleen een niet-werkende testberekening van € 37,50 per km. Ter vergelijking: een kraanverhuurder rekent € 1,25 per km heen en terug (svkraaners.nl).
  maten: {
    breedte: { label: "Breedte", min: 2.00, max: 7.50, stap: 0.1,  start: 6.2 },
    diepte:  { label: "Diepte",  min: 1.00, max: 4.00, stap: 0.1,  start: 3.5 },
    hoogte:  { label: "Hoogte",  min: 2.3, max: 3.0, stap: 0.05, start: 2.7 },
  },
  // Klanten kunnen niet groter kiezen dan max; daarboven verwijst de configurator naar offerteEmail.
  // VOORSTEL regel lichtstraat (lessenaar en zadeldak): elk deel is 0,80 m breed en rondom blijft 0,50 m dak vrij.
  // Naast elkaar passen dus (breedte - 1,00) / 0,80 delen; een zadeldak heeft er twee keer zoveel (twee dakvlakken).
  // Breedte vanaf 2,00: 1 | 2,60: 2 of zadeldak 4 | 3,40: 3 of zadeldak 6 | 4,20: 4 of zadeldak 8. Ondieper dan 1,50 m: geen lichtstraat.
  lichtstraat: { deelBreedte: 0.8, randVrij: 0.5, minDiepte: 1.5 },
  hoogteToeslagPerM2: null,  // [OFFERTE] (450) per meter boven/onder 2,70 m, per m² vloer. null = afwijkende hoogte "volgt in offerte"

  // [SITE] € 3.000 per m² vóór opties. De huidige site kent één type; hier geldt het tarief voor alle vier. (was 1150, 1050, 1290 en 990)
  type: [
    { id: "steen",  label: "Modern Platdak (Steen)", kort: "Aanbouw Modern", img: "type0", perM2: 3000, kies: { gevel: "steen", deur: "schuif", dak: "plat" }, en: { label: "Modern Flat Roof (Brick)", kort: "Modern extension" } },
    { id: "hout",   label: "Houten Aanbouw",         kort: "Aanbouw Hout",   img: "type1", perM2: 3000, kies: { gevel: "ceder", deur: "schuif", dak: "plat" }, en: { label: "Wooden Extension", kort: "Wooden extension" } },
    { id: "serre",  label: "Glazen Serre / Veranda", kort: "Glazen Serre",   img: "type2", perM2: 3000, kies: { deur: "vouw", dak: "glas" }, en: { label: "Glass Conservatory / Veranda", kort: "Glass conservatory" } },
    { id: "prefab", label: "Prefab Maatwerk",        kort: "Aanbouw Prefab", img: "type3", perM2: 3000,  kies: { gevel: "stuc", deur: "vouw", dak: "plat" }, en: { label: "Custom Prefab", kort: "Prefab extension" } },
  ],
  gevel: [
    { id: "steen",   label: "Steenstrips",              kort: "Steenstrips",  img: "clad0", prijs: 0, en: { label: "Brick slips" } }, // [SITE]
    { id: "ceder",   label: "Natuurlijk Cederhout",     kort: "Cederhout",    img: "clad1", prijs: 400, en: { label: "Natural Cedar", kort: "Cedar" } }, // [SITE] red cedar rabat
    { id: "frake-h", label: "Open Fraké Latten, horizontaal", kort: "Fraké horizontaal", img: "clad-frake-h", prijs: 0, en: { label: "Open Fraké Slats, horizontal", kort: "Fraké horizontal" } }, // [SITE]
    { id: "frake-v", label: "Open Fraké Latten, verticaal",   kort: "Fraké verticaal",   img: "clad-frake-v", prijs: 0, en: { label: "Open Fraké Slats, vertical", kort: "Fraké vertical" } },   // [SITE]
    { id: "donker",  label: "Donker Verduurzaamd Hout", kort: "Donker hout",  img: "clad2", opAanvraag: true, en: { label: "Dark Treated Wood", kort: "Dark wood" } }, // [OFFERTE]
    { id: "stuc",    label: "Wit Stucwerk",             kort: "Wit stucwerk", img: "clad3", prijs: 0, en: { label: "White Render", kort: "White render" } }, // [CONTROLEER] staat niet op de huidige site; nu zonder meerprijs. Liever in de offerte? Vervang prijs: 0 door opAanvraag: true
    { id: "keralit", label: "Keralit Kunststof",        kort: "Keralit",      img: "clad4", prijs: 0, en: { label: "Keralit Plastic", kort: "Keralit" } }, // [SITE]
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
  // [SITE] vaste prijs per deur en materiaal, los van de breedte
  deur: [
    { id: "schuif", label: "2-delige Schuifpui",         kort: "2-delige schuifpui", toonKleur: true, img: "doors0", perMateriaal: { aluminium: 3800, kunststof: 2100, hout: 3400 }, en: { label: "2-part Sliding Door", kort: "2-part sliding door" } },
    { id: "4-deel", label: "4-delige Schuifpui",         kort: "4-delige schuifpui", img: "deur-4deel", perMateriaal: { aluminium: 5400, kunststof: 2900, hout: 4000 }, perKleur: { wit: { aluminium: 3800 } }, en: { label: "4-part Sliding Door", kort: "4-part sliding door" } }, // [SITE] wit aluminium € 3.800, bevestigd 28-12-2026
    { id: "vouw",   label: "Vouwwand / Harmonicadeuren", kort: "Vouwwand",       img: "doors1", opAanvraag: true, en: { label: "Bifold Doors", kort: "Bifold doors" } }, // [OFFERTE]
    { id: "tuin",   label: "Openslaande Tuindeuren",     kort: "Tuindeuren",     img: "doors2", opAanvraag: true, kies: { roeden: "met" }, en: { label: "Garden Doors with Panel", kort: "Garden doors" } }, // [OFFERTE]
    { id: "frans",  label: "Franse Deuren",              kort: "Franse deuren",  img: "deur-frans", perMateriaal: { aluminium: 2400, kunststof: 0, hout: 3000 }, kies: { roeden: "zonder" }, en: { label: "French Doors", kort: "French doors" } },
  ],
  roeden: [ // alleen bij tuindeuren en Franse deuren
    { id: "zonder", label: "Zonder roeden", prijs: 0, en: { label: "Without glazing bars" } },
    { id: "met",    label: "Met roeden",    perMateriaal: { aluminium: 350, kunststof: 1550, hout: 350 }, en: { label: "With glazing bars" } }, // [SITE]
  ],
  materiaal: [ // de prijs staat per materiaal bij deur
    { id: "aluminium", label: "Aluminium" },
    { id: "kunststof", label: "Kunststof", en: { label: "Plastic" } },
    { id: "hout",      label: "Hout",      en: { label: "Wood" } },
  ],
  kleur: [
    { id: "antraciet", label: "Antraciet", ral: "RAL 7016", hex: "#3c464f", prijs: 0, en: { label: "Anthracite" } },
    { id: "zwart",     label: "Gitzwart",  ral: "RAL 9005", hex: "#17191a", prijs: 0, en: { label: "Jet black" } },
    { id: "wit",       label: "Wit",       ral: "RAL 9010", hex: "#ffffff", prijs: 0, en: { label: "White" } },
  ],
  dak: [
    { id: "licht", label: "Plat dak met Lichtstraat",      kort: "Lichtstraat", img: "roof0", opAanvraag: true, en: { label: "Flat Roof with Skylight", kort: "Skylight" } }, // [OFFERTE]
    { id: "plat",  label: "Plat dak (Zonder lichtstraat)", kort: "Plat dak",    img: "roof1", prijs: 0, en: { label: "Flat Roof (No Skylight)", kort: "Flat roof" } },
    { id: "glas",  label: "Glazen Dak / Veranda",          kort: "Glazen dak",  img: "roof2", opAanvraag: true, en: { label: "Glass Roof / Veranda", kort: "Glass roof" } }, // [OFFERTE]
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
  afvoerpijp: [ // [SITE] twee pijpen kosten meer dan twee keer één pijp; zo staat het op de huidige site
    { id: "pvc",   label: "PVC Wit",   img: "afvoer-pvc",   eenKant: 0, beide: 310, en: { label: "White PVC" } },
    { id: "zink",  label: "Zink",      img: "afvoer-zink",  eenKant: 99, beide: 310, en: { label: "Zinc" } },
    { id: "zwart", label: "PVC Zwart", img: "afvoer-zwart", eenKant: 99, beide: 310, en: { label: "Black PVC" } },
  ],
  dakbekleding: [ // [SITE]
    { id: "aluminium",       label: "Aluminium",       img: "dakrand-aluminium", prijs: 0 },
    { id: "aluminium-zwart", label: "Zwart Aluminium", img: "dakrand-zwart",     prijs: 320, en: { label: "Black Aluminium" } },
    { id: "zink",            label: "Zink",            img: "dakrand-zink",      prijs: 710, en: { label: "Zinc" } },
  ],
  // links/rechts buiten is gezien vanuit de tuin; radiator en lichtpunt van binnenuit, met het gezicht naar de tuin
  plek: [
    { id: "links", label: "Links", en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide", label: "Beide", en: { label: "Both" } },
  ],
  prijsPerZijde: { buitenlamp: 220, dimmer: 50, kraan: 528 }, // [SITE]
  afvoerPlekOpties: [
    { id: "links", label: "Links", en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide", label: "Beide", en: { label: "Both" } },
    { id: "geen", label: "Geen", en: { label: "None" } },
  ],
  buitenlampOpties: [
    { id: "geen", label: "Geen", en: { label: "None" } },
    { id: "links", label: "Links", en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide", label: "Beide", en: { label: "Both" } },
  ],
  kraanOpties: [
    { id: "geen", label: "Geen", en: { label: "None" } },
    { id: "links", label: "Links", en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide", label: "Beide", en: { label: "Both" } },
  ],
  lichtpuntOpties: [ // [SITE] één of twee lichtpunten kosten op de huidige site allebei € 209
    { id: "geen", label: "Geen", prijs: 0, en: { label: "None" } },
    { id: "links", label: "Links", prijs: 209, en: { label: "Left" } },
    { id: "rechts", label: "Rechts", prijs: 209, en: { label: "Right" } },
    { id: "beide", label: "Beide", prijs: 209, en: { label: "Both" } },
  ],
  lampSchakeling: [
    { id: "schakelaar", label: "Met schakelaar", en: { label: "Switched" } },
    { id: "dimmer",     label: "Met dimmer",     en: { label: "Dimmable" } },
  ],
  stopcontact: [ // [SITE]
    { id: "geen",   label: "Geen",   perZijde: 0,   en: { label: "None" } },
    { id: "enkel",  label: "Enkel",  perZijde: 160, en: { label: "Single" } },
    { id: "dubbel", label: "Dubbel", perZijde: 231, en: { label: "Double" } },
  ],
  insideVloer: [
    { id: "geen",   label: "Geen vloerafwerking", img: "vloer-geen", prijs: 0, en: { label: "No floor finish" } },
    { id: "tegels", label: "Tegels",       img: "vloer-tegels", opAanvraag: true, en: { label: "Tiles" } }, // [OFFERTE]
    { id: "hout",   label: "Houten vloer", img: "vloer-hout", opAanvraag: true, en: { label: "Wooden floor" } }, // [OFFERTE]
    { id: "beton",  label: "Betonlook",    img: "vloer-beton", opAanvraag: true, en: { label: "Concrete look" } }, // [OFFERTE]
  ],
  insideVerwarming: [
    { id: "geen",            label: "Geen verwarming", img: "verwarming-geen",     prijs: 0, en: { label: "No heating" } },
    { id: "vloerverwarming", label: "Vloerverwarming", img: "verwarming-vloer",    prijs: 2850, en: { label: "Underfloor heating" } }, // [SITE]
    { id: "radiatoren",      label: "Radiatoren",      img: "verwarming-radiator", prijs: 0, en: { label: "Radiators" } },              // prijs staat bij radiatorPlek
    { id: "warmtepomp",      label: "Warmtepomp",      img: "verwarming-pomp",     opAanvraag: true, en: { label: "Heat pump" } }, // [OFFERTE]
  ],
  radiatorPlek: [ // [SITE]
    { id: "links",  label: "Links",  prijs: 1450, en: { label: "Left" } },
    { id: "rechts", label: "Rechts", prijs: 1450, en: { label: "Right" } },
    { id: "beide",  label: "Beide",  prijs: 2500, en: { label: "Both" } },
  ],
  insideVerlichting: [
    { id: "geen",        label: "Geen spots",       img: "verlichting-geen",       prijs: 0, en: { label: "No spotlights" } },
    { id: "bright-spot", label: "2 grote spots",    img: "verlichting-brightspot", opAanvraag: true, en: { label: "2 large spots" } }, // [OFFERTE]
    { id: "spots",       label: "6 led-spots",      img: "verlichting-spots",      opAanvraag: true, en: { label: "6 LED spots" } }, // [OFFERTE]
    { id: "dimbaar",     label: "Dimbare spots",    img: "verlichting-dimbaar",    opAanvraag: true, en: { label: "Dimmable spots" } }, // [OFFERTE]
  ],
  opties: [ // losse extra's die je vrij kunt combineren
    { id: "stuc", deel: "binnen", label: "Wanden en plafond gestuct", uitleg: "Zonder stucwerk blijven de gipsplaten zichtbaar", kort: "Stucwerk binnen", perM2Nacalculatie: 25, en: { label: "Plastered walls and ceiling", uitleg: "Without it the plasterboard stays visible", kort: "Interior plastering" } }, // [SITE] € 25 per m² op nacalculatie, niet in het totaal
  ],
  plekOpties: [
    { id: "links", label: "Links", en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide", label: "Beide", en: { label: "Both" } },
  ],
};
