<?php
/**
 * Elios — Scraper de Advogados de Família (podadvogar.pt)
 *
 * Fonte: podadvogar.pt (Ordem dos Advogados — MyListing WordPress)
 * Filtra apenas advogados com especialidade "Família e Menores".
 * A API devolve listagens paginadas via GET request com nonce.
 *
 * Cron: 0 5 * * 4  (quinta-feira às 5h)
 * php scraper/advogados_podadvogar.php
 *
 * Output: data/advogados.json
 */

// ── Configuration ──────────────────────────────────────────────────────
$exploreUrl  = 'https://podadvogar.pt/explore/';
$outputFile  = __DIR__ . '/../data/advogados.json';
$logFile     = __DIR__ . '/advogados.log';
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
    if ($cp4 >= 9500 && $cp4 <= 9695) return 'Açores';
    if ($cp4 >= 9700 && $cp4 <= 9980) return 'Açores';

    // Extended ranges
    if ($cp4 >= 4400 && $cp4 <= 4599) return 'Porto';
    if ($cp4 >= 4600 && $cp4 <= 4699) return 'Porto';
    if ($cp4 >= 4800 && $cp4 <= 4899) return 'Braga';
    if ($cp4 >= 4300 && $cp4 <= 4399) return 'Porto';
    if ($cp4 >= 4200 && $cp4 <= 4299) return 'Porto';
    if ($cp4 >= 4100 && $cp4 <= 4199) return 'Porto';
    if ($cp4 >= 4000 && $cp4 <= 4099) return 'Porto';

    return '';
}

/**
 * Attempt to infer distrito from lat/lng when no código postal is available.
 * Uses approximate bounding boxes for Portuguese district capitals.
 */
function distritoFromCoords($lat, $lng) {
    if ($lat === null || $lng === null) return '';

    // Approximate district bounding boxes [minLat, maxLat, minLng, maxLng]
    $districts = [
        'Viana do Castelo' => [41.6, 42.2, -8.9, -8.0],
        'Braga'            => [41.3, 41.8, -8.6, -7.8],
        'Porto'            => [40.9, 41.4, -8.8, -7.9],
        'Vila Real'        => [41.1, 41.8, -8.1, -7.0],
        'Bragança'         => [41.2, 41.9, -7.2, -6.1],
        'Aveiro'           => [40.5, 41.1, -8.8, -8.0],
        'Viseu'            => [40.4, 41.2, -8.2, -7.3],
        'Guarda'           => [40.2, 41.0, -7.6, -6.7],
        'Coimbra'          => [39.9, 40.6, -8.9, -7.9],
        'Castelo Branco'   => [39.5, 40.4, -7.9, -6.8],
        'Leiria'           => [39.4, 40.1, -9.0, -8.2],
        'Santarém'         => [38.9, 39.7, -8.9, -8.0],
        'Lisboa'           => [38.6, 39.4, -9.5, -8.7],
        'Portalegre'       => [38.9, 39.6, -7.9, -7.0],
        'Évora'            => [38.1, 39.1, -8.4, -7.2],
        'Setúbal'          => [37.9, 38.7, -9.2, -8.2],
        'Beja'             => [37.4, 38.3, -8.4, -7.2],
        'Faro'             => [36.9, 37.5, -8.9, -7.3],
        'Ilha da Madeira'  => [32.0, 33.2, -17.5, -16.2],
        'Açores'           => [36.9, 39.8, -31.5, -24.5],
    ];

    foreach ($districts as $name => $box) {
        if ($lat >= $box[0] && $lat <= $box[1] && $lng >= $box[2] && $lng <= $box[3]) {
            return $name;
        }
    }

    return '';
}

/**
 * Perform a cURL GET request with standard headers.
 */
function curlGet($url) {
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 120,
        CURLOPT_CONNECTTIMEOUT => 15,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_USERAGENT      => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        CURLOPT_HTTPHEADER     => [
            'Accept: text/html,application/xhtml+xml,application/json',
            'Accept-Language: pt-PT,pt;q=0.9,en;q=0.8',
        ],
    ]);

    $response  = curl_exec($ch);
    $httpCode  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    return ['body' => $response, 'http_code' => $httpCode, 'error' => $curlError];
}

