<?php
/**
 * Elios — Scraper de Psicólogos (encontreumasaida.pt)
 *
 * Fonte: encontreumasaida.pt (parceria OPP)
 * Todos os psicólogos são retornados num único GET request como array JS.
 * Inclui lat/lng, nome, cédula, morada, telefone, website.
 *
 * Cron: 0 5 * * 3  (quarta-feira às 5h)
 * php scraper/psicologos_encontreumasaida.php
 *
 * Output: data/psicologos.json
 */

// ── Configuration ──────────────────────────────────────────────────────
$sourceUrl   = 'https://encontreumasaida.pt/wp-content/themes/encontre-saida/markerMap.php';
$outputFile  = __DIR__ . '/../data/psicologos.json';
$logFile     = __DIR__ . '/psicologos.log';
$emailTo     = 'mteixeira88013@gmail.com';
$emailFrom   = 'scraper@elios.pt';

// ── Helpers ────────────────────────────────────────────────────────────
function logMsg($file, $msg) {
    file_put_contents($file, '[' . date('Y-m-d H:i:s') . '] ' . $msg . PHP_EOL, FILE_APPEND);
}

function slugify($text) {
    $map = [
        'à'=>'a','á'=>'a','â'=>'a','ã'=>'a','è'=>'e','é'=>'e','ê'=>'e',
        'ì'=>'i','í'=>'i','î'=>'i','ò'=>'o','ó'=>'o','ô'=>'o','õ'=>'o',
        'ù'=>'u','ú'=>'u','û'=>'u','ü'=>'u','ç'=>'c','ñ'=>'n',
        'À'=>'a','Á'=>'a','Â'=>'a','Ã'=>'a','È'=>'e','É'=>'e','Ê'=>'e',
        'Ì'=>'i','Í'=>'i','Î'=>'i','Ò'=>'o','Ó'=>'o','Ô'=>'o','Õ'=>'o',
        'Ù'=>'u','Ú'=>'u','Û'=>'u','Ü'=>'u','Ç'=>'c','Ñ'=>'n',
    ];
    $text = strtr($text, $map);
    $text = mb_strtolower($text, 'UTF-8');
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    $text = trim($text, '-');
    return preg_replace('/-+/', '-', $text);
}

function extractDistrito($codigoPostal) {
    $cp4 = (int) substr(trim($codigoPostal), 0, 4);
    if ($cp4 >= 3800 && $cp4 <= 3880) return 'Aveiro';
    if ($cp4 >= 3700 && $cp4 <= 3740) return 'Aveiro';
    if ($cp4 >= 7800 && $cp4 <= 7885) return 'Beja';
    if ($cp4 >= 4700 && $cp4 <= 4990) return 'Braga';
    if ($cp4 >= 5300 && $cp4 <= 5385) return 'Bragança';
    if ($cp4 >= 6000 && $cp4 <= 6360) return 'Castelo Branco';
    if ($cp4 >= 3000 && $cp4 <= 3360) return 'Coimbra';
    if ($cp4 >= 7000 && $cp4 <= 7350) return 'Évora';
    if ($cp4 >= 8000 && $cp4 <= 8950) return 'Faro';
    if ($cp4 >= 6300 && $cp4 <= 6400) return 'Guarda';
    if ($cp4 >= 2400 && $cp4 <= 2530) return 'Leiria';
    if ($cp4 >= 1000 && $cp4 <= 2799) return 'Lisboa';
    if ($cp4 >= 7300 && $cp4 <= 7430) return 'Portalegre';
    if ($cp4 >= 4000 && $cp4 <= 4695) return 'Porto';
    if ($cp4 >= 2000 && $cp4 <= 2354) return 'Santarém';
    if ($cp4 >= 2800 && $cp4 <= 2999) return 'Setúbal';
    if ($cp4 >= 4900 && $cp4 <= 4990) return 'Viana do Castelo';
    if ($cp4 >= 5000 && $cp4 <= 5210) return 'Vila Real';
    if ($cp4 >= 3400 && $cp4 <= 3680) return 'Viseu';
    if ($cp4 >= 9000 && $cp4 <= 9135) return 'Ilha da Madeira';
    if ($cp4 >= 9400 && $cp4 <= 9485) return 'Ilha de Porto Santo';
    if ($cp4 >= 9500 && $cp4 <= 9980) return 'Açores';
    if ($cp4 >= 4400 && $cp4 <= 4599) return 'Porto';
    if ($cp4 >= 4600 && $cp4 <= 4699) return 'Porto';
    if ($cp4 >= 4800 && $cp4 <= 4899) return 'Braga';
    if ($cp4 >= 4300 && $cp4 <= 4399) return 'Porto';
    if ($cp4 >= 4200 && $cp4 <= 4299) return 'Porto';
    if ($cp4 >= 4100 && $cp4 <= 4199) return 'Porto';
    return '';
}

