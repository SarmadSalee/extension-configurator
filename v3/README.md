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

**Prijzen:** alle bedragen in `config.js` zijn voorbeeldprijzen. De configurator bevat de
toevoegingen uit de vergelijking (offerte aanvragen, volledige contactgegevens,
klantvragen, extra deur-/gevel-/dakkeuzes, groendak, overhang, verwarming,
buitenlampen en -stopcontacten).

**Offertes ontvangen:** vul `offerteUrl` in `config.js` in. De aanvraag komt daar binnen als JSON (POST).
Zolang dit leeg is, wordt er niets verzonden.

**Maten:** de foto beweegt bij breedte en hoogte een beetje mee, als indruk. Diepte zie je in de maten en de prijs.

**360°:** sleep om te draaien, scroll of knijp om te zoomen. Het model volgt de echte breedte, diepte en hoogte en alle
zichtbare keuzes. Het huis en de tuin zijn een impressie. Een link die je in 360° deelt, opent ook in 360°.
Een nieuw product in `config.js` heeft ook een materiaal nodig in `rond.js` (`GEVEL` of `HOUT`).

**Binnenkant:** de knop **Binnenkant** staat altijd in de werkbalk. In de fotoweergave toont die een
interieurafbeelding met de gekozen vloer, verwarming en verlichting; in 360° gaat de camera de aanbouw in
en zie je dezelfde keuzes in 3D. Nogmaals klikken gaat terug naar de buitenkant.

**Uitleg:** de knop **Uitleg** in de werkbalk opent een kort overzicht voor de klant: wat elke weergave doet
en hoe je de foto, 360°, Binnenkant, Dag/Avond, Afmetingen, Full Screen en Offerte gebruikt. De tekst volgt de taalkeuze.