// ── Step 1: Fetch explore page to get nonce ──────────────────────────────
logMsg($logFile, 'Starting advogados scraper');

$result = curlGet($exploreUrl);

if ($result['body'] === false || $result['http_code'] !== 200) {
    $errorMsg = "Failed to fetch explore page. HTTP {$result['http_code']}. cURL: {$result['error']}";
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Advogados FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, 'Explore page fetched: ' . strlen($result['body']) . ' bytes');

// Extract nonce from page
$nonce = '';
if (preg_match('/"ajax_nonce"\s*:\s*"([a-f0-9]+)"/', $result['body'], $m)) {
    $nonce = $m[1];
}

if (empty($nonce)) {
    $errorMsg = 'Could not extract ajax_nonce from explore page';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Advogados FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, "Nonce extracted: {$nonce}");

// ── Step 2: Fetch all pages ──────────────────────────────────────────────
$allHtml   = '';
$page      = 0;
$maxPages  = 1; // Will be updated after first request
$totalFound = 0;

while ($page < $maxPages) {
    $params = http_build_query([
        'mylisting-ajax' => 1,
        'action'         => 'get_listings',
        'security'       => $nonce,
        'listing_type'   => 'advogados',
        'listing_wrap'   => 'col-md-12 grid-item',
        'form_data[page]'              => $page,
        'form_data[sort]'              => 'latest',
        'form_data[proximity]'         => 10,
        'form_data[search_location]'   => '',
        'form_data[lat]'               => 'false',
        'form_data[lng]'               => 'false',
        'form_data[category]'          => '',
        'form_data[region]'            => '',
        'form_data[conselho-regional]' => '',
        'form_data[idiomas]'           => '',
        'form_data[title]'             => '',
        'form_data[search_keywords]'   => '',
    ]);

    $apiUrl = 'https://podadvogar.pt/?' . $params;
    $result = curlGet($apiUrl);

    if ($result['body'] === false || $result['http_code'] !== 200) {
        $errorMsg = "Failed to fetch page {$page}. HTTP {$result['http_code']}. cURL: {$result['error']}";
        logMsg($logFile, 'ERROR: ' . $errorMsg);
        // Continue with what we have
        break;
    }

    $json = json_decode($result['body'], true);

    if ($json === null) {
        $errorMsg = "Invalid JSON response on page {$page}";
        logMsg($logFile, 'ERROR: ' . $errorMsg);
        break;
    }

    if ($page === 0) {
        $maxPages  = (int) ($json['max_num_pages'] ?? 1);
        $totalFound = (int) ($json['found_posts'] ?? 0);
        logMsg($logFile, "Total listings: {$totalFound}, pages: {$maxPages}");
    }

    $pageHtml = $json['html'] ?? '';
    $allHtml .= $pageHtml;

    logMsg($logFile, "Page {$page} fetched: " . strlen($pageHtml) . " bytes");

    $page++;

    // Sleep between requests to be polite
    if ($page < $maxPages) {
        sleep(2);
    }
}

