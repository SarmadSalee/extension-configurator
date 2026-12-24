<?php
/**
 * Plugin Name: Equipe offerteaanvragen
 * Description: Ontvangt offerteaanvragen van de aanbouw-configurator (v3), mailt ze naar kantoor en stuurt de klant een bevestiging.
 * Version: 1.0.0
 * Requires PHP: 7.4
 */
if (!defined('ABSPATH')) exit;

const EQUIPE_OFFERTE_NAAR = 'info@equipebouw.nl';   // hier komen de aanvragen binnen
const EQUIPE_OFFERTE_HOSTS = ['equipe-aanbouw.com', 'www.equipe-aanbouw.com', 'sarmadsalee.github.io']; // sites waar de configurator mag staan
const EQUIPE_OFFERTE_MAX = 5;                       // aanvragen per uur per bezoeker

add_action('rest_api_init', function () {
    register_rest_route('equipe/v1', '/offerte', [
        'methods' => 'POST', 'callback' => 'equipe_offerte_ontvang', 'permission_callback' => '__return_true',
    ]);
});

// Platte tekst van één regel; webadressen eruit, zodat de bevestiging niet voor spam te gebruiken is
function equipe_offerte_tekst($v, $max = 200) {
    $v = is_scalar($v) ? sanitize_text_field((string) $v) : '';
    $v = preg_replace('~(https?://|www\.)\S*~i', '', $v);
    return trim(mb_substr($v, 0, $max));
}
function equipe_offerte_euro($v) { return "\u{20AC} " . number_format((float) $v, 0, ',', '.'); }

function equipe_offerte_ontvang($request) {
    $d = $request->get_json_params();
    if (!is_array($d)) return new WP_Error('leeg', 'Geen geldige aanvraag', ['status' => 400]);
    if (!empty($d['website'])) return ['ok' => true]; // verborgen veld: alleen robots vullen dit in

    $k = [];
    foreach (['naam', 'telefoon', 'straat', 'postcode', 'plaats'] as $veld) {
        $k[$veld] = equipe_offerte_tekst($d[$veld] ?? '');
        if ($k[$veld] === '') return new WP_Error('veld', "Veld ontbreekt: $veld", ['status' => 400]);
    }
    $email = sanitize_email(is_string($d['email'] ?? null) ? $d['email'] : '');
    if (!is_email($email)) return new WP_Error('email', 'Ongeldig e-mailadres', ['status' => 400]);
    if (empty($d['regels']) || !is_array($d['regels']) || count($d['regels']) > 60) return new WP_Error('regels', 'Ontwerp ontbreekt', ['status' => 400]);

    $sleutel = 'equipe_off_' . md5($_SERVER['REMOTE_ADDR'] ?? '');
    $aantal = (int) get_transient($sleutel);
    if ($aantal >= EQUIPE_OFFERTE_MAX) return new WP_Error('druk', 'Te veel aanvragen', ['status' => 429]);
    set_transient($sleutel, $aantal + 1, HOUR_IN_SECONDS);

    $link = is_string($d['link'] ?? null) ? esc_url_raw($d['link'], ['https']) : '';
    if (!in_array(wp_parse_url($link, PHP_URL_HOST), EQUIPE_OFFERTE_HOSTS, true)) $link = '';

    $koppen = ['buiten' => 'BUITEN', 'binnen' => 'BINNEN', 'project' => 'MONTAGE EN PROJECT'];
    $ontwerp = '';
    foreach ($koppen as $deel => $kop) {
        $ontwerp .= "\n$kop\n";
        foreach ($d['regels'] as $r) {
            if (!is_array($r) || ($r['deel'] ?? '') !== $deel) continue;
            $prijs = equipe_offerte_tekst($r['toelichting'] ?? '') ?: (!isset($r['bedrag']) ? 'volgt in offerte' : ($r['bedrag'] ? equipe_offerte_euro($r['bedrag']) : 'inbegrepen'));
            $ontwerp .= '- ' . equipe_offerte_tekst($r['omschrijving'] ?? '') . ": $prijs\n";
        }
    }
    $ontwerp .= "\nTOTAAL: " . equipe_offerte_euro($d['totaal'] ?? 0) . " (zonder de posten die nog volgen)\n";
    if ($link) $ontwerp .= "\nOntwerp openen: $link\n";

    $opm = is_string($d['opmerkingen'] ?? null) ? mb_substr(sanitize_textarea_field($d['opmerkingen']), 0, 2000) : '';
    $kantoor = "Nieuwe offerteaanvraag via de configurator\n\nNaam: {$k['naam']}\nE-mail: $email\nTelefoon: {$k['telefoon']}\nAdres: {$k['straat']}, {$k['postcode']} {$k['plaats']}\n"
        . 'Bezoek showroom: ' . (!empty($d['showroom']) ? 'ja' : 'nee') . "\nTaal: " . (($d['taal'] ?? '') === 'en' ? 'Engels' : 'Nederlands') . "\nOpmerkingen: " . ($opm ?: '-') . "\n$ontwerp";
    if (!wp_mail(EQUIPE_OFFERTE_NAAR, "Offerteaanvraag: {$k['naam']}, {$k['plaats']}", $kantoor, ["Reply-To: $email"]))
        return new WP_Error('mail', 'Versturen mislukt', ['status' => 500]);

    // De aanvraag is binnen; een mislukte bevestiging mag de klant geen foutmelding geven
    if (($d['taal'] ?? '') === 'en') wp_mail($email, 'We have received your quote request', "Dear {$k['naam']},\n\nThank you for your request. We will contact you with a tailored quote. Below is your design (item names are in Dutch).\n$ontwerp\nKind regards,\nEquipe Aanbouw", ['Reply-To: ' . EQUIPE_OFFERTE_NAAR]);
    else wp_mail($email, 'We hebben je offerteaanvraag ontvangen', "Beste {$k['naam']},\n\nBedankt voor je aanvraag. We nemen contact met je op voor een offerte op maat. Hieronder staat je ontwerp.\n$ontwerp\nMet vriendelijke groet,\nEquipe Aanbouw", ['Reply-To: ' . EQUIPE_OFFERTE_NAAR]);
    return ['ok' => true];
}
