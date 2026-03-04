<?php
/**
 * Elios — Extração de Mediadores do SMF (Sistema de Mediação Familiar)
 *
 * Extrai dados do PDF oficial do DGPJ/SMF e gera data/mediadores.json
 *
 * Uso local (macOS com Swift/PDFKit):
 *   php scraper/mediadores_smf.php
 *
 * O script:
 *   1. Usa Swift PDFKit para extrair texto do PDF (macOS)
 *   2. Parseia o texto para identificar listas de municípios e mediadores
 *   3. Deduplica por nome+email, agregando municípios
 *   4. Gera data/mediadores.json
 */

// ── Configuration ──────────────────────────────────────────────────────
$pdfPath     = '/Users/admin.miguel.j.teixeira/Downloads/Lista_mediadores_SMF_05.09.2025.pdf';
$outputFile  = __DIR__ . '/../data/mediadores.json';
$logFile     = __DIR__ . '/mediadores_smf.log';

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

function extractLocalidade($morada) {
    // Try to extract localidade from the line containing the postal code
    if (preg_match('/\d{4}-\d{3}\s+(.+)$/m', $morada, $m)) {
        return trim($m[1]);
    }
    return '';
}

// ── Step 1: Extract PDF text using Swift PDFKit ────────────────────────
logMsg($logFile, 'Starting mediadores extraction');

$tmpSwift = tempnam(sys_get_temp_dir(), 'mediadores_') . '.swift';
$tmpText  = tempnam(sys_get_temp_dir(), 'mediadores_') . '.txt';

$swiftCode = <<<SWIFT
import Foundation
import PDFKit

let url = URL(fileURLWithPath: "{$pdfPath}")
guard let pdf = PDFDocument(url: url) else {
    print("ERROR: Could not open PDF")
    exit(1)
}

var fullText = ""
for i in 0..<pdf.pageCount {
    if let page = pdf.page(at: i), let text = page.string {
        fullText += text + "\\n"
    }
}

try fullText.write(toFile: "{$tmpText}", atomically: true, encoding: .utf8)
print("OK:\\(pdf.pageCount)")
SWIFT;

file_put_contents($tmpSwift, $swiftCode);
$swiftOut = shell_exec("swift {$tmpSwift} 2>&1");

if (strpos($swiftOut, 'OK:') === false) {
    logMsg($logFile, 'ERROR: Swift extraction failed: ' . $swiftOut);
    echo "ERROR: Swift extraction failed\n";
    exit(1);
}

$pages = (int) str_replace('OK:', '', trim($swiftOut));
logMsg($logFile, "PDF extracted: {$pages} pages");

$rawText = file_get_contents($tmpText);
unlink($tmpSwift);
unlink($tmpText);

if (empty($rawText)) {
    logMsg($logFile, 'ERROR: No text extracted from PDF');
    exit(1);
}

// ── Step 2: Parse the text ─────────────────────────────────────────────
$lines = explode("\n", $rawText);
$mediadores = []; // key = nome_normalizado -> mediador data
$currentMunicipios = [];
$currentBlock = [];
$inHeader = false;

// State machine for parsing
$state = 'SEEK_LIST'; // SEEK_LIST, IN_LIST, IN_ENTRY
$entryLines = [];

function normalizeNome($nome) {
    $nome = trim($nome);
    $nome = preg_replace('/\s+/', ' ', $nome);
    return $nome;
}

