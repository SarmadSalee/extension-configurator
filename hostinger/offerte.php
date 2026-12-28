<?php
/* Ontvangt offerteaanvragen van de aanbouw-configurator, mailt ze naar kantoor en stuurt de klant een bevestiging.
   De instellingen en het wachtwoord staan in equipe-offerte-config.php, één map boven public_html (niet via het web te openen). */
declare(strict_types=1);
use PHPMailer\PHPMailer\PHPMailer;
require __DIR__ . '/offerte-lib/Exception.php';
require __DIR__ . '/offerte-lib/PHPMailer.php';
require __DIR__ . '/offerte-lib/SMTP.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function stop(int $status, string $fout = ''): void {
    http_response_code($status);
    echo json_encode($fout === '' ? ['ok' => true] : ['ok' => false, 'fout' => $fout]);
    exit;
}
// Platte tekst van één regel; webadressen eruit, zodat de bevestiging niet voor spam te gebruiken is
function tekst($v, int $max = 200): string {
    $v = is_scalar($v) ? mb_scrub((string) $v, 'UTF-8') : '';
    $v = preg_replace('/[\p{C}\s]+/u', ' ', strip_tags($v));
    $v = preg_replace('~(https?://|www\.)\S*~i', '', $v);
    return trim(mb_substr($v, 0, $max));
}
function euro($v): string { return '€ ' . number_format(is_numeric($v) ? (float) $v : 0, 0, ',', '.'); }
// Telt aanvragen per bezoeker; bewaart alleen een versleutelde code van het adres, geen gegevens van de aanvraag
function teVaak(int $max): bool {
    $f = sys_get_temp_dir() . '/equipe-offerte-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? ''));
    $h = @fopen($f, 'c+'); if (!$h) return false;
    flock($h, LOCK_EX);
    $t = array_filter(array_map('intval', explode(',', (string) stream_get_contents($h))), fn($x) => $x > time() - 3600);
    $vol = count($t) >= $max;
    if (!$vol) { $t[] = time(); ftruncate($h, 0); rewind($h); fwrite($h, implode(',', $t)); }
    fclose($h);
    return $vol;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') stop(405, 'Alleen POST');
$host = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));
$herkomst = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($herkomst !== '' && strtolower((string) parse_url($herkomst, PHP_URL_HOST)) !== $host) stop(403, 'Onbekende herkomst');

$ruw = (string) file_get_contents('php://input', false, null, 0, 100001);
$d = strlen($ruw) <= 100000 ? json_decode($ruw, true) : null;
if (!is_array($d)) stop(400, 'Geen geldige aanvraag');
if (!empty($d['website'])) stop(200); // verborgen veld: alleen robots vullen dit in

$k = [];
foreach (['naam', 'telefoon', 'straat', 'postcode', 'plaats'] as $veld) {
    $k[$veld] = tekst($d[$veld] ?? '');
    if ($k[$veld] === '') stop(400, "Veld ontbreekt: $veld");
}
$email = is_string($d['email'] ?? null) ? trim($d['email']) : '';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) stop(400, 'Ongeldig e-mailadres');
if (empty($d['regels']) || !is_array($d['regels']) || count($d['regels']) > 60) stop(400, 'Ontwerp ontbreekt');

$bestand = dirname(__DIR__) . '/equipe-offerte-config.php';
$cfg = is_file($bestand) ? require $bestand : null;
if (!is_array($cfg)) { error_log('offerte.php: equipe-offerte-config.php ontbreekt boven public_html'); stop(500, 'Niet ingesteld'); }
if (teVaak((int) ($cfg['max_per_uur'] ?? 5))) stop(429, 'Te veel aanvragen');

$link = is_string($d['link'] ?? null) && strlen($d['link']) < 6000 && !preg_match('/\s/', $d['link']) ? $d['link'] : '';
if (parse_url($link, PHP_URL_SCHEME) !== 'https' || strtolower((string) parse_url($link, PHP_URL_HOST)) !== $host) $link = '';

