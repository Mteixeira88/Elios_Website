<?php
/**
 * Elios — Scraper de Psicólogos Clínicos (Cheque Psicólogo — dados.gov.pt)
 *
 * Fonte: Open Data da OPP via dados.gov.pt (domínio público)
 * CSV com ~965 psicólogos com especialidade clínica/saúde ou educação,
 * aprovados para o programa Cheque Psicólogo.
 *
 * Cron: 0 5 1 * *  (dia 1 de cada mês às 5h — atualização mensal)
 * php scraper/psicologos_chequepsicologo.php
 *
 * Output: data/psicologos.json
 */

// ── Configuration ──────────────────────────────────────────────────────
$csvUrl      = 'https://dados.gov.pt/s/resources/cheque-psicologo/20260227-165120/bolsachequepsicologo.csv';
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

/**
 * Normalize distrito names from the CSV.
 * Açores islands → "Açores", Madeira islands → "Ilha da Madeira"
 */
function normalizeDistrito($distrito) {
    $distrito = trim($distrito);
    $map = [
        'Ilha de São Miguel'   => 'Açores',
        'Ilha Terceira'        => 'Açores',
        'Ilha da Graciosa'     => 'Açores',
        'Ilha de Santa Maria'  => 'Açores',
        'Ilha do Faial'        => 'Açores',
        'Ilha do Pico'         => 'Açores',
        'Ilha de São Jorge'    => 'Açores',
        'Ilha das Flores'      => 'Açores',
        'Ilha do Corvo'        => 'Açores',
        'Ilha da Madeira'      => 'Ilha da Madeira',
        'Ilha de Porto Santo'  => 'Ilha de Porto Santo',
    ];
    return $map[$distrito] ?? $distrito;
}

/**
 * Approximate coordinates for Portuguese concelhos.
 * Used for map markers since the CSV has no lat/lng.
 */
