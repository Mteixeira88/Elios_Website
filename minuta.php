<?php
/**
 * Elios - Individual Minuta Template Landing Page
 *
 * Serves SEO-optimized landing pages for each minuta template.
 * URL: /minutas/{categoria}/{slug} -> minuta.php?categoria={categoria}&slug={slug}
 */

// ============================================
// Template Data
// ============================================

$TEMPLATES = [
    'autorizacao-saida-pais-menor' => [
        'id' => 'autorizacao_saida_pais',
        'title' => 'Autorização de Saída do País para Menor',
        'description' => 'Minuta gratuita de autorização de saída do país para menor. Documento obrigatório para viagem ao estrangeiro sem um dos pais. Pronto a preencher e imprimir.',
        'keywords' => 'autorização saída país menor, autorização viagem criança estrangeiro, minuta saída país menor',
    ],
    'comunicacao-viagem-nacional' => [
        'id' => 'comunicacao_viagem_nacional',
        'title' => 'Comunicação de Viagem Nacional',
        'description' => 'Minuta gratuita para comunicar viagem nacional com menor ao outro progenitor. Inclui local de estadia e contacto de emergência.',
        'keywords' => 'comunicação viagem nacional menor, informar viagem filho, minuta viagem nacional',
    ],
    'pedido-reembolso-despesas' => [
        'id' => 'comunicacao_despesa',
        'title' => 'Pedido de Reembolso de Despesas',
        'description' => 'Minuta gratuita de pedido de reembolso de despesas com filhos. Solicite o pagamento da parte do outro progenitor nas despesas partilhadas.',
        'keywords' => 'pedido reembolso despesas filhos, minuta reembolso despesas, despesas partilhadas separação',
    ],
    'proposta-despesa-extraordinaria' => [
        'id' => 'pedido_autorizacao_despesa',
        'title' => 'Proposta de Despesa Extraordinária',
        'description' => 'Minuta gratuita para propor despesa extraordinária ao outro progenitor. Peça autorização para despesas fora do habitual.',
        'keywords' => 'proposta despesa extraordinária filhos, autorização despesa extra, minuta despesa extraordinária',
    ],
    'acesso-informacao-escolar' => [
        'id' => 'acesso_info_escolar',
        'title' => 'Requerimento de Acesso a Informação Escolar',
        'description' => 'Minuta gratuita de requerimento de acesso a informação escolar do menor. Exerça o direito de acesso às notas, faltas e reuniões.',
        'keywords' => 'acesso informação escolar menor, requerimento escola pais separados, direito informação escolar',
    ],
    'autorizacao-recolha-escola' => [
        'id' => 'autorizacao_recolha',
        'title' => 'Autorização de Recolha na Escola',
        'description' => 'Minuta gratuita de autorização de recolha de menor na escola por terceiro. Autorize familiares ou outros a buscar a criança.',
        'keywords' => 'autorização recolha escola, autorização buscar criança escola, minuta recolha menor',
    ],
    'consentimento-ato-medico-menor' => [
        'id' => 'consentimento_ato_medico',
        'title' => 'Consentimento para Ato Médico de Menor',
        'description' => 'Minuta gratuita de consentimento para ato médico de menor. Autorize tratamentos, consultas ou cirurgias para o seu filho.',
        'keywords' => 'consentimento ato médico menor, autorização médica criança, minuta consentimento médico',
    ],
    'comunicacao-saude-alergia' => [
        'id' => 'comunicacao_diagnostico_alergia',
        'title' => 'Comunicação de Diagnóstico ou Alergia',
        'description' => 'Minuta gratuita para comunicar diagnóstico médico ou alergia do menor ao outro progenitor. Partilhe informação de saúde importante.',
        'keywords' => 'comunicação diagnóstico menor, comunicar alergia criança, minuta saúde menor',
    ],
    'troca-dias-guarda' => [
        'id' => 'proposta_troca_guarda',
        'title' => 'Proposta de Troca Temporária de Dias de Guarda',
        'description' => 'Minuta gratuita para propor troca temporária de dias de guarda. Solicite alteração pontual ao calendário de custódia.',
        'keywords' => 'troca dias guarda, proposta alteração custódia, minuta troca guarda',
    ],
    'plano-ferias-filhos' => [
        'id' => 'acordo_ferias_anual',
        'title' => 'Plano de Férias Anual para Filhos',
        'description' => 'Minuta gratuita de plano de férias anual para filhos de pais separados. Organize Páscoa, verão e Natal de forma clara.',
        'keywords' => 'plano férias filhos separação, férias crianças pais separados, minuta plano férias',
    ],
    'incumprimento-horario-guarda' => [
        'id' => 'notificacao_atraso',
        'title' => 'Notificação de Incumprimento de Horário',
        'description' => 'Minuta gratuita de notificação de incumprimento de horário de guarda. Registe formalmente atrasos na entrega ou recolha do menor.',
        'keywords' => 'incumprimento horário guarda, atraso entrega menor, notificação incumprimento',
    ],
    'divida-pensao-alimentos' => [
        'id' => 'notificacao_divida_alimentos',
        'title' => 'Interpelação de Dívida de Pensão de Alimentos',
        'description' => 'Minuta gratuita de interpelação por dívida de pensão de alimentos. Notifique formalmente o incumprimento do pagamento.',
        'keywords' => 'dívida pensão alimentos, interpelação pensão alimentos, incumprimento pensão alimentos',
    ],
    'mudanca-morada' => [
        'id' => 'notificacao_mudanca_morada',
        'title' => 'Notificação de Mudança de Morada',
        'description' => 'Minuta gratuita de notificação de mudança de morada ao outro progenitor. Comunique a alteração de residência de forma formal.',
        'keywords' => 'notificação mudança morada, comunicar mudança residência, minuta mudança morada',
    ],
    'autorizacao-imagem-menor' => [
        'id' => 'autorizacao_imagem',
        'title' => 'Autorização de Uso de Imagem de Menor',
        'description' => 'Minuta gratuita de autorização de uso de imagem de menor. Autorize ou recuse a publicação de fotos da criança.',
        'keywords' => 'autorização imagem menor, autorização fotos criança, minuta uso imagem menor',
    ],
];

