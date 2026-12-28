<?php
/* Zet dit bestand ÉÉN MAP BOVEN public_html, dus niet in public_html zelf.
   Vul het nieuwe domein en het wachtwoord van de mailbox in. Deel dit bestand niet en zet het niet op GitHub. */
return [
    'naar'             => 'info@equipebouw.nl',      // hier komen de aanvragen binnen
    'afzender'         => 'offerte@NIEUWDOMEIN.nl',  // mailbox op het nieuwe domein (hPanel > E-mails)
    'afzender_naam'    => 'Equipe Aanbouw',
    'smtp_host'        => 'smtp.hostinger.com',
    'smtp_poort'       => 465,
    'smtp_beveiliging' => 'ssl',                     // 'ssl' bij poort 465, 'tls' bij poort 587
    'smtp_gebruiker'   => 'offerte@NIEUWDOMEIN.nl',
    'smtp_wachtwoord'  => 'WACHTWOORD-VAN-DE-MAILBOX',
    'max_per_uur'      => 5,                         // aanvragen per bezoeker
];