// ── Step 1: Fetch data ─────────────────────────────────────────────────
logMsg($logFile, 'Starting psicólogos scraper');

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL            => $sourceUrl,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 120,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS      => 3,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_USERAGENT      => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    CURLOPT_HTTPHEADER     => [
        'Accept: text/html,application/xhtml+xml',
        'Accept-Language: pt-PT,pt;q=0.9,en;q=0.8',
    ],
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($response === false || $httpCode !== 200) {
    $errorMsg = "Fetch failed. HTTP {$httpCode}. cURL: {$curlError}";
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Psicólogos FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, 'Fetched ' . strlen($response) . ' bytes');

// ── Step 2: Parse the markersOnMap JS array ────────────────────────────
// Use strpos instead of regex — the array is ~5000+ entries and exceeds PCRE backtracking limit
$startMarker = 'markersOnMap = [';
$startPos = strpos($response, $startMarker);
if ($startPos === false) {
    $errorMsg = 'Could not find markersOnMap array in response';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Psicólogos FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}
$startPos += strlen($startMarker);
$endPos = strpos($response, '];', $startPos);
if ($endPos === false) {
    $errorMsg = 'Could not find end of markersOnMap array';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    exit(1);
}
$jsData = substr($response, $startPos, $endPos - $startPos);

// Extract individual entries using regex
// Pattern: { placeName: '...', placeDesc: '...', LatLng: [{lat: X, lng: Y}] }
preg_match_all("/\{\s*placeName:\s*'(.*?)',\s*placeDesc:\s*'(.*?)',\s*LatLng:\s*\[\{lat:\s*([\d.\-]+),\s*lng:\s*([\d.\-]+)\}\]\s*\}/s", $jsData, $entries, PREG_SET_ORDER);

if (empty($entries)) {
    $errorMsg = 'No entries parsed from markersOnMap';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    exit(1);
}

logMsg($logFile, 'Raw entries found: ' . count($entries));

// ── Step 3: Parse each entry ───────────────────────────────────────────
$profissionais = [];
$id = 1;
$skipped = 0;