function concelhoCoords() {
    return [
        // Porto district
        'Porto'                    => [41.1496, -8.6110],
        'Vila Nova de Gaia'        => [41.1239, -8.6118],
        'Matosinhos'               => [41.1844, -8.6891],
        'Maia'                     => [41.2358, -8.6200],
        'Gondomar'                 => [41.1449, -8.5328],
        'Valongo'                  => [41.1888, -8.4983],
        'Paredes'                  => [41.2050, -8.3300],
        'Penafiel'                 => [41.2089, -8.2851],
        'Paços de Ferreira'        => [41.2764, -8.3867],
        'Felgueiras'               => [41.3667, -8.1960],
        'Lousada'                  => [41.2769, -8.2836],
        'Marco de Canaveses'       => [41.1842, -8.1500],
        'Santo Tirso'              => [41.3433, -8.4775],
        'Trofa'                    => [41.3400, -8.5600],
        'Póvoa de Varzim'          => [41.3827, -8.7631],
        'Vila do Conde'            => [41.3505, -8.7436],
        'Castelo de Paiva'         => [41.0441, -8.2698],
        'Baião'                    => [41.1615, -8.0355],
        'Amarante'                 => [41.2734, -8.0831],
        'Espinho'                  => [41.0044, -8.6410],
        // Lisboa district
        'Lisboa'                   => [38.7223, -9.1393],
        'Cascais'                  => [38.6967, -9.4217],
        'Sintra'                   => [38.7983, -9.3817],
        'Loures'                   => [38.8308, -9.1684],
        'Oeiras'                   => [38.6914, -9.3147],
        'Amadora'                  => [38.7537, -9.2399],
        'Odivelas'                 => [38.7935, -9.1846],
        'Vila Franca de Xira'      => [38.9551, -8.9896],
        'Mafra'                    => [38.9382, -9.3355],
        'Torres Vedras'            => [39.0913, -9.2601],
        'Lourinhã'                 => [39.2414, -9.3129],
        'Arruda dos Vinhos'        => [38.9836, -9.0789],
        'Azambuja'                 => [39.0696, -8.8685],
        // Setúbal district
        'Almada'                   => [38.6790, -9.1565],
        'Seixal'                   => [38.6409, -9.0936],
        'Barreiro'                 => [38.6632, -9.0726],
        'Setúbal'                  => [38.5244, -8.8882],
        'Moita'                    => [38.6487, -8.9846],
        'Sesimbra'                 => [38.4441, -9.1017],
        'Palmela'                  => [38.5687, -8.9010],
        'Montijo'                  => [38.7071, -8.9726],
        'Alcochete'                => [38.7556, -8.9628],
        'Santiago do Cacém'        => [38.0152, -8.6944],
        'Sines'                    => [37.9565, -8.8679],
        'Grândola'                 => [38.1785, -8.5641],
        'Alcácer do Sal'           => [38.3731, -8.5131],
        // Braga district
        'Braga'                    => [41.5518, -8.4229],
        'Guimarães'                => [41.4425, -8.2918],
        'Barcelos'                 => [41.5321, -8.6147],
        'Vila Nova de Famalicão'   => [41.4073, -8.5191],
        'Fafe'                     => [41.4519, -8.1713],
        'Vila Verde'               => [41.6484, -8.4365],
        'Esposende'                => [41.5327, -8.7807],
        'Amares'                   => [41.6316, -8.3547],
        'Celorico de Basto'        => [41.3878, -8.0017],
        // Aveiro district
        'Aveiro'                   => [40.6405, -8.6538],
        'Santa Maria da Feira'     => [40.9251, -8.5420],
        'Oliveira de Azeméis'      => [40.8403, -8.4770],
        'São João da Madeira'      => [40.9007, -8.4907],
        'Ovar'                     => [40.8581, -8.6246],
        'Estarreja'                => [40.7515, -8.5713],
        'Águeda'                   => [40.5730, -8.4486],
        'Albergaria-a-Velha'       => [40.6925, -8.4837],
        'Oliveira do Bairro'       => [40.5165, -8.4838],
        'Vagos'                    => [40.5560, -8.6822],
        'Vale de Cambra'           => [40.8433, -8.3953],
        'Arouca'                   => [40.9306, -8.2455],
        'Sever do Vouga'           => [40.7333, -8.3667],
        'Mira'                     => [40.4303, -8.7365],
        'Mealhada'                 => [40.3772, -8.4496],
        // Coimbra district
        'Coimbra'                  => [40.2033, -8.4103],
        'Figueira da Foz'          => [40.1508, -8.8618],
        'Cantanhede'               => [40.3487, -8.5942],
        'Condeixa-a-Nova'          => [40.1120, -8.4957],
        'Penacova'                 => [40.2717, -8.2833],
        'Oliveira do Hospital'     => [40.3591, -7.8610],
        'Tábua'                    => [40.3600, -8.0300],
        'Arganil'                  => [40.2167, -8.0500],
        'Góis'                     => [40.1550, -8.1100],
        // Viseu district
        'Viseu'                    => [40.6566, -7.9125],
        'Mangualde'                => [40.6044, -7.7614],
        'Tondela'                  => [40.5167, -8.0833],
        'Nelas'                    => [40.5300, -7.8500],
        'Sátão'                    => [40.7333, -7.7167],
        'Carregal do Sal'          => [40.5500, -7.9833],
        'Vila Nova de Paiva'       => [40.8500, -7.7333],
        'Moimenta da Beira'        => [40.9803, -7.6167],
        'Vouzela'                  => [40.7233, -8.1117],
        'Oliveira de Frades'       => [40.7333, -8.1667],
        'Seia'                     => [40.4169, -7.7114],
        'Gouveia'                  => [40.4933, -7.5900],
        'Lamego'                   => [41.0978, -7.8094],
        'Resende'                  => [41.1100, -7.9617],
        'Cinfães'                  => [41.0717, -8.0883],
        // Leiria district
        'Leiria'                   => [39.7495, -8.8077],
        'Marinha Grande'           => [39.7478, -8.9322],
        'Caldas da Rainha'         => [39.4034, -9.1381],
        'Alcobaça'                 => [39.5487, -8.9770],
        'Pombal'                   => [39.9145, -8.6277],
        'Batalha'                  => [39.6620, -8.8244],
        'Ourém'                    => [39.6520, -8.5870],
        'Porto de Mós'             => [39.6017, -8.8167],
        'Bombarral'                => [39.2687, -9.1583],
        // Faro district
        'Faro'                     => [37.0194, -7.9322],
        'Portimão'                 => [37.1386, -8.5377],
        'Loulé'                    => [37.1389, -8.0189],
        'Lagos'                    => [37.1028, -8.6731],
        'Albufeira'                => [37.0879, -8.2508],
        'Olhão'                    => [37.0258, -7.8420],
        'Lagoa (Algarve)'          => [37.1350, -8.4508],
        'Castro Marim'             => [37.2200, -7.4433],
        // Santarém district
        'Santarém'                 => [39.2369, -8.6868],
        'Tomar'                    => [39.6019, -8.4131],
        'Torres Novas'             => [39.4791, -8.5367],
        'Entroncamento'            => [39.4655, -8.4680],
        'Cartaxo'                  => [39.1607, -8.7872],
        'Rio Maior'                => [39.3367, -8.9383],
        'Benavente'                => [38.9814, -8.8078],
        'Salvaterra de Magos'      => [39.0257, -8.7945],
        'Abrantes'                 => [39.4627, -8.1984],
        'Chamusca'                 => [39.3550, -8.4817],
        // Viana do Castelo district
        'Viana do Castelo'         => [41.6936, -8.8319],
        'Ponte de Lima'            => [41.7676, -8.5840],
        'Arcos de Valdevez'        => [41.8466, -8.4175],
        'Caminha'                  => [41.8726, -8.8393],
        'Monção'                   => [42.0777, -8.4817],
        'Valença'                  => [42.0275, -8.6427],
        'Vila Nova de Cerveira'    => [41.9392, -8.7447],
        'Paredes de Coura'         => [41.9133, -8.5617],
        // Évora district
        'Évora'                    => [38.5711, -7.9093],
        'Montemor-o-Novo'          => [38.6476, -8.2131],
        'Reguengos de Monsaraz'    => [38.4267, -7.5350],
        'Vila Viçosa'              => [38.7770, -7.4182],
        // Vila Real district
        'Vila Real'                => [41.2960, -7.7440],
        'Chaves'                   => [41.7390, -7.4706],
        'Peso da Régua'            => [41.1647, -7.7876],
        'Alijó'                    => [41.2783, -7.4717],
        'Vila Pouca de Aguiar'     => [41.4983, -7.6383],
        'Valpaços'                 => [41.6133, -7.3133],
        'Mesão Frio'               => [41.1550, -7.8783],
        // Guarda district
        'Guarda'                   => [40.5372, -7.2672],
        'Covilhã'                  => [40.2831, -7.5039],
        'Figueira de Castelo Rodrigo' => [40.8967, -6.9633],
        'Vila Nova de Foz Côa'    => [41.0833, -7.1383],
        // Portalegre district
        'Portalegre'               => [39.2906, -7.4314],
        'Ponte de Sor'             => [39.2486, -8.0095],
        // Bragança district
        'Bragança'                 => [41.8061, -6.7589],
        'Mirandela'                => [41.4850, -7.1833],
        'Mogadouro'                => [41.3400, -6.7150],
        'Carrazeda de Ansiães'     => [41.2417, -7.3017],
        // Beja district
        'Beja'                     => [38.0151, -7.8633],
        'Moura'                    => [38.1406, -7.4508],
        'Odemira'                  => [37.5971, -8.6400],
        'Ourique'                  => [37.6517, -8.2267],
        'Castro Verde'             => [37.6967, -8.0867],
        'Almodôvar'                => [37.5117, -8.0617],
        // Castelo Branco district
        'Castelo Branco'           => [39.8222, -7.4910],
        // Açores
        'Ponta Delgada'            => [37.7483, -25.6666],
        'Ribeira Grande'           => [37.8194, -25.5167],
        'Vila Franca do Campo'     => [37.7167, -25.4333],
        'Lagoa (São Miguel)'       => [37.7450, -25.5717],
        'Praia da Vitória'         => [38.7317, -27.0617],
        'Santa Cruz da Graciosa'   => [39.0817, -28.0117],
        // Madeira
        'Funchal'                  => [32.6669, -16.9241],
        'Câmara de Lobos'          => [32.6500, -16.9767],
        'Santa Cruz'               => [32.6883, -16.7400],
    ];
}