function parseEntry($block, $municipios) {
    $text = implode("\n", $block);

    // Extract nome — first meaningful lines before address
    // Nome is at the start, typically 1-2 lines
    $nome = '';
    $morada = '';
    $telefone = '';
    $telemovel = '';
    $email = '';
    $estado = 'Ativo';

    // Find email(s)
    preg_match_all('/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/', $text, $emailMatches);
    if (!empty($emailMatches[0])) {
        $email = $emailMatches[0][0]; // Take first email
    }

    // Find telefone
    if (preg_match('/Telefone:\s*\(\+351\)\s*([\d\s]+)/', $text, $m)) {
        $telefone = preg_replace('/\s+/', '', trim($m[1]));
    }

    // Find telemóvel
    if (preg_match('/Telem[oó]vel:\s*\(\+351\)\s*([\d\s]+)/', $text, $m)) {
        $telemovel = preg_replace('/\s+/', '', trim($m[1]));
    }

    // Find estado
    if (stripos($text, 'Inativo') !== false || stripos($text, 'Suspenso') !== false) {
        $estado = 'Inativo';
    }

    // Find código postal
    $codigoPostal = '';
    $localidade = '';
    if (preg_match('/(\d{4}-\d{3})\s+(.+?)(?:\n|Tele|$)/s', $text, $m)) {
        $codigoPostal = trim($m[1]);
        // Localidade might have extra text — clean it
        $loc = trim($m[2]);
        $loc = preg_replace('/\s*(Telefone|Telemóvel|Telem.vel).*$/s', '', $loc);
        $localidade = trim($loc);
    }

    // Extract morada — everything between nome and código postal
    // Nome is the text before "Av.", "Rua", "Travessa", "Praça", "Urbanização", etc. or before address patterns
    $addressPatterns = ['Av\.', 'Avenida', 'Rua', 'Travessa', 'Praça', 'Largo', 'Urbanização', 'Urb\.', 'Via ', 'Estrada', 'Beco', 'Calçada', 'R\.', 'Apartado', 'Campo', 'Centro', 'Edifício', 'Lote', 'Parque'];
    $addrRegex = '/(' . implode('|', $addressPatterns) . ')/i';

    $linesArr = explode("\n", $text);
    $nomeLines = [];
    $moradaLines = [];
    $foundAddr = false;

    foreach ($linesArr as $line) {
        $trimLine = trim($line);
        if (empty($trimLine)) continue;

        // Skip header lines
        if (preg_match('/^(Nome|profissional|Domicílio|Contacto|Endereço|Situação|eletrónico|Atualizado)/i', $trimLine)) continue;

        // Skip contact/status lines
        if (preg_match('/^(Telefone|Telemóvel|Telem.vel|Ativo|Inativo|Suspenso)/i', $trimLine)) continue;

        // Skip email-only lines
        if (preg_match('/^[a-zA-Z0-9._%+\-]+@/', $trimLine)) continue;

        // Skip lines that are just postal codes we already extracted
        if (preg_match('/^\d{4}-\d{3}/', $trimLine)) {
            $foundAddr = true;
            $moradaLines[] = $trimLine;
            continue;
        }

        if (!$foundAddr && preg_match($addrRegex, $trimLine)) {
            $foundAddr = true;
            $moradaLines[] = $trimLine;
        } elseif ($foundAddr) {
            $moradaLines[] = $trimLine;
        } else {
            $nomeLines[] = $trimLine;
        }
    }

    $nome = normalizeNome(implode(' ', $nomeLines));
    $morada = trim(implode(', ', array_map('trim', $moradaLines)));

    // Clean morada — remove postal code and localidade from end if present
    $morada = preg_replace('/,?\s*\d{4}-\d{3}\s+.*$/', '', $morada);
    $morada = trim($morada, ', ');

    // Full morada with postal code
    $moradaFull = $morada;
    if ($codigoPostal) {
        $moradaFull .= ', ' . $codigoPostal;
        if ($localidade) $moradaFull .= ' ' . $localidade;
    }

    return [
        'nome' => $nome,
        'morada' => $morada,
        'morada_full' => $moradaFull,
        'codigo_postal' => $codigoPostal,
        'localidade' => $localidade,
        'telefone' => $telefone,
        'telemovel' => $telemovel,
        'email' => $email,
        'estado' => $estado,
        'municipios' => $municipios,
    ];
}

// Main parsing logic
$currentMunicipios = [];
$entryBuffer = [];
$entries = [];

for ($i = 0; $i < count($lines); $i++) {
    $line = $lines[$i];
    $trimmed = trim($line);

    // Skip empty lines
    if (empty($trimmed)) continue;

    // Skip page footer
    if (preg_match('/^Atualizado em/', $trimmed)) continue;
    if (preg_match('/^\d+\/\d+$/', $trimmed)) continue;

    // Detect list header: "Lista X – municípios de ..."
    if (preg_match('/^Lista\s+\d+\s*[–-]\s*munic[ií]pios?\s+de\s+(.+)$/iu', $trimmed, $m)) {
        // Save previous entry if exists
        if (!empty($entryBuffer)) {
            $parsed = parseEntry($entryBuffer, $currentMunicipios);
            if (!empty($parsed['nome'])) {
                $entries[] = $parsed;
            }
            $entryBuffer = [];
        }

        // Parse municipalities from header
        $munText = trim($m[1]);
        // Split by comma, "e", and "e de"
        $munText = str_replace(' e de ', ', ', $munText);
        $munText = preg_replace('/\s+e\s+/', ', ', $munText);
        $currentMunicipios = array_map('trim', explode(',', $munText));
        $currentMunicipios = array_filter($currentMunicipios);
        $currentMunicipios = array_values($currentMunicipios);

        continue;
    }

    // Skip table headers
    if (preg_match('/^Nome\s*$/i', $trimmed)) continue;
    if (preg_match('/^profissional\s+(Domicílio|Contacto|Endereço|Situação)/i', $trimmed)) continue;
    if (preg_match('/^(Domicílio|Contacto|Endereço|Situação)\s+profissional/i', $trimmed)) continue;
    if ($trimmed === 'profissional') continue;
    if ($trimmed === 'LISTA DE MEDIADORES DO SISTEMA DE MEDIAÇÃO FAMILIAR') continue;

    // Detect entry boundary — an entry ends when we hit "Ativo" or "Inativo"
    $entryBuffer[] = $trimmed;

    if (preg_match('/^(Ativo|Inativo|Suspenso)\s*$/i', $trimmed)) {
        $parsed = parseEntry($entryBuffer, $currentMunicipios);
        if (!empty($parsed['nome'])) {
            $entries[] = $parsed;
        }
        $entryBuffer = [];
    }
}