$TEMPLATE_TO_CATEGORY = [
    'autorizacao_saida_pais' => 'travel',
    'comunicacao_viagem_nacional' => 'travel',
    'comunicacao_despesa' => 'expenses',
    'pedido_autorizacao_despesa' => 'expenses',
    'acesso_info_escolar' => 'school',
    'autorizacao_recolha' => 'school',
    'consentimento_ato_medico' => 'health',
    'comunicacao_diagnostico_alergia' => 'health',
    'proposta_troca_guarda' => 'regime',
    'acordo_ferias_anual' => 'regime',
    'notificacao_atraso' => 'compliance',
    'notificacao_divida_alimentos' => 'compliance',
    'notificacao_mudanca_morada' => 'compliance',
    'autorizacao_imagem' => 'misc',
];

$CATEGORY_NAMES = [
    'travel' => 'Viagens e Deslocações',
    'expenses' => 'Despesas Extraordinárias',
    'school' => 'Escola e Educação',
    'health' => 'Saúde e Bem-Estar',
    'regime' => 'Alterações e Guarda',
    'compliance' => 'Notificações e Alimentos',
    'misc' => 'Outros e Autorizações',
];

$CATEGORY_SLUGS = [
    'travel' => 'viagens-deslocacoes',
    'expenses' => 'despesas-extraordinarias',
    'school' => 'escola-educacao',
    'health' => 'saude-bem-estar',
    'regime' => 'alteracoes-guarda',
    'compliance' => 'notificacoes-alimentos',
    'misc' => 'outros-autorizacoes',
];

// Reverse lookup: category slug → category ID
$CATEGORY_SLUG_TO_ID = array_flip($CATEGORY_SLUGS);

// Category descriptions for SEO
$CATEGORY_DESCRIPTIONS = [
    'travel' => 'Minutas gratuitas para viagens e deslocações com menores. Autorização de saída do país e comunicação de viagem nacional.',
    'expenses' => 'Minutas gratuitas para despesas extraordinárias com filhos. Pedido de reembolso e proposta de despesa extra.',
    'school' => 'Minutas gratuitas para escola e educação. Acesso a informação escolar e autorização de recolha na escola.',
    'health' => 'Minutas gratuitas para saúde e bem-estar de menores. Consentimento para ato médico e comunicação de diagnóstico.',
    'regime' => 'Minutas gratuitas para alterações de guarda. Proposta de troca de dias e plano de férias anual.',
    'compliance' => 'Minutas gratuitas para notificações legais. Incumprimento de horário, dívida de pensão de alimentos e mudança de morada.',
    'misc' => 'Minutas gratuitas para outras autorizações. Autorização de uso de imagem de menor.',
];

// ============================================
// Route: Category page or Template page
// ============================================

$categorySlug = isset($_GET['categoria']) ? preg_replace('/[^a-z0-9\-]/', '', strtolower($_GET['categoria'])) : '';
$slug = isset($_GET['slug']) ? preg_replace('/[^a-z0-9\-]/', '', strtolower($_GET['slug'])) : '';

// Validate category slug
if (!isset($CATEGORY_SLUG_TO_ID[$categorySlug])) {
    header('Location: /minutas-gratuitas', true, 301);
    exit;
}

$categoryId = $CATEGORY_SLUG_TO_ID[$categorySlug];
$categoryName = $CATEGORY_NAMES[$categoryId] ?? 'Outros';
$isCategoryPage = empty($slug);

if ($isCategoryPage) {
    // Category listing page
    $pageTitle = htmlspecialchars($categoryName) . ' | Minutas Gratuitas | Elios';
    $pageDescription = htmlspecialchars($CATEGORY_DESCRIPTIONS[$categoryId] ?? '');
    $pageKeywords = htmlspecialchars(strtolower($categoryName) . ', minutas gratuitas, documentos legais família');
    $canonicalUrl = 'https://elios.pt/minutas/' . $categorySlug;
    $ogImage = 'https://elios.pt/og-image.png';
    $template = null;
    $templateId = null;

    // Collect templates in this category
    $categoryTemplates = [];
    foreach ($TEMPLATES as $tplSlug => $tpl) {
        $tplCatId = $TEMPLATE_TO_CATEGORY[$tpl['id']] ?? 'misc';
        if ($tplCatId === $categoryId) {
            $tpl['url_slug'] = $tplSlug;
            $categoryTemplates[] = $tpl;
        }
    }
} else {
    // Individual template page
    if (!isset($TEMPLATES[$slug])) {
        header('Location: /minutas/' . $categorySlug, true, 301);
        exit;
    }

    $template = $TEMPLATES[$slug];
    $templateId = $template['id'];
    $expectedCategoryId = $TEMPLATE_TO_CATEGORY[$templateId] ?? 'misc';
    $expectedCategorySlug = $CATEGORY_SLUGS[$expectedCategoryId] ?? '';

    // Redirect if category slug is wrong
    if ($categorySlug !== $expectedCategorySlug) {
        header('Location: /minutas/' . $expectedCategorySlug . '/' . $slug, true, 301);
        exit;
    }

    $pageTitle = htmlspecialchars($template['title']) . ' | Minuta Gratuita | Elios';
    $pageDescription = htmlspecialchars($template['description']);
    $pageKeywords = htmlspecialchars($template['keywords']);
    $canonicalUrl = 'https://elios.pt/minutas/' . $expectedCategorySlug . '/' . $slug;
    $ogImage = 'https://elios.pt/og-image.png';
}