if (empty($allHtml)) {
    $errorMsg = 'No HTML content fetched from API';
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Advogados FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

// ── Step 3: Parse listings from HTML ─────────────────────────────────────
$blocks = explode('lf-item-container', $allHtml);
array_shift($blocks); // Remove content before first listing

logMsg($logFile, 'Raw listing blocks: ' . count($blocks));

$rawListings = [];

foreach ($blocks as $block) {
    // ─── Name ───
    $nome = '';
    if (preg_match('/listing-preview-title[^>]*>\s*(.*?)\s*<\/h4/s', $block, $m)) {
        $nome = strip_tags(html_entity_decode(trim($m[1]), ENT_QUOTES, 'UTF-8'));
        $nome = preg_replace('/\s{2,}/', ' ', trim($nome)); // collapse extra whitespace
    }
    if (empty($nome) || strlen($nome) < 3) continue;

    // ─── Profile URL ───
    $profileUrl = '';
    if (preg_match('/href="(https?:\/\/podadvogar\.pt\/adv\/[^"]+)"/', $block, $m)) {
        $profileUrl = $m[1];
    }

    // ─── Listing ID ───
    $listingId = '';
    if (preg_match('/data-id="listing-id-(\d+)"/', $block, $m)) {
        $listingId = $m[1];
    }

    // ─── Location (lat/lng/address) ───
    $lat = null;
    $lng = null;
    $address = '';
    if (preg_match('/data-locations="([^"]*)"/', $block, $m)) {
        $locJson = html_entity_decode($m[1], ENT_QUOTES, 'UTF-8');
        if ($locJson !== 'false' && !empty($locJson)) {
            $locData = json_decode($locJson, true);
            if (is_array($locData) && !empty($locData[0])) {
                $address = $locData[0]['address'] ?? '';
                $latVal = $locData[0]['lat'] ?? null;
                $lngVal = $locData[0]['lng'] ?? null;
                if ($latVal !== null && $latVal !== '' && $latVal !== 'false') {
                    $lat = (float) $latVal;
                }
                if ($lngVal !== null && $lngVal !== '' && $lngVal !== 'false') {
                    $lng = (float) $lngVal;
                }
            }
        }
    }

    // ─── Phone ───
    $phone = '';
    if (preg_match('/mi\s+phone\s+sm-icon[^>]*><\/i>\s*([\+\d\s]+)/s', $block, $m)) {
        $phone = preg_replace('/\s+/', '', trim($m[1]));
    }

    // ─── Email ───
    $email = '';
    if (preg_match('/fa\s+fa-envelope\s+sm-icon[^>]*><\/i>\s*([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/s', $block, $m)) {
        $email = trim($m[1]);
    }

    // ─── Cédula ───
    $cedula = '';
    if (preg_match('/[Cc][eé]dula\s+(\d+)/u', $block, $m)) {
        $cedula = $m[1];
    }

    // ─── Categories ───
    $categories = [];
    // From visible category-name spans
    preg_match_all('/<span\s+class="category-name">\s*(.*?)\s*<\/span>/s', $block, $catMatches);
    if (!empty($catMatches[1])) {
        foreach ($catMatches[1] as $cat) {
            $cat = html_entity_decode(trim($cat), ENT_QUOTES, 'UTF-8');
            if (!empty($cat) && !in_array($cat, $categories)) {
                $categories[] = $cat;
            }
        }
    }
    // From tooltip-container (CSV list of remaining categories)
    if (preg_match('/<span\s+class="tooltip-container">\s*(.*?)\s*<\/span>/s', $block, $m)) {
        $tooltipText = html_entity_decode(trim($m[1]), ENT_QUOTES, 'UTF-8');
        $tooltipCats = array_map('trim', explode(',', $tooltipText));
        foreach ($tooltipCats as $cat) {
            if (!empty($cat) && !in_array($cat, $categories)) {
                $categories[] = $cat;
            }
        }
    }

    $rawListings[] = [
        'nome'       => $nome,
        'profileUrl' => $profileUrl,
        'listingId'  => $listingId,
        'address'    => $address,
        'lat'        => $lat,
        'lng'        => $lng,
        'phone'      => $phone,
        'email'      => $email,
        'cedula'     => $cedula,
        'categories' => $categories,
    ];
}

logMsg($logFile, 'Parsed listings: ' . count($rawListings));

// ── Step 4: Filter by "Família e Menores" ────────────────────────────────
$filtered = [];
foreach ($rawListings as $listing) {
    $hasFamilia = false;
    foreach ($listing['categories'] as $cat) {
        if (mb_stripos($cat, 'Família e Menores', 0, 'UTF-8') !== false) {
            $hasFamilia = true;
            break;
        }
    }
    if ($hasFamilia) {
        $filtered[] = $listing;
    }
}

logMsg($logFile, "After filtering 'Família e Menores': " . count($filtered));

// ── Step 5: Geographic bounds filter ─────────────────────────────────────
$skippedGeo = 0;
$geoFiltered = [];
foreach ($filtered as $listing) {
    if ($listing['lat'] !== null && $listing['lng'] !== null) {
        $lat = $listing['lat'];
        $lng = $listing['lng'];
        // Continental: lat 36.9-42.2, lng -9.6 to -6.1
        // Açores: lat 36.9-39.8, lng -31.5 to -24.5
        // Madeira: lat 32.0-33.5, lng -17.5 to -15.8
        $inPortugal = ($lat >= 36.9 && $lat <= 42.2 && $lng >= -9.6 && $lng <= -6.1)
                   || ($lat >= 36.9 && $lat <= 39.8 && $lng >= -31.5 && $lng <= -24.5)
                   || ($lat >= 32.0 && $lat <= 33.5 && $lng >= -17.5 && $lng <= -15.8);
        if (!$inPortugal) {
            $skippedGeo++;
            continue;
        }
    }
    $geoFiltered[] = $listing;
}

logMsg($logFile, "After geo filter: " . count($geoFiltered) . " (skipped {$skippedGeo} outside Portugal)");

// ── Step 6: Deduplicate by cédula ────────────────────────────────────────
$seen = [];
$unique = [];
foreach ($geoFiltered as $listing) {
    $key = $listing['cedula'] ?: $listing['nome'];
    if (isset($seen[$key])) continue;
    $seen[$key] = true;
    $unique[] = $listing;
}

logMsg($logFile, "After dedup: " . count($unique));

// ── Step 7: Build final JSON ─────────────────────────────────────────────
$profissionais = [];
$id = 1;

foreach ($unique as $listing) {
    // Determine distrito from lat/lng since most won't have código postal
    $distrito = distritoFromCoords($listing['lat'], $listing['lng']);

    // Clean up categories
    $especialidades = $listing['categories'];
    sort($especialidades);

    $profissionais[] = [
        'id'            => $id,
        'nome'          => $listing['nome'],
        'slug'          => slugify($listing['nome']),
        'morada'        => $listing['address'],
        'codigo_postal' => '',
        'localidade'    => '',
        'distrito'      => $distrito,
        'telefone'      => $listing['phone'],
        'telemovel'     => '',
        'email'         => $listing['email'],
        'website'       => $listing['profileUrl'],
        'cedula'        => $listing['cedula'],
        'estado'        => 'Ativo',
        'tipologia'     => 'Advogado',
        'especialidades' => $especialidades,
        'lat'           => $listing['lat'],
        'lng'           => $listing['lng'],
    ];
    $id++;
}

// ── Step 8: Write JSON ───────────────────────────────────────────────────
$output = [
    'ultima_atualizacao' => date('Y-m-d'),
    'fonte'              => 'Pod Advogar — Ordem dos Advogados',
    'total'              => count($profissionais),
    'profissionais'      => $profissionais,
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
    mail($emailTo, '[Elios] Scraper Advogados FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, "Success: {$output['total']} advogados written");
echo "Done: {$output['total']} advogados\n";

// ── Stats ────────────────────────────────────────────────────────────────
$distritos = [];
foreach ($profissionais as $p) {
    $d = $p['distrito'] ?: 'Desconhecido';
    $distritos[$d] = ($distritos[$d] ?? 0) + 1;
}
arsort($distritos);
echo "\nPor distrito:\n";
foreach ($distritos as $d => $c) {
    echo "  {$d}: {$c}\n";
}

// ── Email summary ────────────────────────────────────────────────────────
$subject = '[Elios] Scraper Advogados — ' . $output['total'] . ' (' . date('d/m/Y') . ')';
$body = "Scraper de advogados (Família e Menores) executado com sucesso.\n\n";
$body .= "Data: " . date('d/m/Y H:i:s') . "\n";
$body .= "Fonte: podadvogar.pt (Ordem dos Advogados)\n";
$body .= "Total encontrados: {$totalFound}\n";
$body .= "Com 'Família e Menores': " . count($filtered) . "\n";
$body .= "Fora de Portugal: {$skippedGeo}\n";
$body .= "Após dedup: {$output['total']}\n\n";
$body .= "Por distrito:\n";
foreach ($distritos as $d => $c) {
    $body .= "  {$d}: {$c}\n";
}
$headers = "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n";
@mail($emailTo, $subject, $body, $headers);