// Handle last entry
if (!empty($entryBuffer)) {
    $parsed = parseEntry($entryBuffer, $currentMunicipios);
    if (!empty($parsed['nome'])) {
        $entries[] = $parsed;
    }
}

logMsg($logFile, "Raw entries parsed: " . count($entries));

// ── Step 3: Deduplicate by nome+email ──────────────────────────────────
$deduped = [];

foreach ($entries as $entry) {
    $key = mb_strtolower($entry['nome'], 'UTF-8') . '|' . mb_strtolower($entry['email'], 'UTF-8');

    if (isset($deduped[$key])) {
        // Merge municipalities
        $existing = &$deduped[$key];
        foreach ($entry['municipios'] as $mun) {
            if (!in_array($mun, $existing['municipios'])) {
                $existing['municipios'][] = $mun;
            }
        }
        // Use non-empty fields from newer entry
        if (empty($existing['telefone']) && !empty($entry['telefone'])) {
            $existing['telefone'] = $entry['telefone'];
        }
        if (empty($existing['telemovel']) && !empty($entry['telemovel'])) {
            $existing['telemovel'] = $entry['telemovel'];
        }
    } else {
        $deduped[$key] = $entry;
    }
}

$deduped = array_values($deduped);
logMsg($logFile, "After deduplication: " . count($deduped));

// ── Step 4: Build final JSON ───────────────────────────────────────────
$profissionais = [];
$id = 1;

foreach ($deduped as $med) {
    if (empty($med['nome']) || strlen($med['nome']) < 5) continue;

    // Skip invalid entries
    if (stripos($med['nome'], 'DESERTA') !== false) continue;
    if (stripos($med['nome'], 'Região Autónoma') !== false) continue;
    if (empty($med['email']) && empty($med['telemovel']) && empty($med['telefone'])) continue;

    $distrito = extractDistrito($med['codigo_postal']);

    sort($med['municipios']);

    $profissionais[] = [
        'id'             => $id,
        'nome'           => $med['nome'],
        'slug'           => slugify($med['nome']),
        'morada'         => $med['morada'],
        'codigo_postal'  => $med['codigo_postal'],
        'localidade'     => $med['localidade'],
        'distrito'       => $distrito,
        'telefone'       => $med['telefone'],
        'telemovel'      => $med['telemovel'],
        'email'          => $med['email'],
        'estado'         => $med['estado'],
        'tipologia'      => 'Mediador Familiar',
        'municipios'     => $med['municipios'],
        'lat'            => null,
        'lng'            => null,
    ];
    $id++;
}

$output = [
    'ultima_atualizacao' => '2025-09-05',
    'fonte'              => 'SMF - Sistema de Mediação Familiar',
    'total'              => count($profissionais),
    'profissionais'      => $profissionais,
];

// Backup existing file
if (file_exists($outputFile)) {
    $backupFile = $outputFile . '.bak.' . date('Ymd');
    copy($outputFile, $backupFile);
    logMsg($logFile, 'Backup created: ' . basename($backupFile));
}

$json = json_encode($output, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
$written = file_put_contents($outputFile, $json);

if ($written === false) {
    logMsg($logFile, 'ERROR: Could not write output file');
    echo "ERROR: Could not write output file\n";
    exit(1);
}

logMsg($logFile, "Success: {$output['total']} mediadores written to " . basename($outputFile));
echo "Done: {$output['total']} mediadores extracted\n";

// Print stats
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

echo "\nMunicípios cobertos: ";
$allMun = [];
foreach ($profissionais as $p) {
    foreach ($p['municipios'] as $m) {
        $allMun[$m] = true;
    }
}
echo count($allMun) . "\n";