?>
<!DOCTYPE html>
<html lang="pt-pt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $pageTitle; ?></title>
    <meta name="description" content="<?php echo $pageDescription; ?>">
    <meta name="keywords" content="<?php echo $pageKeywords; ?>">
    <meta name="theme-color" content="#3B82F6">
    <link rel="canonical" href="<?php echo $canonicalUrl; ?>">
    <meta property="og:title" content="<?php echo $pageTitle; ?>">
    <meta property="og:description" content="<?php echo $pageDescription; ?>">
    <meta property="og:image" content="<?php echo $ogImage; ?>">
    <meta property="og:url" content="<?php echo $canonicalUrl; ?>">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_PT">
    <meta property="og:site_name" content="Elios">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?php echo $pageTitle; ?>">
    <meta name="twitter:description" content="<?php echo $pageDescription; ?>">
    <meta name="twitter:image" content="<?php echo $ogImage; ?>">
    <link rel="stylesheet" href="/css/tailwind.css?v=3">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
    <noscript><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
    <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Outlined" rel="stylesheet" media="print" onload="this.media='all'">
    <noscript><link href="https://fonts.googleapis.com/icon?family=Material+Icons+Outlined" rel="stylesheet"></noscript>
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; scroll-behavior: smooth; }
        .gradient-text { background: linear-gradient(90deg, #3B82F6, #F97316); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .hero-gradient { background: linear-gradient(135deg, #1E3A8A 0%, #3B82F6 50%, #60A5FA 100%); }
        .scroll-reveal { opacity: 0; transform: translateY(30px); transition: all 1s ease-out; }
        .scroll-reveal.visible { opacity: 1; transform: translateY(0); }
        .category-card { transition: all 0.3s ease; cursor: pointer; }
        .category-card:hover { transform: translateY(-4px); box-shadow: 0 20px 40px -12px rgba(0,0,0,0.12); }
        .category-card.selected { ring: 2px; box-shadow: 0 0 0 3px #3B82F6; }
        .template-card { transition: all 0.2s ease; cursor: pointer; }
        .template-card:hover { transform: translateY(-2px); box-shadow: 0 10px 25px -8px rgba(0,0,0,0.1); }
        .field-group { margin-bottom: 1.25rem; }
        .field-label { display: block; font-size: 0.875rem; font-weight: 600; color: #334155; margin-bottom: 0.375rem; }
        .field-info { font-size: 0.75rem; color: #64748B; margin-bottom: 0.375rem; }
        .field-input {
            width: 100%;
            padding: 0.75rem 1rem;
            border: 1.5px solid #E2E8F0;
            border-radius: 0.75rem;
            font-size: 0.9375rem;
            font-family: 'Plus Jakarta Sans', sans-serif;
            background: white;
            color: #0F172A;
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        .field-input:focus {
            outline: none;
            border-color: #3B82F6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
        }
        .field-input::placeholder { color: #94A3B8; }
        .field-textarea { resize: vertical; min-height: 100px; }
        .field-error {
            display: none;
            color: #EF4444;
            font-size: 0.8rem;
            margin-top: 4px;
            font-weight: 500;
        }
        .field-input-error {
            border-color: #EF4444 !important;
            box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.15) !important;
        }
        .field-input-error:focus {
            border-color: #EF4444 !important;
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2) !important;
        }
        .info-text-box {
            padding: 0.75rem 1rem;
            background: #F1F5F9;
            border-radius: 0.75rem;
            font-size: 0.875rem;
            color: #475569;
        }
        @media (prefers-color-scheme: dark) {
            .field-label { color: #CBD5E1; }
            .field-input {
                background: #1E293B;
                border-color: #334155;
                color: #F1F5F9;
            }
            .field-input:focus {
                border-color: #60A5FA;
                box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.2);
            }
            .field-input::placeholder { color: #64748B; }
            .info-text-box { background: #1E293B; color: #94A3B8; }
        }
        .fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .dropdown-menu { display: none; position: absolute; top: 100%; left: 50%; transform: translateX(-50%); min-width: 220px; padding-top: 0.5rem; }
        .dropdown-trigger:hover .dropdown-menu { display: block; }
    </style>
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "LegalService",
        "name": "<?php echo $isCategoryPage ? htmlspecialchars($categoryName) : htmlspecialchars($template['title']); ?> - Elios",
        "description": "<?php echo $pageDescription; ?>",
        "url": "<?php echo $canonicalUrl; ?>",
        "areaServed": {
            "@type": "Country",
            "name": "Portugal"
        },
        "serviceType": "Document Template",
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "EUR"
        },
        "provider": {
            "@type": "Organization",
            "name": "Elios",
            "url": "https://elios.pt"
        }
    }
    </script>
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Minutas Gratuitas",
                "item": "https://elios.pt/minutas-gratuitas"
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": "<?php echo htmlspecialchars($categoryName); ?>",
                "item": "https://elios.pt/minutas/<?php echo htmlspecialchars($CATEGORY_SLUGS[$categoryId]); ?>"
            }
<?php if (!$isCategoryPage): ?>
            ,{
                "@type": "ListItem",
                "position": 3,
                "name": "<?php echo htmlspecialchars($template['title']); ?>",
                "item": "<?php echo $canonicalUrl; ?>"
            }
<?php endif; ?>
        ]
    }
    </script>
</head>
<body class="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-x-hidden">

    <!-- Navigation (injected by site-components.js) -->
    <div id="site-nav"></div>

    <!-- HERO -->
    <section class="pt-32 pb-16 px-6 hero-gradient text-white">
        <div class="max-w-4xl mx-auto">
            <!-- Breadcrumb -->
            <nav class="flex items-center gap-2 text-sm text-blue-200 mb-6 flex-wrap" aria-label="Breadcrumb">
                <a href="/minutas-gratuitas" class="hover:text-white transition-colors">Minutas Gratuitas</a>
<?php if ($isCategoryPage): ?>
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                <span class="text-white font-semibold"><?php echo htmlspecialchars($categoryName); ?></span>
<?php else: ?>
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                <a href="/minutas/<?php echo htmlspecialchars($CATEGORY_SLUGS[$categoryId]); ?>" class="hover:text-white transition-colors"><?php echo htmlspecialchars($categoryName); ?></a>
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                <span class="text-white font-semibold"><?php echo htmlspecialchars($template['title']); ?></span>
<?php endif; ?>
            </nav>
<?php if ($isCategoryPage): ?>
            <span class="inline-block px-4 py-1 bg-white/20 text-white rounded-full text-[10px] font-black mb-6 uppercase tracking-widest"><?php echo count($categoryTemplates); ?> Minutas Gratuitas</span>
            <h1 class="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight"><?php echo htmlspecialchars($categoryName); ?></h1>
            <p class="text-xl text-blue-100 leading-relaxed font-medium max-w-2xl"><?php echo htmlspecialchars($CATEGORY_DESCRIPTIONS[$categoryId] ?? ''); ?></p>
<?php else: ?>
            <span class="inline-block px-4 py-1 bg-white/20 text-white rounded-full text-[10px] font-black mb-6 uppercase tracking-widest">Minuta Gratuita</span>
            <h1 class="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight"><?php echo htmlspecialchars($template['title']); ?></h1>
            <p class="text-xl text-blue-100 leading-relaxed font-medium max-w-2xl"><?php echo htmlspecialchars($template['description']); ?></p>
<?php endif; ?>
        </div>
    </section>

<?php if ($isCategoryPage): ?>
    <!-- CATEGORY TEMPLATE LISTING -->
    <section class="py-16 px-6">
        <div class="max-w-5xl mx-auto">
            <a href="/minutas-gratuitas" class="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-bold transition-colors text-sm uppercase tracking-widest mb-8">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
                Todas as Categorias
            </a>
            <div class="space-y-4">
<?php foreach ($categoryTemplates as $tpl): ?>
                <a href="/minutas/<?php echo htmlspecialchars($CATEGORY_SLUGS[$categoryId]); ?>/<?php echo htmlspecialchars($tpl['url_slug']); ?>" class="template-card bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[20px] p-6 flex items-start gap-5 no-underline text-inherit block">
                    <div class="flex-shrink-0 w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                        <span class="material-icons-outlined text-xl text-blue-600 dark:text-blue-400">description</span>
                    </div>
                    <div class="flex-1 min-w-0">
                        <h2 class="font-bold text-slate-900 dark:text-white mb-1"><?php echo htmlspecialchars($tpl['title']); ?></h2>
                        <p class="text-sm text-slate-500 dark:text-slate-400"><?php echo htmlspecialchars($tpl['description']); ?></p>
                    </div>
                    <svg class="w-5 h-5 text-slate-400 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                </a>
<?php endforeach; ?>
            </div>
        </div>
    </section>
<?php else: ?>
    <!-- INFO BANNER -->
    <section class="px-6 -mt-6 relative z-10">
        <div class="max-w-4xl mx-auto">
            <div class="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-2xl p-5 flex items-start gap-4">
                <div class="flex-shrink-0 w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-xl flex items-center justify-center">
                    <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                    <p class="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-1">O seu progresso é guardado localmente</p>
                    <p class="text-sm text-blue-700 dark:text-blue-300">Os dados que preencher ficam apenas no seu navegador (localStorage). Nenhuma informação é enviada para servidores. Ao limpar os dados do navegador, o progresso será perdido.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- MAIN CONTENT -->
    <section class="py-16 px-6">
        <div class="max-w-5xl mx-auto">
            <!-- FORM -->
            <div id="form-section" class="fade-in">
                <a href="/minutas/<?php echo htmlspecialchars($CATEGORY_SLUGS[$categoryId]); ?>" class="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-bold transition-colors text-sm uppercase tracking-widest mb-8">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
                    <?php echo htmlspecialchars($categoryName); ?>
                </a>
                <h2 id="form-title" class="text-3xl font-extrabold text-slate-900 dark:text-white mb-3"></h2>
                <p id="form-desc" class="text-slate-500 dark:text-slate-400 mb-10"></p>
                <div id="form-fields" class="bg-white dark:bg-slate-800 rounded-[24px] p-6 md:p-10 shadow-lg border border-slate-100 dark:border-slate-700">
                    <!-- Populated by JS -->
                </div>
                <div class="mt-8 flex flex-col sm:flex-row gap-4">
                    <button onclick="generateDocument()" id="generate-btn" class="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-extrabold text-lg hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3">
                        <span class="material-icons-outlined text-xl">description</span>
                        Gerar Documento
                    </button>
                    <button onclick="clearFormProgress()" class="py-4 px-6 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-sm">
                        Limpar Campos
                    </button>
                </div>
            </div>

            <!-- PREVIEW -->
            <div id="preview-section" class="hidden fade-in">
                <button onclick="goBackToForm()" class="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 font-bold transition-colors text-sm uppercase tracking-widest mb-8">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
                    Voltar ao Formulário
                </button>
                <h2 class="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">Pré-visualização do Documento</h2>
                <div class="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 rounded-2xl p-5 md:p-6 mb-6 shadow-sm">
                    <div class="flex items-start gap-3.5 mb-4">
                        <div class="w-10 h-10 min-w-[40px] bg-amber-100 dark:bg-amber-900/40 rounded-full flex items-center justify-center mt-0.5 shadow-inner">
                            <svg class="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>
                        </div>
                        <div class="flex-1">
                            <p class="text-amber-900 dark:text-amber-100 text-[15px] font-extrabold tracking-tight">Antes de descarregar</p>
                        </div>
                    </div>
                    <div class="space-y-3 ml-[54px]">
                        <div class="flex items-start gap-2.5">
                            <span class="text-amber-500 dark:text-amber-500 font-extrabold text-sm leading-5 min-w-[18px]">1.</span>
                            <p class="text-amber-900/85 dark:text-amber-100/80 text-[13px] leading-5">Reveja o documento com aten&ccedil;&atilde;o. Ap&oacute;s descarregar, pode voltar para <strong class="text-amber-900 dark:text-amber-100">editar os campos</strong> e gerar novamente.</p>
                        </div>
                        <div class="flex items-start gap-2.5">
                            <span class="text-amber-500 dark:text-amber-500 font-extrabold text-sm leading-5 min-w-[18px]">2.</span>
                            <p class="text-amber-900/85 dark:text-amber-100/80 text-[13px] leading-5">O Elios fornece apenas o modelo do documento. Todo o conte&uacute;do preenchido &eacute; da <strong class="text-amber-900 dark:text-amber-100">inteira responsabilidade do utilizador</strong>.</p>
                        </div>
                    </div>
                    <div class="border-t border-amber-200/80 dark:border-amber-800/50 mt-4 pt-3 ml-[54px]">
                        <p class="text-amber-600/70 dark:text-amber-400/50 text-[11px] leading-4">Certifique-se de que todos os dados est&atilde;o corretos antes de descarregar.</p>
                    </div>
                </div>
                <div id="preview-content" class="bg-white dark:bg-slate-800 rounded-[24px] p-6 md:p-10 shadow-lg border border-slate-100 dark:border-slate-700 prose prose-slate dark:prose-invert max-w-none">
                    <!-- Populated by JS -->
                </div>
                <div class="mt-8">
                    <label class="flex items-start gap-3 cursor-pointer mb-4 group">
                        <input type="checkbox" id="terms-checkbox" onchange="document.getElementById('download-pdf-btn').disabled = !this.checked" class="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer">
                        <span class="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">Li e aceito os <a href="/termos" target="_blank" class="text-blue-600 dark:text-blue-400 underline hover:text-blue-700">Termos de Uso</a> e a <a href="/privacidade" target="_blank" class="text-blue-600 dark:text-blue-400 underline hover:text-blue-700">Pol&iacute;tica de Privacidade</a>.</span>
                    </label>
                    <div class="flex flex-col sm:flex-row gap-4">
                    <button id="download-pdf-btn" onclick="downloadPDF()" disabled class="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-extrabold text-lg hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600">
                        <span class="material-icons-outlined text-xl">picture_as_pdf</span>
                        Descarregar PDF
                    </button>
                    <button onclick="goBackToForm()" class="py-4 px-6 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-all text-sm">
                        Editar Campos
                    </button>
                    </div>
                </div>
            </div>
        </div>
    </section>
<?php endif; ?>

    <!-- TODO: Uncomment when ready to promote the app
    <section class="py-24 px-6 bg-slate-50 dark:bg-slate-800/50 scroll-reveal">
        <div class="max-w-3xl mx-auto text-center">
            <div class="w-20 h-20 bg-blue-100 dark:bg-blue-900/50 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <svg class="w-10 h-10 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
            <h2 class="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">Precisa de mais?</h2>
            <p class="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-10 max-w-xl mx-auto">Na app Elios, assine documentos digitalmente com validade legal. Negocie acordos, partilhe despesas e organize a guarda dos seus filhos.</p>
            <a href="https://app.elios.pt" class="inline-flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                Aceder à App
            </a>
        </div>
    </section>
    -->

<?php if (!$isCategoryPage): ?>
    <!-- RELATED ARTICLES (dynamic based on category) -->
    <section class="py-16 px-6 bg-slate-50 dark:bg-slate-800/50">
        <div class="max-w-5xl mx-auto">
            <div class="text-center mb-10">
                <span class="text-blue-600 dark:text-blue-400 font-black tracking-widest uppercase text-xs mb-3 block">Artigos Relacionados</span>
                <h2 class="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Saiba mais sobre este tema</h2>
            </div>
            <div class="grid md:grid-cols-3 gap-6">
<?php
$articlesByCategory = [
    'travel' => [
        ['url' => '/blog/guarda-partilhada-portugal', 'cat' => 'Legal', 'title' => 'Guarda Partilhada em Portugal: Guia Completo', 'desc' => 'Como funciona a guarda partilhada, os direitos de cada progenitor e como formalizar o regime.'],
        ['url' => '/blog/direitos-criancas-divorcio', 'cat' => 'Direitos', 'title' => 'Direitos das Crianças no Divórcio em Portugal', 'desc' => 'O que a lei portuguesa garante às crianças quando os pais se separam.'],
        ['url' => '/blog/regulacao-responsabilidades-parentais', 'cat' => 'Legal', 'title' => 'Regulação das Responsabilidades Parentais', 'desc' => 'Como funciona o processo de regulação parental, prazos e documentação.'],
    ],
    'health' => [
        ['url' => '/blog/regulacao-responsabilidades-parentais', 'cat' => 'Legal', 'title' => 'Regulação das Responsabilidades Parentais', 'desc' => 'Como funciona o processo de regulação parental, prazos e documentação.'],
        ['url' => '/blog/direitos-criancas-divorcio', 'cat' => 'Direitos', 'title' => 'Direitos das Crianças no Divórcio em Portugal', 'desc' => 'O que a lei portuguesa garante às crianças quando os pais se separam.'],
        ['url' => '/blog/co-parentalidade-positiva', 'cat' => 'Bem-estar', 'title' => 'Co-parentalidade Positiva: Como Manter a Harmonia', 'desc' => 'Estratégias para uma co-parentalidade saudável focada no bem-estar das crianças.'],
    ],
    'expenses' => [
        ['url' => '/blog/pensao-alimentos-portugal', 'cat' => 'Legal', 'title' => 'Pensão de Alimentos em Portugal: Guia Completo 2026', 'desc' => 'Como se calcula, como é fixada e o que fazer em caso de incumprimento.'],
        ['url' => '/blog/despesas-partilhadas-separacao', 'cat' => 'Finanças', 'title' => 'Gestão de Despesas Partilhadas Após a Separação', 'desc' => 'Como dividir despesas escolares, médicas e extracurriculares de forma justa.'],
        ['url' => '/blog/guarda-partilhada-irs', 'cat' => 'Finanças', 'title' => 'Guarda Partilhada e IRS: Como Declarar os Filhos Sem Erros', 'desc' => 'Como declarar dependentes em residência alternada e dividir despesas no e-Fatura.'],
    ],
];
// Default articles for categories without specific mapping
$defaultArticles = [
    ['url' => '/blog/guarda-partilhada-portugal', 'cat' => 'Legal', 'title' => 'Guarda Partilhada em Portugal: Guia Completo', 'desc' => 'Como funciona a guarda partilhada, os direitos de cada progenitor e como formalizar o regime.'],
    ['url' => '/blog/acordo-parental-entendimento', 'cat' => 'Legal', 'title' => 'Acordo Parental: Como Chegar a um Entendimento', 'desc' => 'Guia prático sobre como negociar e formalizar um acordo parental justo.'],
    ['url' => '/blog/pensao-alimentos-portugal', 'cat' => 'Legal', 'title' => 'Pensão de Alimentos em Portugal: Guia Completo 2026', 'desc' => 'Como se calcula, como é fixada e o que fazer em caso de incumprimento.'],
];
$articles = $articlesByCategory[$categoryId] ?? $defaultArticles;
foreach ($articles as $article):
?>
                <a href="<?php echo $article['url']; ?>" class="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all">
                    <span class="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider"><?php echo htmlspecialchars($article['cat']); ?></span>
                    <h3 class="text-lg font-bold text-slate-900 dark:text-white mt-2 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"><?php echo htmlspecialchars($article['title']); ?></h3>
                    <p class="text-slate-500 dark:text-slate-400 text-sm line-clamp-2"><?php echo htmlspecialchars($article['desc']); ?></p>
                    <span class="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-bold mt-3">Ler artigo <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></span>
                </a>
<?php endforeach; ?>
            </div>
        </div>
    </section>

    <!-- NEXT STEP -->
    <section class="py-12 px-6">
        <div class="max-w-3xl mx-auto">
            <div class="bg-gradient-to-br from-blue-600 to-blue-800 rounded-[24px] p-8 text-center text-white">
                <h3 class="text-xl font-extrabold mb-2">Próximo passo</h3>
                <p class="text-blue-100 text-sm mb-6">Explore as outras ferramentas gratuitas da Elios para pais separados.</p>
                <div class="flex flex-col sm:flex-row gap-3 justify-center">
                    <a href="/minutas-gratuitas" class="px-6 py-3 bg-white text-blue-700 rounded-xl font-bold text-sm hover:bg-blue-50 transition-all">Ver Todas as 14 Minutas</a>
                    <a href="/acordo-parental-digital-automatico" class="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm hover:bg-white/30 transition-all">Criar Acordo Parental</a>
                </div>
            </div>
        </div>
    </section>
<?php endif; ?>

    <!-- Footer (injected by site-components.js) -->
    <div id="site-footer"></div>
    <script src="/js/site-components.js"></script>

<?php if (!$isCategoryPage): ?>
    <!-- Auto-select template -->
    <script>
        window.__autoSelectTemplate = '<?php echo $templateId; ?>';
    </script>

    <script type="module">
        import { MINUTAS_TEMPLATES } from '/js/minutas-data.js'
        import { renderField, substituteTemplate, markdownToHtml, saveProgress, loadProgress, clearProgress, escapeHtml, formatDate, validateField, validateAllFields, setupValidation } from '/js/document-engine.js'

        // ============================================
        // State
        // ============================================

        let currentTemplateId = null
        let lastSubstitutedContent = ''
        let formValues = {}

        const STORAGE_KEY_PREFIX = 'elios_minutas_'

        // ============================================
        // Find Template by ID
        // ============================================

        function findTemplate(templateId) {
            for (const cat of MINUTAS_TEMPLATES.categories) {
                const tpl = cat.templates.find(t => t.id === templateId)
                if (tpl) return tpl
            }
            return null
        }

        // ============================================
        // Select Template -> Show Form
        // ============================================

        function selectTemplate(templateId) {
            const template = findTemplate(templateId)
            if (!template) return

            currentTemplateId = templateId

            document.getElementById('form-title').textContent = template.title
            document.getElementById('form-desc').textContent = template.description

            // Load saved progress
            const saved = loadProgress(STORAGE_KEY_PREFIX + templateId)
            formValues = saved || {}

            renderFormFields(template)
        }

        function renderFormFields(template) {
            const container = document.getElementById('form-fields')
            const fields = template.required_fields || []

            container.innerHTML = fields.map(field => {
                const fieldId = 'field_' + field.key
                const value = formValues[field.key] || ''
                return renderField(field, value, fieldId, {
                    onchange: `window.__onFieldChange('${field.key}', this.value)`
                })
            }).join('')

            // Also attach oninput to text/number/tel/email/iban inputs for live saving
            fields.forEach(field => {
                const el = document.getElementById('field_' + field.key)
                if (el) {
                    el.addEventListener('input', () => {
                        formValues[field.key] = el.value
                        saveFormProgress()
                    })
                    el.addEventListener('change', () => {
                        formValues[field.key] = el.value
                        saveFormProgress()
                    })
                }
            })

            // Set up validation for CC, NIF, phone, date fields
            setupValidation(container)
        }

        // ============================================
        // Field Change Handler
        // ============================================

        function onFieldChange(key, value) {
            formValues[key] = value
            saveFormProgress()
        }

        // ============================================
        // Progress Persistence
        // ============================================

        function saveFormProgress() {
            if (!currentTemplateId) return
            saveProgress(STORAGE_KEY_PREFIX + currentTemplateId, formValues)
        }

        function clearFormProgressAction() {
            if (!currentTemplateId) return
            if (!confirm('Tem a certeza que deseja limpar todos os campos?')) return
            clearProgress(STORAGE_KEY_PREFIX + currentTemplateId)
            formValues = {}
            const template = findTemplate(currentTemplateId)
            if (template) renderFormFields(template)
        }

        // ============================================
        // Generate Document
        // ============================================

        function generateDocumentAction() {
            const template = findTemplate(currentTemplateId)
            if (!template) return

            // Collect latest values from form
            const fields = template.required_fields || []
            fields.forEach(field => {
                const el = document.getElementById('field_' + field.key)
                if (el) formValues[field.key] = el.value
            })

            // Validate field formats (CC, NIF, phone, dates)
            if (!validateAllFields(document.getElementById('form-fields'))) return

            // Check all required fields are filled
            const missing = fields.filter(f => !formValues[f.key] || !formValues[f.key].trim())
            if (missing.length > 0) {
                const firstMissing = document.getElementById('field_' + missing[0].key)
                if (firstMissing) {
                    firstMissing.focus()
                    firstMissing.style.borderColor = '#EF4444'
                    setTimeout(() => { firstMissing.style.borderColor = ''; }, 2000)
                }
                alert('Por favor, preencha todos os campos obrigatórios. Campo em falta: ' + missing[0].label)
                return
            }

            // Save progress
            saveFormProgress()

            // Format date values for display
            const displayValues = { ...formValues }
            fields.forEach(field => {
                if (field.type === 'date' && displayValues[field.key]) {
                    displayValues[field.key] = formatDate(displayValues[field.key])
                }
            })

            // Substitute template
            const substituted = substituteTemplate(template.body, displayValues, [], [])
            lastSubstitutedContent = substituted
            const htmlBody = markdownToHtml(substituted)

            // Show preview
            const previewContainer = document.getElementById('preview-content')
            previewContainer.innerHTML = htmlBody

            showSection('preview')
        }

        // ============================================
        // Download PDF
        // ============================================

        async function downloadPDFAction() {
            const template = findTemplate(currentTemplateId)
            if (!template || !lastSubstitutedContent) return

            // Anonymous conversion event
            if (typeof gtag === 'function') gtag('event', 'minuta_downloaded');
            // Notify lead (fire and forget)
            try {
                fetch('https://elios.pt/api/elios_api.php?action=notify_lead', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'minuta_download', details: template.title || currentTemplateId })
                }).catch(function() {})
            } catch(e) {}

            const btn = document.getElementById('download-pdf-btn')
            const originalHtml = btn.innerHTML
            btn.disabled = true
            btn.innerHTML = '<svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> A gerar PDF...'

            try {
                if (!window.jspdf) {
                    await new Promise(function(resolve, reject) {
                        var script = document.createElement('script')
                        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
                        script.onload = resolve
                        script.onerror = function() { reject(new Error('Erro ao carregar biblioteca')) }
                        document.head.appendChild(script)
                    })
                }

                var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
                var pageWidth = pdf.internal.pageSize.getWidth()
                var pageHeight = pdf.internal.pageSize.getHeight()
                var margin = 20
                var contentWidth = pageWidth - margin * 2
                var y = margin

                function checkPage(needed) {
                    if (y + needed > pageHeight - margin) { pdf.addPage(); y = margin }
                }

                function writeText(text, fontSize, opts) {
                    opts = opts || {}
                    pdf.setFontSize(fontSize)
                    pdf.setFont('times', opts.bold ? 'bold' : 'normal')
                    var c = opts.color || 0
                    pdf.setTextColor(c, c, c)
                    var lines = pdf.splitTextToSize(text.trim(), contentWidth)
                    var lineHeight = fontSize * 0.5
                    checkPage(lines.length * lineHeight)
                    var align = opts.align || 'left'
                    var xPos = align === 'center' ? pageWidth / 2 : margin
                    pdf.text(lines, xPos, y, { align: align, maxWidth: contentWidth })
                    y += lines.length * lineHeight
                }

                var rawLines = lastSubstitutedContent.split('\n')
                for (var i = 0; i < rawLines.length; i++) {
                    var line = rawLines[i]
                    if (line.trim() === '') { y += 3; continue }
                    if (/^_{3,}$/.test(line.trim()) || /^-{3,}$/.test(line.trim())) {
                        checkPage(8); y += 4; pdf.setDrawColor(200); pdf.line(margin, y, pageWidth - margin, y); y += 4; continue
                    }
                    if (line.startsWith('# ')) { checkPage(14); y += 6; writeText(line.slice(2).toUpperCase(), 16, { bold: true, align: 'center' }); y += 6; continue }
                    if (line.startsWith('## ')) { checkPage(12); y += 5; writeText(line.slice(3), 14, { bold: true }); y += 3; continue }
                    if (line.startsWith('### ')) { checkPage(10); y += 4; writeText(line.slice(4), 12, { bold: true }); y += 2; continue }
                    var cleanLine = line.replace(/\*\*(.*?)\*\*/g, '$1')
                    writeText(cleanLine, 11)
                    y += 2
                }

                checkPage(20); y += 10; pdf.setDrawColor(200); pdf.line(margin, y, pageWidth - margin, y); y += 5
                writeText('Documento gerado por Elios (elios.pt) em ' + new Date().toLocaleDateString('pt-PT'), 9, { color: 150, align: 'center' })

                var fileName = template.title.replace(/[^a-zA-ZÀ-ÿ0-9\s]/g, '').replace(/\s+/g, '_') + '.pdf'
                pdf.save(fileName)
            } catch (e) {
                console.error('PDF generation error:', e)
                alert('Erro ao gerar o PDF. Por favor tente novamente.')
            } finally {
                btn.disabled = false
                btn.innerHTML = originalHtml
            }
        }

        // ============================================
        // Section Navigation
        // ============================================

        function showSection(section) {
            const sections = ['form', 'preview']
            sections.forEach(s => {
                const el = document.getElementById(s + '-section')
                if (el) {
                    if (s === section) {
                        el.classList.remove('hidden')
                        el.classList.add('fade-in')
                    } else {
                        el.classList.add('hidden')
                        el.classList.remove('fade-in')
                    }
                }
            })

            // Scroll to top of content
            const mainContent = document.querySelector('section.py-16')
            if (mainContent) {
                mainContent.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
        }

        function goBackToFormAction() {
            showSection('form')
        }

        // ============================================
        // Expose to global scope for onclick handlers
        // ============================================

        window.__onFieldChange = onFieldChange
        window.goBackToForm = goBackToFormAction
        window.generateDocument = generateDocumentAction
        window.downloadPDF = downloadPDFAction
        window.clearFormProgress = clearFormProgressAction

        // ============================================
        // Initialize — auto-select template
        // ============================================

        if (window.__autoSelectTemplate) {
            selectTemplate(window.__autoSelectTemplate)
        }

        // Scroll reveal observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));
    </script>
<?php else: ?>
    <script>
        // Scroll reveal for category page
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        document.querySelectorAll('.scroll-reveal').forEach((el) => observer.observe(el));

        // Cookie / localStorage banner
        ;(function() {
            if (localStorage.getItem('elios_cookie_ok')) return
            var banner = document.createElement('div')
            banner.id = 'cookie-banner'
            banner.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9999;padding:0 1rem 1rem;pointer-events:none;'
            banner.innerHTML = '<div style="max-width:540px;margin:0 auto;pointer-events:auto;background:white;border:1px solid #e2e8f0;border-radius:1rem;padding:1.25rem 1.5rem;box-shadow:0 -4px 24px rgba(0,0,0,.08);display:flex;align-items:flex-start;gap:0.875rem;" class="dark:!bg-slate-800 dark:!border-slate-700">'
                + '<div style="min-width:36px;width:36px;height:36px;border-radius:50%;background:#EFF6FF;display:flex;align-items:center;justify-content:center;margin-top:2px;" class="dark:!bg-blue-900/40">'
                + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
                + '</div>'
                + '<div style="flex:1;min-width:0;">'
                + '<p style="margin:0 0 4px;font-weight:700;font-size:13px;color:#0f172a;" class="dark:!text-white">Armazenamento local</p>'
                + '<p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;" class="dark:!text-slate-400">Este site utiliza apenas o armazenamento local do seu navegador (localStorage) para guardar o progresso do seu documento enquanto o preenche. <strong style="color:#334155;" class="dark:!text-slate-300">N\u00e3o usamos cookies de rastreamento nem partilhamos dados com terceiros.</strong></p>'
                + '</div>'
                + '<button onclick="localStorage.setItem(\'elios_cookie_ok\',\'1\');document.getElementById(\'cookie-banner\').remove()" style="min-width:72px;padding:8px 14px;border:none;border-radius:0.5rem;background:#3B82F6;color:white;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;margin-top:2px;" onmouseover="this.style.background=\'#2563EB\'" onmouseout="this.style.background=\'#3B82F6\'">Entendido</button>'
                + '</div>'
            document.body.appendChild(banner)
        })()
    </script>
<?php endif; ?>
</body>
</html>
