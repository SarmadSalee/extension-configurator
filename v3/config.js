/* =====================================================================
   PRODUCTEN & PRIJZEN – pas hier alles aan.
   prijs = vast bedrag in euro   perM2 = per m² vloer
   perM2Gevel = per m² gevel     perMeter = per meter breedte
   perStuk = per deel of spot    perZijde = per kant (links/rechts/beide)
   perMateriaal = vast bedrag per kozijnmateriaal    perM2Nacalculatie = tarief dat pas achteraf wordt berekend
   opAanvraag: true = geen prijs bekend; de klant ziet "volgt in offerte" en het bedrag zit niet in het totaal.
                      Prijs bekend? Vervang opAanvraag: true door bijvoorbeeld prijs: 1200
   en = Engelse tekst

   HERKOMST VAN DE PRIJZEN
   [SITE]       = prijs van de huidige site, gelezen op equipe-aanbouw.com/en_US/configurator (24-12-2026)
   [MARKT]      = staat niet op de huidige site; midden van de gemiddelde prijzen in Nederlandse prijsgidsen (24-12-2026).
                  Geen prijs van Equipe Aanbouw: markt: true toont "ca." bij het bedrag. Eigen prijs? Pas het bedrag aan en haal markt: true weg.
   [OFFERTE]    = staat niet op de huidige site, dus "volgt in offerte". Tussen haakjes de oude voorbeeldprijs.
   [CONTROLEER] = bewust anders dan de huidige site; zie de opmerking erachter
   ===================================================================== */
