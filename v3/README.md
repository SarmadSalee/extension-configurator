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
`[SITE]` = overgenomen van de huidige site, `[VOORBEELD]` = nog een voorbeeldprijs, `[CONTROLEER]` = afgeleid.
Een keuze met `opAanvraag: true` heeft nog geen prijs; de klant ziet dan "volgt in offerte".

**Keuzes:** elke groep (verwarming, stopcontact, lichtpunt, overhang enzovoort) is één keuze, zodat niets dubbel wordt
berekend. Wat bij een ontwerp niet kan, zoals een groendak op een glazen dak, wordt verborgen en niet gerekend
(functie `nvt` in `app.js`). Links en rechts zijn gezien vanuit de tuin.

**Nog in te vullen vóór livegang**
1. `offerteUrl`: het adres dat de aanvraag als JSON (POST) ontvangt. Zolang dit leeg is, wordt er niets verzonden.
   De bevestigingsmail moet de ontvangende dienst zelf versturen. Test daarna één volledige aanvraag.
2. Alle `[VOORBEELD]`-prijzen, vooral de prijs per m² bij `type`.
3. De prijs van kunststof en houten kozijnen (`materiaal`).
4. `vervoer`: de vervoerskosten per postcodegebied.
5. `extraScripts`: de scripts voor live chat en tracking. Regel eerst de cookietoestemming.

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