$ontwerp = '';
foreach (['buiten' => 'BUITEN', 'binnen' => 'BINNEN', 'project' => 'MONTAGE EN PROJECT'] as $deel => $kop) {
    $ontwerp .= "\n$kop\n";
    foreach ($d['regels'] as $r) {
        if (!is_array($r) || ($r['deel'] ?? '') !== $deel) continue;
        $prijs = tekst($r['toelichting'] ?? '') ?: (!isset($r['bedrag']) ? 'volgt in offerte' : ($r['bedrag'] ? euro($r['bedrag']) : 'inbegrepen'));
        $ontwerp .= '- ' . tekst($r['omschrijving'] ?? '') . ": $prijs\n";
    }
}
$ontwerp .= "\nTOTAAL: " . euro($d['totaal'] ?? 0) . " (zonder de posten die nog volgen)\n";
if ($link) $ontwerp .= "\nOntwerp openen: $link\n";

$engels = ($d['taal'] ?? '') === 'en';
$opm = is_string($d['opmerkingen'] ?? null) ? trim(mb_substr(mb_scrub($d['opmerkingen'], 'UTF-8'), 0, 2000)) : '';
$kantoor = "Nieuwe offerteaanvraag via de configurator\n\nNaam: {$k['naam']}\nE-mail: $email\nTelefoon: {$k['telefoon']}\nAdres: {$k['straat']}, {$k['postcode']} {$k['plaats']}\n"
    . 'Bezoek showroom: ' . (!empty($d['showroom']) ? 'ja' : 'nee') . "\nTaal: " . ($engels ? 'Engels' : 'Nederlands') . "\nOpmerkingen: " . ($opm ?: '-') . "\n$ontwerp";

function verstuur(array $cfg, string $naar, string $antwoordNaar, string $onderwerp, string $inhoud): void {
    $m = new PHPMailer(true);
    $m->isSMTP();
    $m->Host = $cfg['smtp_host']; $m->Port = (int) $cfg['smtp_poort']; $m->SMTPAuth = $cfg['smtp_gebruiker'] !== '';
    $m->Username = $cfg['smtp_gebruiker']; $m->Password = $cfg['smtp_wachtwoord'];
    $m->SMTPSecure = $cfg['smtp_beveiliging']; $m->SMTPAutoTLS = $cfg['smtp_beveiliging'] !== ''; $m->Timeout = 15;
    $m->CharSet = PHPMailer::CHARSET_UTF8;
    $m->setFrom($cfg['afzender'], $cfg['afzender_naam']);
    $m->addAddress($naar); $m->addReplyTo($antwoordNaar);
    $m->Subject = $onderwerp; $m->Body = $inhoud;
    $m->send();
}

try { verstuur($cfg, $cfg['naar'], $email, "Offerteaanvraag: {$k['naam']}, {$k['plaats']}", $kantoor); }
catch (Throwable $e) { error_log('offerte.php, mail naar kantoor: ' . $e->getMessage()); stop(502, 'Versturen mislukt'); }

// De aanvraag is binnen; een mislukte bevestiging mag de klant geen foutmelding geven
try {
    if ($engels) verstuur($cfg, $email, $cfg['naar'], 'We have received your quote request', "Dear {$k['naam']},\n\nThank you for your request. We will contact you with a tailored quote. Below is your design (item names are in Dutch).\n$ontwerp\nKind regards,\n{$cfg['afzender_naam']}");
    else verstuur($cfg, $email, $cfg['naar'], 'We hebben je offerteaanvraag ontvangen', "Beste {$k['naam']},\n\nBedankt voor je aanvraag. We nemen contact met je op voor een offerte op maat. Hieronder staat je ontwerp.\n$ontwerp\nMet vriendelijke groet,\n{$cfg['afzender_naam']}");
} catch (Throwable $e) { error_log('offerte.php, bevestiging: ' . $e->getMessage()); }
stop(200);