/**
 * Fallback: approximate coordinates for distrito centroids.
 */
function distritoCentroid($distrito) {
    $centroids = [
        'Aveiro'           => [40.64, -8.65],
        'Beja'             => [38.02, -7.86],
        'Braga'            => [41.55, -8.42],
        'Bragança'         => [41.81, -6.76],
        'Castelo Branco'   => [39.82, -7.49],
        'Coimbra'          => [40.20, -8.41],
        'Évora'            => [38.57, -7.91],
        'Faro'             => [37.02, -7.93],
        'Guarda'           => [40.54, -7.27],
        'Leiria'           => [39.75, -8.81],
        'Lisboa'           => [38.72, -9.14],
        'Portalegre'       => [39.29, -7.43],
        'Porto'            => [41.15, -8.61],
        'Santarém'         => [39.24, -8.69],
        'Setúbal'          => [38.52, -8.89],
        'Viana do Castelo' => [41.69, -8.83],
        'Vila Real'        => [41.30, -7.74],
        'Viseu'            => [40.66, -7.91],
        'Açores'           => [37.75, -25.67],
        'Ilha da Madeira'  => [32.67, -16.92],
        'Ilha de Porto Santo' => [33.06, -16.34],
    ];
    return $centroids[$distrito] ?? null;
}

