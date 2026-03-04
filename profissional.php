<?php
/**
 * Elios — Página de detalhe do profissional
 * Route: /profissional/{slug}
 */

// ── Helpers ────────────────────────────────────────────────────────────
function loadJSON($path) {
    if (!file_exists($path)) return [];
    $content = file_get_contents($path);
    if ($content === false) return [];
    $data = json_decode($content, true);
    return is_array($data) ? $data : [];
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

function calculateDistance($lat1, $lon1, $lat2, $lon2) {
    $earthRadius = 6371;
    $dLat = deg2rad($lat2 - $lat1);
    $dLon = deg2rad($lon2 - $lon1);
    $a = sin($dLat / 2) * sin($dLat / 2) +
         cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
         sin($dLon / 2) * sin($dLon / 2);
    $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
    return $earthRadius * $c;
}

// ── Load data ──────────────────────────────────────────────────────────
$slug = $_GET['slug'] ?? '';
$slug = preg_replace('/[^a-z0-9\-]/', '', $slug);

$allProfissionais = [];

// Load all data sources
$sources = ['mediadores', 'advogados', 'psicologos'];
foreach ($sources as $src) {
    $data = loadJSON(__DIR__ . "/data/{$src}.json");
    if (isset($data['profissionais'])) {
        $allProfissionais = array_merge($allProfissionais, $data['profissionais']);
    }
}

// Find the professional
$prof = null;
foreach ($allProfissionais as $p) {
    if ($p['slug'] === $slug) {
        $prof = $p;
        break;
    }
}

// Load blog posts for related articles
$blogData = loadJSON(__DIR__ . '/blog/posts.json');
$blogPosts = $blogData['posts'] ?? [];

// ── Related content mapping ────────────────────────────────────────────
// Map professional typology to relevant blog articles, minutas, and tools
$relatedContent = [
    'Mediador Familiar' => [
        'articles' => ['mediacao-familiar-alternativa-tribunal', 'acordo-parental-entendimento', 'regulacao-responsabilidades-parentais', 'comunicacao-ex-parceiro', 'co-parentalidade-positiva'],
        'minutas' => [
            ['title' => 'Plano de Férias Anual', 'url' => '/minutas/alteracoes-guarda/plano-ferias-filhos'],
            ['title' => 'Troca Temporária de Dias', 'url' => '/minutas/alteracoes-guarda/troca-dias-guarda'],
            ['title' => 'Autorização de Saída do País', 'url' => '/minutas/viagens-deslocacoes/autorizacao-saida-pais-menor'],
        ],
        'tools' => [
            ['title' => 'Acordo Parental Digital', 'url' => '/acordo-parental-digital-automatico', 'desc' => 'Crie o seu acordo parental online, passo a passo'],
            ['title' => 'Simulador Pensão de Alimentos', 'url' => '/simulador-pensao-alimentos', 'desc' => 'Calcule um valor indicativo de pensão de alimentos'],
        ],
    ],
    'Advogado' => [
        'articles' => ['advogado-familia-quando-precisa', 'regulacao-responsabilidades-parentais', 'guarda-partilhada-portugal', 'pensao-alimentos-portugal', 'guarda-partilhada-irs'],
        'minutas' => [
            ['title' => 'Plano de Férias Anual', 'url' => '/minutas/alteracoes-guarda/plano-ferias-filhos'],
            ['title' => 'Autorização de Saída do País', 'url' => '/minutas/viagens-deslocacoes/autorizacao-saida-pais-menor'],
            ['title' => 'Dívida de Pensão de Alimentos', 'url' => '/minutas/notificacoes-alimentos/divida-pensao-alimentos'],
        ],
        'tools' => [
            ['title' => 'Acordo Parental Digital', 'url' => '/acordo-parental-digital-automatico', 'desc' => 'Crie o seu acordo parental online, passo a passo'],
            ['title' => 'Simulador Pensão de Alimentos', 'url' => '/simulador-pensao-alimentos', 'desc' => 'Calcule um valor indicativo de pensão de alimentos'],
            ['title' => 'Simulador IRS', 'url' => '/simulador-irs', 'desc' => 'Simule o IRS após separação'],
        ],
    ],
    'Psicólogo' => [
        'articles' => ['psicologo-separacao-familia', 'co-parentalidade-positiva', 'rotina-estavel-duas-casas', 'problemas-comuns-co-parentalidade', 'comunicacao-ex-parceiro'],
        'minutas' => [
            ['title' => 'Comunicação de Saúde/Alergia', 'url' => '/minutas/saude-bem-estar/comunicacao-saude-alergia'],
            ['title' => 'Plano de Férias Anual', 'url' => '/minutas/alteracoes-guarda/plano-ferias-filhos'],
        ],
        'tools' => [
            ['title' => 'Acordo Parental Digital', 'url' => '/acordo-parental-digital-automatico', 'desc' => 'Crie o seu acordo parental online, passo a passo'],
        ],
    ],
];

// Get related content for this professional's typology
$tipologia = $prof['tipologia'] ?? 'Mediador Familiar';
$related = $relatedContent[$tipologia] ?? $relatedContent['Mediador Familiar'];

// Build related blog articles
$relatedArticles = [];
foreach ($related['articles'] as $articleSlug) {
    foreach ($blogPosts as $post) {
        if ($post['slug'] === $articleSlug) {
            $relatedArticles[] = $post;
            break;
        }
    }
}

// Calculate nearby professionals (3 closest, same tipologia preferred)
$nearby = [];
if ($prof && $prof['lat'] && $prof['lng']) {
    foreach ($allProfissionais as $other) {
        if ($other['id'] === $prof['id'] && $other['tipologia'] === $prof['tipologia']) continue;
        if (empty($other['lat']) || empty($other['lng'])) continue;
        $dist = calculateDistance($prof['lat'], $prof['lng'], $other['lat'], $other['lng']);
        $nearby[] = ['prof' => $other, 'distance' => $dist];
    }
    usort($nearby, function($a, $b) { return $a['distance'] <=> $b['distance']; });
}
// If no geo data, find same-district professionals
if (empty($nearby) && $prof) {
    foreach ($allProfissionais as $other) {
        if ($other['id'] === $prof['id'] && $other['tipologia'] === $prof['tipologia']) continue;
        if ($other['distrito'] === $prof['distrito']) {
            $nearby[] = ['prof' => $other, 'distance' => null];
        }
    }
}
$nearby = array_slice($nearby, 0, 3);

// ── Badge class helper ─────────────────────────────────────────────────
function getBadgeClass($tipologia) {
    if ($tipologia === 'Advogado') return 'badge-advogado';
    if ($tipologia === 'Mediador Familiar') return 'badge-mediador';
    return 'badge-psicologo';
}

// ── Page title ─────────────────────────────────────────────────────────
if ($prof) {
    $pageTitle = htmlspecialchars($prof['nome']) . ' — ' . htmlspecialchars($prof['tipologia']) . ' | Elios';
    $pageDesc = htmlspecialchars($prof['nome']) . ', ' . htmlspecialchars($prof['tipologia']) . ' em ' . htmlspecialchars($prof['localidade'] ?? 'Portugal') . '. Encontre contactos e informações no diretório Elios.';
} else {
    $pageTitle = 'Profissional não encontrado — Elios';
    $pageDesc = 'O profissional que procura não foi encontrado no nosso diretório.';
}
?>
<!DOCTYPE html>
<html lang="pt-pt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=AW-17957417918"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'AW-17957417918');
      gtag('config', 'G-9QCKJQ0TMZ');
    </script>
    <title><?= $pageTitle ?></title>
    <meta name="description" content="<?= $pageDesc ?>">
    <meta name="theme-color" content="#3B82F6">
    <?php if ($prof): ?>
    <link rel="canonical" href="https://elios.pt/profissional/<?= htmlspecialchars($prof['slug']) ?>">
    <meta property="og:title" content="<?= $pageTitle ?>">
    <meta property="og:description" content="<?= $pageDesc ?>">
    <meta property="og:url" content="https://elios.pt/profissional/<?= htmlspecialchars($prof['slug']) ?>">
    <?php endif; ?>
    <meta property="og:image" content="https://elios.pt/og-image.png">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_PT">
    <meta property="og:site_name" content="Elios">
    <link rel="stylesheet" href="/css/tailwind.css?v=3">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
    <noscript><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background: #fff; color: #0f172a; }

        /* Badges */
        .badge-advogado { background: #dbeafe; color: #1e40af; }
        .badge-mediador { background: #dcfce7; color: #166534; }
        .badge-psicologo { background: #ffedd5; color: #9a3412; }

        /* Contact CTA buttons */
        .contact-btn {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem 1.25rem;
            border-radius: 1rem;
            min-height: 3.5rem;
            text-decoration: none;
            color: #fff;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            transition: transform 0.1s, opacity 0.1s;
        }
        .contact-btn:active {
            transform: scale(0.98);
            opacity: 0.9;
        }
        .contact-btn svg { width: 1.5rem; height: 1.5rem; flex-shrink: 0; }
        .contact-btn-phone { background: #2563eb; }
        .contact-btn-email { background: #059669; }
        .contact-btn-website {
            background: transparent;
            color: #0f172a;
            border: 2px solid #e2e8f0;
            box-shadow: none;
        }

        /* Tags */
        .tag {
            display: inline-block;
            font-size: 0.75rem;
            font-weight: 500;
            padding: 0.375rem 0.75rem;
            background: #f1f5f9;
            color: #475569;
            border-radius: 9999px;
        }
        .tag-blue { background: #eff6ff; color: #1d4ed8; }

        /* Section divider */
        .section-divider {
            border: none;
            border-top: 1px solid #f1f5f9;
            margin: 0;
        }

        /* Nearby card */
        .nearby-card {
            display: block;
            padding: 0.875rem 0;
            text-decoration: none;
            color: inherit;
            border-bottom: 1px solid #f1f5f9;
        }
        .nearby-card:last-child { border-bottom: none; }

        /* Resource link */
        .resource-link {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem 0;
            text-decoration: none;
            color: inherit;
            border-bottom: 1px solid #f8fafc;
        }
        .resource-link:last-child { border-bottom: none; }
        .resource-icon {
            width: 2rem;
            height: 2rem;
            border-radius: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
        }

        /* Max width container */
        .page-container {
            max-width: 640px;
            margin: 0 auto;
        }

        /* Breadcrumb */
        .breadcrumb { display: flex; align-items: center; gap: 0.375rem; font-size: 0.8125rem; color: #94a3b8; flex-wrap: wrap; }
        .breadcrumb a { color: #94a3b8; text-decoration: none; }
        .breadcrumb a:hover { color: #3b82f6; }
        .breadcrumb svg { width: 0.875rem; height: 0.875rem; }
    </style>
    <?php if ($prof): ?>
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "<?= htmlspecialchars($prof['nome'], ENT_QUOTES) ?>",
        "jobTitle": "<?= htmlspecialchars($prof['tipologia'], ENT_QUOTES) ?>",
        <?php if ($prof['email']): ?>"email": "<?= htmlspecialchars($prof['email'], ENT_QUOTES) ?>",<?php endif; ?>
        <?php if ($prof['telemovel'] || $prof['telefone']): ?>"telephone": "<?= htmlspecialchars($prof['telemovel'] ?: $prof['telefone'], ENT_QUOTES) ?>",<?php endif; ?>
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "<?= htmlspecialchars($prof['morada'], ENT_QUOTES) ?>",
            "postalCode": "<?= htmlspecialchars($prof['codigo_postal'], ENT_QUOTES) ?>",
            "addressLocality": "<?= htmlspecialchars($prof['localidade'] ?? '', ENT_QUOTES) ?>",
            "addressRegion": "<?= htmlspecialchars($prof['distrito'] ?? '', ENT_QUOTES) ?>",
            "addressCountry": "PT"
        }
    }
    </script>
    <?php endif; ?>
</head>
<body>

<div id="site-nav"></div>

<main class="pt-24 pb-12 px-5">
    <div class="page-container">

<?php if (!$prof): ?>
        <!-- 404 -->
        <div class="text-center py-16">
            <svg class="w-20 h-20 mx-auto mb-6" style="color:#cbd5e1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <h1 class="text-2xl font-bold mb-2">Profissional não encontrado</h1>
            <p style="color:#64748b" class="mb-6">O profissional que procura não existe no nosso diretório.</p>
            <a href="/profissionais" class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold" style="border-radius:0.75rem">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                Voltar ao diretório
            </a>
        </div>
        <script>
        if (typeof gtag === 'function') {
            gtag('event', 'profissional_404', {
                slug_pedido: <?= json_encode($slug) ?>,
                referrer: document.referrer || 'direto'
            });
        }
        </script>
<?php else: ?>

        <!-- Breadcrumb -->
        <nav class="mb-5">
            <ol class="breadcrumb">
                <li><a href="/profissionais">Diretório</a></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></li>
                <?php if ($prof['distrito']): ?>
                <li><a href="/profissionais/<?= slugify($prof['distrito']) ?>"><?= htmlspecialchars($prof['distrito']) ?></a></li>
                <li><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></li>
                <?php endif; ?>
                <li style="color:#334155;font-weight:500" class="truncate"><?= htmlspecialchars($prof['nome']) ?></li>
            </ol>
        </nav>

        <!-- Header -->
        <header class="mb-6">
            <span class="inline-block text-xs font-semibold px-3 py-1.5 rounded-full mb-2 <?= getBadgeClass($prof['tipologia']) ?>"><?= htmlspecialchars($prof['tipologia']) ?></span>
            <h1 class="text-2xl font-extrabold tracking-tight mb-1"><?= htmlspecialchars($prof['nome']) ?></h1>
            <?php if ($prof['localidade'] || $prof['distrito']): ?>
            <p style="color:#64748b"><?= htmlspecialchars(($prof['localidade'] ?? '') . ($prof['distrito'] ? ', ' . $prof['distrito'] : '')) ?></p>
            <?php endif; ?>
        </header>

        <!-- Contactos: CTAs grandes -->
        <section class="mb-6" style="display:flex;flex-direction:column;gap:0.75rem">
            <?php if ($prof['telemovel']): ?>
            <a href="tel:+351<?= $prof['telemovel'] ?>" onclick="trackClick('profissional_click_telefone')" class="contact-btn contact-btn-phone">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <div>
                    <span style="font-size:0.8125rem;opacity:0.8;display:block">Ligar</span>
                    <span style="font-size:1.125rem;font-weight:700"><?= htmlspecialchars($prof['telemovel']) ?></span>
                </div>
            </a>
            <?php endif; ?>

            <?php if ($prof['telefone']): ?>
            <a href="tel:+351<?= $prof['telefone'] ?>" onclick="trackClick('profissional_click_telefone')" class="contact-btn contact-btn-phone">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                <div>
                    <span style="font-size:0.8125rem;opacity:0.8;display:block">Telefone</span>
                    <span style="font-size:1.125rem;font-weight:700"><?= htmlspecialchars($prof['telefone']) ?></span>
                </div>
            </a>
            <?php endif; ?>

            <?php if ($prof['email']): ?>
            <a href="mailto:<?= htmlspecialchars($prof['email']) ?>" onclick="trackClick('profissional_click_email')" class="contact-btn contact-btn-email">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                <div style="min-width:0">
                    <span style="font-size:0.8125rem;opacity:0.8;display:block">Enviar email</span>
                    <span style="font-size:1rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block"><?= htmlspecialchars($prof['email']) ?></span>
                </div>
            </a>
            <?php endif; ?>

            <?php if (!empty($prof['website'])): ?>
            <a href="<?= htmlspecialchars($prof['website']) ?>" target="_blank" rel="noopener" onclick="trackClick('profissional_click_website')" class="contact-btn contact-btn-website">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color:#64748b"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
                <div>
                    <span style="font-size:0.8125rem;color:#94a3b8;display:block">Website</span>
                    <span style="font-size:1rem;font-weight:600;color:#0f172a">Ver website</span>
                </div>
                <svg style="width:1rem;height:1rem;color:#94a3b8;margin-left:auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
            </a>
            <?php endif; ?>
        </section>

        <hr class="section-divider">

        <!-- Morada -->
        <?php if ($prof['morada']): ?>
        <section class="py-6">
            <h2 class="font-bold mb-2">Morada</h2>
            <address style="color:#475569;font-style:normal;line-height:1.6">
                <?= htmlspecialchars($prof['morada']) ?>
                <?php if ($prof['codigo_postal']): ?>
                <br><?= htmlspecialchars($prof['codigo_postal']) ?> <?= htmlspecialchars($prof['localidade'] ?? '') ?>
                <?php endif; ?>
            </address>
            <a href="https://www.google.com/maps/search/?api=1&query=<?= urlencode($prof['morada'] . ', ' . ($prof['codigo_postal'] ?? '') . ' ' . ($prof['localidade'] ?? '') . ', Portugal') ?>" target="_blank" rel="noopener" style="color:#2563eb;font-size:0.875rem;font-weight:600;display:inline-flex;align-items:center;gap:0.375rem;margin-top:0.625rem;text-decoration:none">
                <svg style="width:1rem;height:1rem" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                Abrir no Google Maps
            </a>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Municípios (mediadores) -->
        <?php if (!empty($prof['municipios'])): ?>
        <section class="py-6">
            <h2 class="font-bold mb-1">Municípios de Atuação</h2>
            <p style="font-size:0.8125rem;color:#94a3b8;margin-bottom:0.75rem">Inscrito para atuar nestes municípios:</p>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
                <?php foreach ($prof['municipios'] as $mun): ?>
                <span class="tag"><?= htmlspecialchars($mun) ?></span>
                <?php endforeach; ?>
            </div>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Especialidades (advogados) -->
        <?php if (!empty($prof['especialidades'])): ?>
        <section class="py-6">
            <h2 class="font-bold mb-3">Especialidades</h2>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
                <?php foreach ($prof['especialidades'] as $esp): ?>
                <span class="tag tag-blue"><?= htmlspecialchars($esp) ?></span>
                <?php endforeach; ?>
            </div>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Consulta online + Designação (psicólogos) -->
        <?php if ($prof['tipologia'] === 'Psicólogo' && (!empty($prof['online']) || !empty($prof['designacao']))): ?>
        <section class="py-6">
            <h2 class="font-bold mb-3">Informação Adicional</h2>
            <?php if (!empty($prof['online'])): ?>
            <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem">
                <div class="resource-icon" style="background:#dcfce7">
                    <svg style="width:1rem;height:1rem;color:#16a34a" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                </div>
                <span style="font-size:0.875rem;font-weight:600;color:#15803d">Disponível para consulta online</span>
            </div>
            <?php endif; ?>
            <?php if (!empty($prof['designacao'])): ?>
            <div style="display:flex;align-items:center;gap:0.75rem">
                <div class="resource-icon" style="background:#f1f5f9">
                    <svg style="width:1rem;height:1rem;color:#64748b" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                </div>
                <div>
                    <span style="font-size:0.75rem;color:#94a3b8;font-weight:600;text-transform:uppercase;display:block">Clínica / Consultório</span>
                    <span style="font-size:0.875rem;font-weight:600;color:#334155"><?= htmlspecialchars($prof['designacao']) ?></span>
                </div>
            </div>
            <?php endif; ?>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Profissionais Próximos -->
        <?php if (!empty($nearby)): ?>
        <section class="py-6">
            <h2 class="font-bold mb-2">Profissionais Próximos</h2>
            <div>
                <?php foreach ($nearby as $n): ?>
                <a href="/profissional/<?= htmlspecialchars($n['prof']['slug']) ?>" class="nearby-card">
                    <p style="font-weight:600;font-size:0.9375rem;color:#0f172a"><?= htmlspecialchars($n['prof']['nome']) ?></p>
                    <div style="display:flex;align-items:center;gap:0.5rem;margin-top:0.25rem">
                        <span class="inline-block text-xs font-medium px-2 py-0.5 rounded-full <?= getBadgeClass($n['prof']['tipologia']) ?>"><?= htmlspecialchars($n['prof']['tipologia']) ?></span>
                        <?php if ($n['distance'] !== null): ?>
                        <span style="font-size:0.75rem;color:#94a3b8"><?= number_format($n['distance'], 1, ',', '.') ?> km</span>
                        <?php else: ?>
                        <span style="font-size:0.75rem;color:#94a3b8"><?= htmlspecialchars($n['prof']['localidade'] ?? '') ?></span>
                        <?php endif; ?>
                    </div>
                </a>
                <?php endforeach; ?>
            </div>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Recursos Relacionados (artigos + minutas + ferramentas) -->
        <?php
        $hasResources = !empty($relatedArticles) || !empty($related['minutas']) || !empty($related['tools']);
        if ($hasResources):
        ?>
        <section class="py-6">
            <h2 class="font-bold mb-3">Recursos Relacionados</h2>

            <?php if (!empty($related['tools'])): ?>
            <?php foreach ($related['tools'] as $tool): ?>
            <a href="<?= htmlspecialchars($tool['url']) ?>" class="resource-link">
                <div class="resource-icon" style="background:#fff7ed">
                    <svg style="width:1rem;height:1rem;color:#ea580c" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <div style="min-width:0;flex:1">
                    <p style="font-size:0.875rem;font-weight:600;color:#0f172a"><?= htmlspecialchars($tool['title']) ?></p>
                    <p style="font-size:0.75rem;color:#94a3b8"><?= htmlspecialchars($tool['desc']) ?></p>
                </div>
                <svg style="width:1rem;height:1rem;color:#cbd5e1;flex-shrink:0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </a>
            <?php endforeach; ?>
            <?php endif; ?>

            <?php if (!empty($related['minutas'])): ?>
            <?php foreach ($related['minutas'] as $minuta): ?>
            <a href="<?= htmlspecialchars($minuta['url']) ?>" class="resource-link">
                <div class="resource-icon" style="background:#eff6ff">
                    <svg style="width:1rem;height:1rem;color:#2563eb" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                </div>
                <span style="font-size:0.875rem;font-weight:600;color:#0f172a;flex:1"><?= htmlspecialchars($minuta['title']) ?></span>
                <svg style="width:1rem;height:1rem;color:#cbd5e1;flex-shrink:0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </a>
            <?php endforeach; ?>
            <?php endif; ?>

            <?php if (!empty($relatedArticles)): ?>
            <?php foreach ($relatedArticles as $article): ?>
            <a href="<?= htmlspecialchars($article['url']) ?>" class="resource-link">
                <?php if (!empty($article['image'])): ?>
                <img src="<?= htmlspecialchars($article['image']) ?>" alt="" style="width:2.5rem;height:2.5rem;border-radius:0.5rem;object-fit:cover;flex-shrink:0" loading="lazy">
                <?php else: ?>
                <div class="resource-icon" style="background:#f1f5f9">
                    <svg style="width:1rem;height:1rem;color:#64748b" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path></svg>
                </div>
                <?php endif; ?>
                <div style="min-width:0;flex:1">
                    <p style="font-size:0.875rem;font-weight:600;color:#0f172a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden"><?= htmlspecialchars($article['title']) ?></p>
                    <?php if (!empty($article['readTime'])): ?>
                    <p style="font-size:0.75rem;color:#94a3b8;margin-top:0.125rem"><?= htmlspecialchars($article['readTime']) ?> min de leitura</p>
                    <?php endif; ?>
                </div>
                <svg style="width:1rem;height:1rem;color:#cbd5e1;flex-shrink:0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </a>
            <?php endforeach; ?>
            <?php endif; ?>
        </section>
        <hr class="section-divider">
        <?php endif; ?>

        <!-- Fonte -->
        <footer class="py-6" style="font-size:0.75rem;color:#94a3b8;line-height:1.6">
            Dados provenientes de fontes oficiais públicas.
            <?php if ($prof['tipologia'] === 'Mediador Familiar'): ?>
            Fonte: Sistema de Mediação Familiar (SMF/DGPJ).
            <?php elseif ($prof['tipologia'] === 'Advogado'): ?>
            Fonte: Pod Advogar — Ordem dos Advogados. Advogados com especialidade declarada em Direito da Família e Menores.
            <?php elseif ($prof['tipologia'] === 'Psicólogo'): ?>
            Fonte: Cheque Psicólogo — Ordem dos Psicólogos Portugueses (dados.gov.pt). Psicólogos clínicos e da saúde certificados.
            <?php endif; ?>
            Última atualização verificada em março de 2026.
        </footer>

<?php endif; ?>

    </div>
</main>

<div id="site-footer"></div>
<script src="/js/site-components.js"></script>

<?php if ($prof): ?>
<script>
    // GA4 tracking
    function trackClick(eventName) {
        if (typeof gtag === 'function') {
            gtag('event', eventName, {
                profissional_nome: <?= json_encode($prof['nome']) ?>,
                tipologia: <?= json_encode($prof['tipologia']) ?>,
                distrito: <?= json_encode($prof['distrito'] ?? '') ?>
            });
        }
    }

    // Track page view
    if (typeof gtag === 'function') {
        gtag('event', 'profissional_view', {
            profissional_nome: <?= json_encode($prof['nome']) ?>,
            tipologia: <?= json_encode($prof['tipologia']) ?>,
            distrito: <?= json_encode($prof['distrito'] ?? '') ?>
        });
    }
</script>
<?php endif; ?>

</body>
</html>
