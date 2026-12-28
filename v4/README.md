# Aanbouw-configurator v4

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

**Prijzen:** `[SITE]` = prijs van de huidige site, nagelopen op 28-12-2026. `[OFFERTE]` = staat niet op de huidige site; de klant ziet
"volgt in offerte" en het bedrag zit niet in het totaal. Prijs bekend? Vervang `opAanvraag: true` door bijvoorbeeld `prijs: 1200`.
`[CONTROLEER]` = nog te bevestigen.

**Keuzes:** elke groep (verwarming, stopcontact, lichtpunt, overhang enzovoort) is één keuze, zodat niets dubbel wordt
berekend. Wat bij een ontwerp niet kan, zoals een groendak op een glazen dak, wordt verborgen en niet gerekend
(functie `nvt` in `app.js`). Links en rechts zijn buiten gezien vanuit de tuin; radiator en
lichtpunt van binnenuit, met het gezicht naar de tuin. Oude links van v3 worden omgerekend.

**Offerteaanvragen en livegang:** zie `../hostinger/LEESMIJ.md`. Op het eigen domein stuurt `offerte.php` de aanvraag; op github.io en
vercel.app draait geen PHP en krijgt de klant een knop om de aanvraag zelf te mailen.

**Chat, tracking en cookiemelding** blijven uit zolang `privacyUrl` leeg is. Vul het adres van de privacypagina in en ze gaan aan; de chat en
tracking laden daarna pas als de bezoeker toestemming geeft.

**Lichtstraat:** elk deel is 0,80 m breed en rondom blijft 0,50 m dak vrij (`lichtstraat` in `config.js`, voorstel van 28-12-2026).

| Breedte vanaf | Lessenaar | Zadeldak |
|---|---|---|
| 2,00 m | 1 deel | past niet |
| 2,60 m | 2 delen | 4 delen |
| 3,40 m | 3 delen | 6 delen |
| 4,20 m | 4 delen | 8 delen |

Ondieper dan 1,50 m: geen lichtstraat.

**Nog te beslissen:** alle `[OFFERTE]`-prijzen, vervoer, afwijkende hoogte en wit stucwerk (`[CONTROLEER]`).

**Maten:** 2,00 x 1,00 m tot 7,50 x 4,00 m; daarboven neemt de klant contact op. De foto beweegt bij breedte en hoogte een beetje mee, als indruk. Diepte zie je in de maten en de prijs.

**360°:** sleep om te draaien, scroll of knijp om te zoomen. Het model volgt de echte breedte, diepte en hoogte en alle
zichtbare keuzes. Het huis en de tuin zijn een impressie. Een link die je in 360° deelt, opent ook in 360°.
Een nieuw product in `config.js` heeft ook een materiaal nodig in `rond.js` (`GEVEL`, `METAAL` of `OVERHANG`)
en een nieuwe gevel ook fotolagen in `images/scene/` (`gevel-<naam>-<avond|dag>-<lamp|kaal>.webp`).

**Binnenkant:** de knop **Binnenkant** staat altijd in de werkbalk. In de fotoweergave toont die een
interieurafbeelding met de gekozen vloer, verwarming en verlichting, en gipsplaten zolang stucwerk niet is gekozen; in 360° gaat de camera de aanbouw in
en zie je dezelfde keuzes in 3D. Nogmaals klikken gaat terug naar de buitenkant.

**Uitleg:** de knop **Uitleg** in de werkbalk opent een kort overzicht voor de klant: wat elke weergave doet
en hoe je de foto, 360°, Binnenkant, Dag/Avond, Afmetingen, Volledig scherm en Offerte gebruikt. De tekst volgt de taalkeuze.