// ── Step 1: Download CSV ───────────────────────────────────────────────
logMsg($logFile, 'Starting psicólogos scraper (Cheque Psicólogo)');

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL            => $csvUrl,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 60,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS      => 5,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_USERAGENT      => 'Elios/1.0 (scraper; elios.pt)',
]);

$csvData = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);

if ($csvData === false || $httpCode !== 200) {
    $errorMsg = "CSV download failed. HTTP {$httpCode}. cURL: {$curlError}";
    logMsg($logFile, 'ERROR: ' . $errorMsg);
    mail($emailTo, '[Elios] Scraper Psicólogos FALHOU', $errorMsg, "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n");
    exit(1);
}

logMsg($logFile, 'CSV downloaded: ' . strlen($csvData) . ' bytes');

// ── Step 2: Parse CSV ──────────────────────────────────────────────────
// Remove BOM if present
$csvData = preg_replace('/^\xEF\xBB\xBF/', '', $csvData);

// Normalize line endings
$csvData = str_replace("\r\n", "\n", $csvData);
$csvData = str_replace("\r", "\n", $csvData);

$lines = explode("\n", $csvData);
$header = str_getcsv(array_shift($lines), ';', '"', '\\');

logMsg($logFile, 'CSV header: ' . implode(', ', $header));
logMsg($logFile, 'CSV data lines: ' . count($lines));

// Expected columns:
// 0: Designacao, 1: Nome, 2: Cedula Profissional, 3: Morada,
// 4: Codigo Postal, 5: Localidade, 6: Concelho, 7: Distrito,
// 8: Email, 9: Telefone, 10: Online

$concelhoMap = concelhoCoords();
$profissionais = [];
$skipped = 0;
$geocoded = ['concelho' => 0, 'distrito' => 0, 'none' => 0];
$id = 1;

foreach ($lines as $lineNum => $line) {
    $line = trim($line);
    if (empty($line)) continue;

    $cols = str_getcsv($line, ';', '"', '\\');
    if (count($cols) < 10) {
        $skipped++;
        continue;
    }

    $nome      = trim($cols[1] ?? '');
    $cedula    = trim($cols[2] ?? '');
    $morada    = trim($cols[3] ?? '');
    $cp        = trim($cols[4] ?? '');
    $localidade = trim($cols[5] ?? '');
    $concelho  = trim($cols[6] ?? '');
    $distrito  = trim($cols[7] ?? '');
    $email     = trim($cols[8] ?? '');
    $telefone  = trim($cols[9] ?? '');
    $online    = trim($cols[10] ?? '');

    // Skip invalid rows (e.g. phone numbers as concelho)
    if (empty($nome) || strlen($nome) < 3) {
        $skipped++;
        continue;
    }
    if (preg_match('/^\d{9,}$/', $concelho)) {
        $skipped++;
        continue;
    }

    // Normalize distrito
    $distrito = normalizeDistrito($distrito);

    // Skip entries with invalid/empty distrito
    if (empty($distrito) || $distrito === 'Sim' || $distrito === 'Nao') {
        $skipped++;
        continue;
    }

    // Geocode: try concelho first, then distrito centroid
    $lat = null;
    $lng = null;
    if (isset($concelhoMap[$concelho])) {
        $lat = $concelhoMap[$concelho][0];
        $lng = $concelhoMap[$concelho][1];
        $geocoded['concelho']++;
    } else {
        $coords = distritoCentroid($distrito);
        if ($coords) {
            $lat = $coords[0];
            $lng = $coords[1];
            $geocoded['distrito']++;
        } else {
            $geocoded['none']++;
        }
    }

    // Clean phone: remove spaces, ensure digits only
    $telefone = preg_replace('/\s+/', '', $telefone);
    if (!preg_match('/^\+?\d{9,15}$/', $telefone)) {
        $telefone = '';
    }

    // Clean email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $email = '';
    }

    // Designacao (clinic name) — store if present
    $designacao = trim($cols[0] ?? '');

    $profissionais[] = [
        'id'            => $id,
        'nome'          => $nome,
        'slug'          => slugify($nome),
        'designacao'    => $designacao,
        'morada'        => $morada,
        'codigo_postal' => $cp,
        'localidade'    => $localidade,
        'concelho'      => $concelho,
        'distrito'      => $distrito,
        'telefone'      => $telefone,
        'telemovel'     => '',
        'email'         => $email,
        'website'       => '',
        'cedula'        => $cedula,
        'online'        => ($online === 'Sim'),
        'estado'        => 'Ativo',
        'tipologia'     => 'Psicólogo',
        'lat'           => $lat,
        'lng'           => $lng,
    ];
    $id++;
}

