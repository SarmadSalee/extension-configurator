# Aanbouw-configurator v3

Open `index.html` met een dubbelklik. De pagina werkt zonder internet, installatie of webserver.
Alleen "Afbeelding downloaden" en een deelbare link hebben een website of lokale server nodig
(`python -m http.server 8000`, daarna http://localhost:8000).

| Bestand | Inhoud |
|---|---|
| `config.js` | Producten, prijzen, maten en het adres voor offertes (`offerteUrl`) |
| `index.html`, `style.css` | Opbouw en vormgeving |
| `app.js` | Keuzes, prijs, fotovoorbeeld, delen, offerte |
| `rond.js` | 360°-weergave in 3D; wordt pas geladen na een klik op **360°** |
| `vendor/` | Lettertype en three.js (MIT) |
| `images/scene/` | Fotolagen (avond en dag) |
| `images/cards/` | Foto's op de keuzekaarten |

**Taal:** Schakel tussen Nederlands en Engels met de taal-knoppen rechtsboven.

**Prijzen:** in `config.js` staat bij elke groep waar de prijs vandaan komt:
`[SITE]` = overgenomen van de huidige site op 24-12-2026, `[MARKT]` = gemiddelde
uit Nederlandse prijsgidsen omdat de huidige site dit niet heeft (de klant ziet "ca."), `[OFFERTE]` = volgt in de offerte, `[CONTROLEER]` = bewust anders dan de huidige site.
Een keuze met `opAanvraag: true` telt niet mee in het totaal; de klant ziet dan "volgt in offerte" en bij de prijs hoeveel
posten nog openstaan. Prijs bekend? Vervang `opAanvraag: true` door bijvoorbeeld `prijs: 1200`.

**Keuzes:** elke groep (verwarming, stopcontact, lichtpunt, overhang enzovoort) is één keuze, zodat niets dubbel wordt
berekend. Wat bij een ontwerp niet kan, zoals een groendak op een glazen dak, wordt verborgen en niet gerekend
(functie `nvt` in `app.js`). Links en rechts zijn gezien vanuit de tuin.

**Offerteaanvragen laten binnenkomen**
1. WordPress van equipe-aanbouw.com: Plugins > Nieuwe plugin > Plugin uploaden > `server/equipe-offerte.zip` > activeren.
   De aanvragen gaan naar `EQUIPE_OFFERTE_NAAR` boven in het pluginbestand; de klant krijgt een bevestiging.
   Zet het adres van de configurator zo nodig in `EQUIPE_OFFERTE_HOSTS`, anders ontbreekt de link naar het ontwerp in de mail.
2. Zet in `config.js`: `offerteUrl: "https://equipe-aanbouw.com/wp-json/equipe/v1/offerte"`.
3. Stuur één echte aanvraag en controleer beide mails.
Zolang `offerteUrl` leeg is of versturen mislukt, kan de klant de aanvraag zelf mailen naar `offerteEmail`.

**Chat en tracking:** `extraScripts` laadt pas nadat de bezoeker toestemming geeft. De keuze is te wijzigen via
**Cookie-instellingen** onderaan. Vul `privacyUrl` in vóór livegang. Een lege lijst schakelt de melding uit.

**Nog te beslissen:** `vervoer` (kosten per postcodegebied), de `[MARKT]`-prijzen vervangen door eigen prijzen, afwijkende hoogte en de twee `[CONTROLEER]`-prijzen.

**Maten:** de foto beweegt bij breedte en hoogte een beetje mee, als indruk. Diepte zie je in de maten en de prijs.

**360°:** sleep om te draaien, scroll of knijp om te zoomen. Het model volgt de echte breedte, diepte en hoogte en alle
zichtbare keuzes. Het huis en de tuin zijn een impressie. Een link die je in 360° deelt, opent ook in 360°.
Een nieuw product in `config.js` heeft ook een materiaal nodig in `rond.js` (`GEVEL`, `METAAL`, `OVERHANG` of `HOUT`)
en een nieuwe gevel ook fotolagen in `images/scene/` (`gevel-<naam>-<avond|dag>-<lamp|kaal>.webp`).

**Binnenkant:** de knop **Binnenkant** staat altijd in de werkbalk. In de fotoweergave toont die een
interieurafbeelding met de gekozen vloer, verwarming en verlichting; in 360° gaat de camera de aanbouw in
en zie je dezelfde keuzes in 3D. Nogmaals klikken gaat terug naar de buitenkant.

**Uitleg:** de knop **Uitleg** in de werkbalk opent een kort overzicht voor de klant: wat elke weergave doet
en hoe je de foto, 360°, Binnenkant, Dag/Avond, Afmetingen, Volledig scherm en Offerte gebruikt. De tekst volgt de taalkeuze.