foreach ($entries as $entry) {
    $placeName = $entry[1];
    $placeDesc = $entry[2];
    $lat = (float) $entry[3];
    $lng = (float) $entry[4];

    // Parse nome from placeName
    $nome = '';
    if (preg_match('/class="line0">(.*?)<\/span>/', $placeName, $m)) {
        $nome = html_entity_decode(trim($m[1]), ENT_QUOTES, 'UTF-8');
    }

    if (empty($nome) || strlen($nome) < 3) {
        $skipped++;
        continue;
    }

    // Parse cédula
    $cedula = '';
    if (preg_match('/dula:<\/span><span class="line3">(\d+)<\/span>/', $placeDesc, $m)) {
        $cedula = $m[1];
    }

    // Parse morada
    $morada = '';
    if (preg_match('/Morada:<\/span><span class="line3">(.*?)<\/span>/', $placeDesc, $m)) {
        $morada = html_entity_decode(trim($m[1]), ENT_QUOTES, 'UTF-8');
    }

    // Parse código postal + cidade
    $codigoPostal = '';
    $localidade = '';
    if (preg_match('/<span class="line4">(.*?)<\/span>/', $placeDesc, $m)) {
        $postalLine = html_entity_decode(trim($m[1]), ENT_QUOTES, 'UTF-8');
        if (preg_match('/^(\d{4}-\d{3})\s+(.+?)(?:,\s*(.+))?$/', $postalLine, $pm)) {
            $codigoPostal = $pm[1];
            $localidade = trim($pm[3] ?? $pm[2]);
        } elseif (preg_match('/^(\d{4}-\d{3})\s+(.+)$/', $postalLine, $pm)) {
            $codigoPostal = $pm[1];
            $localidade = trim($pm[2]);
        }
    }

    // Parse website
    $website = '';
    if (preg_match('/href="([^"]+)"/', $placeDesc, $m)) {
        $website = $m[1];
    }

    // Parse telefone
    $telefone = '';
    if (preg_match('/Telefone:<\/span><span class="line6">(.*?)<\/span>/', $placeDesc, $m)) {
        $telefone = preg_replace('/\s+/', '', trim($m[1]));
    }

    $distrito = extractDistrito($codigoPostal);

    // Filter out entries outside Portugal
    // Continental: lat 36.9-42.2, lng -9.6 to -6.1
    // Açores: lat 36.9-39.8, lng -31.5 to -24.5
    // Madeira: lat 32.0-33.5, lng -17.5 to -15.8
    $inPortugal = ($lat >= 36.9 && $lat <= 42.2 && $lng >= -9.6 && $lng <= -6.1)
               || ($lat >= 36.9 && $lat <= 39.8 && $lng >= -31.5 && $lng <= -24.5)
               || ($lat >= 32.0 && $lat <= 33.5 && $lng >= -17.5 && $lng <= -15.8);
    if (!$inPortugal) {
        $skipped++;
        continue;
    }

    $profissionais[] = [
        'id'            => $id,
        'nome'          => $nome,
        'slug'          => slugify($nome),
        'morada'        => $morada,
        'codigo_postal' => $codigoPostal,
        'localidade'    => $localidade,
        'distrito'      => $distrito,
        'telefone'      => $telefone,
        'telemovel'     => '',
        'email'         => '',
        'website'       => $website,
        'cedula'        => $cedula,
        'estado'        => 'Ativo',
        'tipologia'     => 'Psicólogo',
        'lat'           => $lat,
        'lng'           => $lng,
    ];
    $id++;
}

logMsg($logFile, "Parsed: " . count($profissionais) . " psicólogos, skipped: {$skipped}");

// ── Step 4: Deduplicate by cedula ──────────────────────────────────────
$seen = [];
$unique = [];
foreach ($profissionais as $p) {
    $key = $p['cedula'] ?: $p['nome'];
    if (isset($seen[$key])) continue;
    $seen[$key] = true;
    $unique[] = $p;
}

// Re-number IDs
foreach ($unique as $i => &$p) {
    $p['id'] = $i + 1;
}
unset($p);

logMsg($logFile, "After dedup: " . count($unique));

// ── Step 5: Write JSON ─────────────────────────────────────────────────
$output = [
    'ultima_atualizacao' => date('Y-m-d'),
    'fonte'              => 'Encontre Uma Saída (OPP)',
    'total'              => count($unique),
    'profissionais'      => $unique,
];

if (file_exists($outputFile)) {
    $backupFile = $outputFile . '.bak.' . date('Ymd');
    copy($outputFile, $backupFile);
    logMsg($logFile, 'Backup: ' . basename($backupFile));
}

$json = json_encode($output, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$written = file_put_contents($outputFile, $json);

if ($written === false) {
    $errorMsg = 'Could not write output file';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Psicólogos FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, "Success: {$output['total']} psicólogos written");
echo "Done: {$output['total']} psicólogos\n";

// Stats
$distritos = [];
foreach ($unique as $p) {
    $d = $p['distrito'] ?: 'Desconhecido';
    $distritos[$d] = ($distritos[$d] ?? 0) + 1;
}
arsort($distritos);
echo "\nPor distrito:\n";
foreach ($distritos as $d => $c) {
    echo "  {$d}: {$c}\n";
}

// Email summary
$subject = '[Elios] Scraper Psicólogos — ' . $output['total'] . ' (' . date('d/m/Y') . ')';
$body = "Scraper de psicólogos executado com sucesso.\n\n";
$body .= "Data: " . date('d/m/Y H:i:s') . "\n";
$body .= "Total: " . $output['total'] . "\n";
$body .= "Ignorados: {$skipped}\n\n";
$body .= "Por distrito:\n";
foreach ($distritos as $d => $c) {
    $body .= "  {$d}: {$c}\n";
}
$headers = "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n";
@mail($emailTo, $subject, $body, $headers);