logMsg($logFile, "Parsed: " . count($profissionais) . " psicólogos, skipped: {$skipped}");
logMsg($logFile, "Geocoding: concelho={$geocoded['concelho']}, distrito={$geocoded['distrito']}, none={$geocoded['none']}");

// ── Step 3: Deduplicate by cédula ──────────────────────────────────────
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

// ── Step 4: Write JSON ─────────────────────────────────────────────────
$output = [
    'ultima_atualizacao' => date('Y-m-d'),
    'fonte'              => 'Cheque Psicólogo — Ordem dos Psicólogos Portugueses (dados.gov.pt)',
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

// ── Stats ──────────────────────────────────────────────────────────────
$distritos = [];
$withEmail = 0;
$withPhone = 0;
$withOnline = 0;
foreach ($unique as $p) {
    $d = $p['distrito'] ?: 'Desconhecido';
    $distritos[$d] = ($distritos[$d] ?? 0) + 1;
    if (!empty($p['email'])) $withEmail++;
    if (!empty($p['telefone'])) $withPhone++;
    if ($p['online']) $withOnline++;
}
arsort($distritos);

echo "\nPor distrito:\n";
foreach ($distritos as $d => $c) {
    echo "  {$d}: {$c}\n";
}
echo "\nCom email: {$withEmail}\n";
echo "Com telefone: {$withPhone}\n";
echo "Consulta online: {$withOnline}\n";
echo "Geocoded por concelho: {$geocoded['concelho']}\n";
echo "Geocoded por distrito: {$geocoded['distrito']}\n";
echo "Sem coordenadas: {$geocoded['none']}\n";

// ── Email summary ──────────────────────────────────────────────────────
$subject = '[Elios] Scraper Psicólogos — ' . $output['total'] . ' (' . date('d/m/Y') . ')';
$body = "Scraper de psicólogos (Cheque Psicólogo) executado com sucesso.\n\n";
$body .= "Data: " . date('d/m/Y H:i:s') . "\n";
$body .= "Fonte: dados.gov.pt (OPP — Cheque Psicólogo)\n";
$body .= "Total: " . $output['total'] . "\n";
$body .= "Ignorados: {$skipped}\n";
$body .= "Com email: {$withEmail}\n";
$body .= "Com telefone: {$withPhone}\n";
$body .= "Consulta online: {$withOnline}\n\n";
$body .= "Geocoding:\n";
$body .= "  Por concelho: {$geocoded['concelho']}\n";
$body .= "  Por distrito: {$geocoded['distrito']}\n";
$body .= "  Sem coordenadas: {$geocoded['none']}\n\n";
$body .= "Por distrito:\n";
foreach ($distritos as $d => $c) {
    $body .= "  {$d}: {$c}\n";
}
$headers = "From: $emailFrom\r\nContent-Type: text/plain; charset=UTF-8\r\n";
@mail($emailTo, $subject, $body, $headers);
