<?php
/**
 * Elios — Dynamic Sitemap
 * Generates sitemap.xml with static pages + dynamic profissionais pages
 */
header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');

$baseUrl = 'https://elios.pt';
$today = date('Y-m-d');

// ── Helper ──────────────────────────────────────────────────────────────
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

// ── Load profissionais data ─────────────────────────────────────────────
$allProfissionais = [];
$dataDir = __DIR__ . '/data';
$sources = ['mediadores', 'advogados', 'psicologos'];

foreach ($sources as $src) {
    $path = "$dataDir/$src.json";
    if (file_exists($path)) {
        $content = file_get_contents($path);
        $data = json_decode($content, true);
        if (isset($data['profissionais']) && is_array($data['profissionais'])) {
            $allProfissionais = array_merge($allProfissionais, $data['profissionais']);
        }
    }
}

// Get last update date from JSON files
$lastUpdate = $today;
foreach ($sources as $src) {
    $path = "$dataDir/$src.json";
    if (file_exists($path)) {
        $data = json_decode(file_get_contents($path), true);
        if (isset($data['ultima_atualizacao'])) {
            $lastUpdate = max($lastUpdate, $data['ultima_atualizacao']);
        }
    }
}

// ── Build district list ─────────────────────────────────────────────────
$distritos = [
    'Aveiro','Beja','Braga','Bragança','Castelo Branco','Coimbra',
    'Évora','Faro','Guarda','Leiria','Lisboa','Portalegre','Porto',
    'Santarém','Setúbal','Viana do Castelo','Vila Real','Viseu',
    'Açores','Ilha da Madeira','Ilha de Porto Santo'
];

// Count per district
$distritoCounts = [];
foreach ($allProfissionais as $p) {
    $d = $p['distrito'] ?? '';
    if ($d) $distritoCounts[$d] = ($distritoCounts[$d] ?? 0) + 1;
}

// ── Output XML ──────────────────────────────────────────────────────────
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <!-- Static pages -->
    <url>
        <loc><?=$baseUrl?>/</loc>
        <lastmod>2026-03-04</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/acordo-parental-digital-automatico</loc>
        <lastmod>2026-02-15</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/minutas-gratuitas</loc>
        <lastmod>2026-02-15</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/simulador-pensao-alimentos</loc>
        <lastmod>2026-02-25</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/simulador-irs</loc>
        <lastmod>2026-02-25</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/seguranca</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/legal</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/privacidade</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/termos</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/verificar</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/faq</loc>
        <lastmod>2026-02-15</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?=$baseUrl?>/blog</loc>
        <lastmod>2026-02-13</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
    </url>
    <!-- Blog posts -->
    <url><loc><?=$baseUrl?>/blog/guarda-partilhada-portugal</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/comunicacao-ex-parceiro</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/despesas-partilhadas-separacao</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/direitos-criancas-divorcio</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/notas-transicao-troca-guarda</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/rotina-estavel-duas-casas</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/co-parentalidade-positiva</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/acordo-parental-entendimento</loc><lastmod>2026-02-13</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/regulacao-responsabilidades-parentais</loc><lastmod>2026-02-14</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/guarda-partilhada-irs</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/co-parentalidade-digital</loc><lastmod>2026-02-17</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/problemas-comuns-co-parentalidade</loc><lastmod>2026-02-19</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <url><loc><?=$baseUrl?>/blog/pensao-alimentos-portugal</loc><lastmod>2026-02-25</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
    <!-- Minuta category pages -->
    <url><loc><?=$baseUrl?>/minutas/viagens-deslocacoes</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/despesas-extraordinarias</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/escola-educacao</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/saude-bem-estar</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/alteracoes-guarda</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/notificacoes-alimentos</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/outros-autorizacoes</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <!-- Individual minuta pages -->
    <url><loc><?=$baseUrl?>/minutas/viagens-deslocacoes/autorizacao-saida-pais-menor</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/viagens-deslocacoes/comunicacao-viagem-nacional</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/despesas-extraordinarias/pedido-reembolso-despesas</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/despesas-extraordinarias/proposta-despesa-extraordinaria</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/escola-educacao/acesso-informacao-escolar</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/escola-educacao/autorizacao-recolha-escola</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/saude-bem-estar/consentimento-ato-medico-menor</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/saude-bem-estar/comunicacao-saude-alergia</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/alteracoes-guarda/troca-dias-guarda</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/alteracoes-guarda/plano-ferias-filhos</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/notificacoes-alimentos/incumprimento-horario-guarda</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/notificacoes-alimentos/divida-pensao-alimentos</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/notificacoes-alimentos/mudanca-morada</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <url><loc><?=$baseUrl?>/minutas/outros-autorizacoes/autorizacao-imagem-menor</loc><lastmod>2026-02-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
    <!-- Profissionais main page -->
    <url>
        <loc><?=$baseUrl?>/profissionais</loc>
        <lastmod><?=$lastUpdate?></lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
    <!-- Profissionais district pages -->
<?php foreach ($distritos as $d):
    $count = $distritoCounts[$d] ?? 0;
    if ($count === 0) continue;
    $slug = slugify($d);
?>
    <url>
        <loc><?=$baseUrl?>/profissionais/<?=$slug?></loc>
        <lastmod><?=$lastUpdate?></lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.6</priority>
    </url>
<?php endforeach; ?>
    <!-- Individual profissional pages -->
<?php foreach ($allProfissionais as $p):
    if (empty($p['slug'])) continue;
?>
    <url>
        <loc><?=$baseUrl?>/profissional/<?=htmlspecialchars($p['slug'])?></loc>
        <lastmod><?=$lastUpdate?></lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    </url>
<?php endforeach; ?>
</urlset>