window.CONFIG = {
  offerteUrl: "",            // VERPLICHT vóór livegang. Na het installeren van server/equipe-offerte.zip: "https://equipe-aanbouw.com/wp-json/equipe/v1/offerte"
  offerteEmail: "info@equipebouw.nl", // reserve: zolang offerteUrl leeg is of versturen mislukt, kan de klant de aanvraag hierheen mailen
  privacyUrl: "",            // adres van de privacyverklaring; komt als link in de cookiemelding
  extraScripts: [            // live chat en tracking van de huidige site; laden pas nadat de bezoeker toestemming geeft. Leeg = geen cookiemelding.
    { src: "https://connect.livechatinc.com/api/v1/script/c7bd8667-3711-40eb-8cc1-91587adc73b6/widget.js" },
    { src: "https://sitelead.nl/wp-content/plugins/sitelead/public/js/tracking.js?v=1.0.0", vooraf: { siteleadConfig: { apiKey: "LI-TJKDMXHON1GSOBYB", apiUrl: "https://sitelead.nl/wp-json/sitelead/v1", debug: false } } },
  ],
  montage: 0,                // [SITE] de huidige site rekent geen apart bedrag; 0 = "inbegrepen"
  afronden: 1,               // totaalprijs afronden op
  siteKosten: { entree: 1800, doorbraak: 3500 }, // [SITE] extra kraan, geveldoorbraak
  vervoer: [],               // vervoerskosten per postcodegebied, bijv. [{ van: 1000, tot: 1999, prijs: 150 }]. Leeg = "volgt in offerte". De huidige site heeft alleen een niet-werkende testberekening van € 37,50 per km. Ter vergelijking: een kraanverhuurder rekent € 1,25 per km heen en terug (svkraaners.nl).
  maten: {
    breedte: { label: "Breedte", min: 3.0, max: 8.8, stap: 0.1,  start: 6.2 },
    diepte:  { label: "Diepte",  min: 1.5, max: 5.0, stap: 0.1,  start: 3.5 },
    hoogte:  { label: "Hoogte",  min: 2.3, max: 3.0, stap: 0.05, start: 2.7 },
  },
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
    { id: "donker",  label: "Donker Verduurzaamd Hout", kort: "Donker hout",  img: "clad2", prijs: 400, markt: true, en: { label: "Dark Treated Wood", kort: "Dark wood" } }, // [MARKT] geen losse gidsprijs voor de meerprijs; hout kost in gidsen 50-200 per m² geplaatst, daarom gelijk aan de eigen meerprijs van cederhout
    { id: "stuc",    label: "Wit Stucwerk",             kort: "Wit stucwerk", img: "clad3", prijs: 0, en: { label: "White Render", kort: "White render" } }, // [MARKT] gids 45-90 per m², niet duurder dan de inbegrepen standaardgevel; dus geen meerprijs (homedeal.nl)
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
    { id: "4-deel", label: "4-delige Schuifpui",         kort: "4-delige schuifpui", img: "deur-4deel", perMateriaal: { aluminium: 5400, kunststof: 2900, hout: 4000 }, en: { label: "4-part Sliding Door", kort: "4-part sliding door" } }, // [CONTROLEER] aluminium wit staat op de site voor 3.800 en 43.750; hier 5.400, gelijk aan antraciet en zwart
    { id: "vouw",   label: "Vouwwand / Harmonicadeuren", kort: "Vouwwand",       img: "doors1", perMateriaal: { aluminium: 6850, kunststof: 5750, hout: 4950 }, markt: true, en: { label: "Bifold Doors", kort: "Bifold doors" } }, // [MARKT] aluminium 5.000-8.700, kunststof 4.000-7.500, hout 3.200-6.700, zonder montage (slimster.nl)
    { id: "tuin",   label: "Openslaande Tuindeuren",     kort: "Tuindeuren",     img: "doors2", perMateriaal: { aluminium: 2200, kunststof: 1850, hout: 1900 }, markt: true, kies: { roeden: "met" }, en: { label: "Garden Doors with Panel", kort: "Garden doors" } }, // [MARKT] aluminium 1.700-2.700, kunststof 1.350-2.350, hout 1.400-2.400, zonder montage (slimster.nl)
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
    { id: "licht", label: "Plat dak met Lichtstraat",      kort: "Lichtstraat", img: "roof0", prijs: 2000, markt: true, en: { label: "Flat Roof with Skylight", kort: "Skylight" } }, // [MARKT] lichtstraat als optie op een prefab aanbouw 1.000-3.000 (homedeal.nl)
    { id: "plat",  label: "Plat dak (Zonder lichtstraat)", kort: "Plat dak",    img: "roof1", prijs: 0, en: { label: "Flat Roof (No Skylight)", kort: "Flat roof" } },
    { id: "glas",  label: "Glazen Dak / Veranda",          kort: "Glazen dak",  img: "roof2", perM2: 950, markt: true, en: { label: "Glass Roof / Veranda", kort: "Glass roof" } }, // [MARKT] glazen aanbouw van woonkwaliteit 3.300-4.600 per m², midden 3.950, min de eigen basisprijs van 3.000 (homedeal.nl)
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
  zijwand: [ // per meter uit de gids x 10 m: twee kanten van circa 5 m, zoals getekend in 360°
    { id: "geen",   label: "Geen nieuwe schutting", img: "zij0", prijs: 0, en: { label: "No new garden wall" } },
    { id: "ceder",  label: "Hout (Ceder)",     img: "zij0" , prijs: 1500, markt: true, en: { label: "Wood (Cedar)" } }, // [MARKT] hardhout 100-200 per meter geplaatst (homedeal.nl)
    { id: "donker", label: "Hout (Donker)",    img: "zij1", prijs: 1000, markt: true, en: { label: "Wood (Dark)" } }, // [MARKT] geïmpregneerd hout 50-150 per meter geplaatst (homedeal.nl)
    { id: "grijs",  label: "Hout (Vergrijsd)", img: "zij2", prijs: 1000, markt: true, en: { label: "Wood (Weathered)" } }, // [MARKT] geïmpregneerd hout 50-150 per meter geplaatst (homedeal.nl)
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
  // links/rechts is overal gezien vanuit de tuin
  plek: [
    { id: "links",  label: "Links",  en: { label: "Left" } },
    { id: "rechts", label: "Rechts", en: { label: "Right" } },
    { id: "beide",  label: "Beide",  en: { label: "Both" } },
  ],
  prijsPerZijde: { buitenlamp: 220, dimmer: 50, kraan: 528, lichtpunt: 209 }, // [SITE] [CONTROLEER] twee lichtpunten: hier 2 x 209 = 418; de huidige site rekent ook voor twee maar 209. Gids: 100-300 per punt, dus 209 per stuk is gangbaar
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
    { id: "tegels", label: "Tegels",       img: "vloer-tegels", perM2: 68, markt: true, en: { label: "Tiles" } }, // [MARKT] 45-90 per m² gelegd (homedeal.nl)
    { id: "hout",   label: "Houten vloer", img: "vloer-hout", perM2: 85, markt: true, en: { label: "Wooden floor" } }, // [MARKT] 50-120 per m² gelegd (homedeal.nl)
    { id: "beton",  label: "Betonlook",    img: "vloer-beton", perM2: 105, markt: true, en: { label: "Concrete look" } }, // [MARKT] gietvloer 60-150 per m² gelegd (homedeal.nl)
  ],
  insideVerwarming: [
    { id: "geen",            label: "Geen verwarming", img: "verwarming-geen",     prijs: 0, en: { label: "No heating" } },
    { id: "vloerverwarming", label: "Vloerverwarming", img: "verwarming-vloer",    prijs: 2850, en: { label: "Underfloor heating" } }, // [SITE]
    { id: "radiatoren",      label: "Radiatoren",      img: "verwarming-radiator", prijs: 0, en: { label: "Radiators" } },              // prijs staat bij radiatorPlek
    { id: "warmtepomp",      label: "Warmtepomp",      img: "verwarming-pomp",     prijs: 2400, markt: true, en: { label: "Heat pump" } }, // [MARKT] single-split lucht-lucht 1.600-3.200 geplaatst (werkspot.nl)
  ],
  radiatorPlek: [ // [SITE]
    { id: "links",  label: "Links",  prijs: 1450, en: { label: "Left" } },
    { id: "rechts", label: "Rechts", prijs: 1450, en: { label: "Right" } },
    { id: "beide",  label: "Beide",  prijs: 2500, en: { label: "Both" } },
  ],
  insideVerlichting: [ // 60-100 per inbouwspot geplaatst (werkspot.nl), dus 80 per spot
    { id: "geen",        label: "Geen spots",       img: "verlichting-geen",       prijs: 0, en: { label: "No spotlights" } },
    { id: "bright-spot", label: "2 grote spots",    img: "verlichting-brightspot", prijs: 160, markt: true, en: { label: "2 large spots" } }, // [MARKT] 2 x 80
    { id: "spots",       label: "6 led-spots",      img: "verlichting-spots",      prijs: 480, markt: true, en: { label: "6 LED spots" } }, // [MARKT] 6 x 80
    { id: "dimbaar",     label: "Dimbare spots",    img: "verlichting-dimbaar",    prijs: 370, markt: true, en: { label: "Dimmable spots" } }, // [MARKT] 4 x 80 plus de eigen dimmerprijs van 50
  ],
  opties: [ // losse extra's die je vrij kunt combineren
    { id: "stuc", deel: "binnen", label: "Wanden en plafond gestuct", uitleg: "Klaar om te sausen", kort: "Stucwerk binnen", perM2Nacalculatie: 25, en: { label: "Plastered walls and ceiling", uitleg: "Ready to paint", kort: "Interior plastering" } }, // [SITE] € 25 per m² op nacalculatie, niet in het totaal
  ],
};
