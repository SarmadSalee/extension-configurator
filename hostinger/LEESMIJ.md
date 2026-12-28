# Configurator op Hostinger zetten

Nodig: Hostinger Premium Web Hosting (PHP 8), het domein gekoppeld, SSL aan en een mailbox `offerte@<nieuw domein>`.

1. hPanel > E-mails: maak de mailbox `offerte@<nieuw domein>`. Controleer dat SPF en DKIM voor het domein op groen staan.
2. hPanel > Bestandsbeheer: maak `public_html` leeg, upload `public_html.zip` en pak hem daar uit. `index.html` moet direct in `public_html` staan.
3. Zet `equipe-offerte-config.php` één map boven `public_html` en vul dáár het domein en het wachtwoord van de mailbox in.
   Vul het wachtwoord niet in deze projectmap in.
4. Zet SSL aan en open https://<nieuw domein>/.
5. Spreek een moment af met de klant en stuur één testaanvraag. Controleer beide mails: de aanvraag in info@equipebouw.nl en de bevestiging.
   Kijk ook in de map met ongewenste e-mail.
6. Privacypagina online? Vul in `config.js` `privacyUrl` in. Dan verschijnt de cookiemelding en kunnen chat en tracking aan.
7. Vraag de leveranciers van de chat en Sitelead of het nieuwe domein nog moet worden toegestaan.

Gaat versturen mis, dan staat de reden in het PHP-foutenlogboek van Hostinger (regels met `offerte.php`).
De WordPress-plugin in `server/` is op het nieuwe domein niet nodig.

`offerte-lib/` is PHPMailer 7.5.0 (LGPL 2.1), ongewijzigd.
