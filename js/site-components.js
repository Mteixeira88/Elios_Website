/**
 * Elios Marketing Site - Shared Navigation & Footer
 *
 * Usage: Add placeholders and include this script at the bottom of <body>:
 *   <div id="site-nav"></div>
 *   ... page content ...
 *   <div id="site-footer"></div>
 *   <script src="/js/site-components.js"></script>
 */

(function() {
    'use strict';

    var NAV_HTML = ''
        + '<nav class="fixed w-full z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-slate-100 dark:border-slate-800">'
        + '    <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">'
        + '        <a href="/" class="flex items-center gap-3 cursor-pointer">'
        + '            <svg width="42" height="42" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">'
        + '                <defs>'
        + '                    <radialGradient id="bgGradient" cx="100" cy="110" r="130" gradientUnits="userSpaceOnUse">'
        + '                        <stop offset="0%" stop-color="#3B82F6"/>'
        + '                        <stop offset="70%" stop-color="#1D4ED8"/>'
        + '                        <stop offset="100%" stop-color="#0F172A"/>'
        + '                    </radialGradient>'
        + '                    <radialGradient id="centralLight" cx="100" cy="95" r="55" gradientUnits="userSpaceOnUse">'
        + '                        <stop offset="0%" stop-color="#FFFFFF" />'
        + '                        <stop offset="40%" stop-color="#F97316" />'
        + '                        <stop offset="100%" stop-color="#F97316" stop-opacity="0" />'
        + '                    </radialGradient>'
        + '                    <filter id="glowBlur" x="-50%" y="-50%" width="200%" height="200%">'
        + '                        <feGaussianBlur in="SourceGraphic" stdDeviation="4" />'
        + '                    </filter>'
        + '                    <radialGradient id="sun3D" cx="85" cy="80" r="30" gradientUnits="userSpaceOnUse">'
        + '                        <stop offset="0%" stop-color="#FFF4CC"/>'
        + '                        <stop offset="100%" stop-color="#F97316"/>'
        + '                    </radialGradient>'
        + '                </defs>'
        + '                <rect width="200" height="200" fill="url(#bgGradient)"/>'
        + '                <circle cx="100" cy="95" r="55" fill="url(#centralLight)" opacity="0.4" filter="url(#glowBlur)"/>'
        + '                <g>'
        + '                    <path d="M100 170 L25 170 L80 40 L100 95 Z" fill="white" fill-opacity="0.2" />'
        + '                    <path d="M100 170 L175 170 L120 40 L100 95 Z" fill="white" fill-opacity="0.8" />'
        + '                    <path d="M100 30 L118 85 L100 102 L82 85 Z" fill="#F97316" />'
        + '                </g>'
        + '                <g transform="translate(100, 95)">'
        + '                    <path d="M-5 -18 L5 -18 L0 -35 Z" fill="#F97316" />'
        + '                    <path d="M-5 -18 L5 -18 L0 -35 Z" fill="#F97316" transform="rotate(90)" />'
        + '                    <path d="M-5 -18 L5 -18 L0 -35 Z" fill="#F97316" transform="rotate(180)" />'
        + '                    <path d="M-5 -18 L5 -18 L0 -35 Z" fill="#F97316" transform="rotate(270)" />'
        + '                    <circle r="20" fill="url(#sun3D)" />'
        + '                    <circle cx="-6" cy="-6" r="4" fill="white" opacity="0.6" />'
        + '                </g>'
        + '                <circle cx="80" cy="40" r="11" fill="white" fill-opacity="0.4" />'
        + '                <circle cx="120" cy="40" r="11" fill="white" fill-opacity="0.9" />'
        + '            </svg>'
        + '            <span class="text-2xl font-black tracking-tighter text-slate-900 dark:text-white uppercase">ELIOS</span>'
        + '        </a>'
        + '        <div class="hidden md:flex items-center gap-8 font-semibold text-slate-600 dark:text-slate-300">'
        // TODO: Uncomment when ready to promote the app (Sobre dropdown)
        // + '            <div class="relative group">'
        // + '                <button class="hover:text-blue-600 transition-colors flex items-center gap-1 font-semibold">'
        // + '                    Sobre'
        // + '                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>'
        // + '                </button>'
        // + '                <div class="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">'
        // + '                    <a href="/#features" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        // + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Funcionalidades</span>'
        // + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">O que a Elios oferece</span>'
        // + '                    </a>'
        // + '                    <a href="/#security" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        // + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Seguran\u00e7a</span>'
        // + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">Encripta\u00e7\u00e3o e prote\u00e7\u00e3o de dados</span>'
        // + '                    </a>'
        // + '                    <a href="/#premium" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        // + '                        <span class="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm">Premium <span class="bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Pro</span></span>'
        // + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">Funcionalidades avan\u00e7adas</span>'
        // + '                    </a>'
        // + '                </div>'
        // + '            </div>'
        + '            <div class="relative group">'
        + '                <button class="hover:text-blue-600 transition-colors flex items-center gap-1 font-semibold">'
        + '                    Documentos'
        + '                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>'
        + '                </button>'
        + '                <div class="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">'
        + '                    <a href="/acordo-parental-digital-automatico" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Acordo Parental</span>'
        + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">Crie o seu acordo parental online</span>'
        + '                    </a>'
        + '                    <a href="/minutas-gratuitas" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Minutas Gratuitas</span>'
        + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">14 documentos legais gr\u00e1tis</span>'
        + '                    </a>'
        + '                </div>'
        + '            </div>'
        + '            <div class="relative group">'
        + '                <button class="hover:text-blue-600 transition-colors flex items-center gap-1 font-semibold">'
        + '                    Simuladores'
        + '                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>'
        + '                </button>'
        + '                <div class="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">'
        + '                    <a href="/simulador-pensao-alimentos" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Simulador Pens\u00e3o</span>'
        + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">Calcule a pens\u00e3o de alimentos</span>'
        + '                    </a>'
        + '                    <a href="/simulador-irs" class="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">'
        + '                        <span class="block font-semibold text-slate-900 dark:text-white text-sm">Simulador IRS</span>'
        + '                        <span class="block text-xs text-slate-500 dark:text-slate-400">IRS para pais separados</span>'
        + '                    </a>'
        + '                </div>'
        + '            </div>'
        + '            <a href="/profissionais" class="hover:text-blue-600 transition-colors">Profissionais</a>'
        + '            <a href="/blog" class="hover:text-blue-600 transition-colors">Blog</a>'
        // TODO: Uncomment when ready to promote the app (Verificar nav link)
        // + '            <a href="/verificar" class="hover:text-green-600 transition-colors flex items-center gap-2">'
        // + '                Verificar'
        // + '                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
        // + '            </a>'
        // TODO: Uncomment when ready to promote the app (desktop nav button)
        // + '            <a href="https://app.elios.pt" class="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700 transition-all flex items-center gap-2">'
        // + '                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>'
        // + '                Aceder \u00e0 App'
        // + '            </a>'
        + '        </div>'
        + '        <div class="flex md:hidden items-center gap-3">'
        // TODO: Uncomment when ready to promote the app (mobile nav button)
        // + '            <a href="https://app.elios.pt" class="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all flex items-center gap-1.5">'
        // + '                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>'
        // + '                App'
        // + '            </a>'
        + '            <button class="p-2" onclick="document.getElementById(\'mobile-menu\').classList.toggle(\'hidden\')">'
        + '                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>'
        + '            </button>'
        + '        </div>'
        + '    </div>'
        + '    <div id="mobile-menu" class="hidden md:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-6 py-4">'
        + '        <div class="flex flex-col gap-4 font-semibold text-slate-600 dark:text-slate-300">'
        // TODO: Uncomment when ready to promote the app (mobile menu app links)
        // + '            <a href="/#features" class="py-2">Funcionalidades</a>'
        // + '            <a href="/#security" class="py-2">Seguran\u00e7a</a>'
        // + '            <a href="/#premium" class="py-2">Premium</a>'
        + '            <a href="/blog" class="py-2">Blog</a>'
        + '            <a href="/profissionais" class="py-2">Profissionais</a>'
        + '            <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pt-2">Documentos</p>'
        + '            <a href="/acordo-parental-digital-automatico" class="py-2">Acordo Parental</a>'
        + '            <a href="/minutas-gratuitas" class="py-2">Minutas Gratuitas</a>'
        + '            <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pt-2">Simuladores</p>'
        + '            <a href="/simulador-pensao-alimentos" class="py-2">Simulador Pens\u00e3o</a>'
        + '            <a href="/simulador-irs" class="py-2">Simulador IRS</a>'
        + '            <a href="/faq" class="py-2">Perguntas Frequentes</a>'
        // TODO: Uncomment when ready to promote the app (Verificar mobile link)
        // + '            <a href="/verificar" class="py-2 text-green-600">Verificar Documento</a>'
        // TODO: Uncomment when ready to promote the app (mobile menu CTA)
        // + '            <a href="https://app.elios.pt" class="bg-blue-600 text-white px-6 py-3 rounded-2xl text-center font-bold flex items-center justify-center gap-2 mt-2">'
        // + '                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>'
        // + '                Aceder \u00e0 App'
        // + '            </a>'
        + '        </div>'
        + '    </div>'
        + '</nav>';

    var FOOTER_HTML = ''
        + '<footer class="bg-slate-900 py-24 px-6">'
        + '    <div class="max-w-7xl mx-auto">'
        + '        <div class="text-center mb-16">'
        + '            <h2 class="text-4xl font-bold text-white mb-8 tracking-tighter">O sol continua a brilhar.</h2>'
        // TODO: Uncomment when ready to promote the app (footer CTA)
        // + '            <div class="flex flex-col items-center justify-center gap-4">'
        // + '                <a href="https://app.elios.pt" class="px-10 py-5 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3">'
        // + '                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>'
        // + '                    Aceder \u00e0 App'
        // + '                </a>'
        // + '                <p class="text-sm text-slate-500">Em breve na App Store e Google Play</p>'
        // + '            </div>'
        + '        </div>'
        + '        <div class="border-t border-slate-800 pt-12">'
        + '            <div class="grid md:grid-cols-4 gap-12 mb-12">'
        + '                <div>'
        + '                    <div class="flex items-center gap-3 mb-6">'
        + '                        <span class="text-white font-black tracking-tighter uppercase text-xl">ELIOS</span>'
        + '                    </div>'
        + '                    <p class="text-slate-400 text-sm leading-relaxed">Co-parentalidade com serenidade. Constru\u00eddo em Portugal, para fam\u00edlias de todo o mundo.</p>'
        + '                </div>'
        // TODO: Uncomment when ready to promote the app (footer Produto column)
        // + '                <div>'
        // + '                    <h4 class="text-white font-bold mb-4">Produto</h4>'
        // + '                    <ul class="space-y-3 text-slate-400 text-sm">'
        // + '                        <li><a href="/#features" class="hover:text-white transition-colors">Funcionalidades</a></li>'
        // + '                        <li><a href="/#premium" class="hover:text-white transition-colors">Premium</a></li>'
        // + '                        <li><a href="/#security" class="hover:text-white transition-colors">Seguran\u00e7a</a></li>'
        // + '                    </ul>'
        // + '                </div>'
        + '                <div>'
        + '                    <h4 class="text-white font-bold mb-4">Recursos</h4>'
        + '                    <ul class="space-y-3 text-slate-400 text-sm">'
        + '                        <li><a href="/blog" class="hover:text-white transition-colors">Blog</a></li>'
        + '                        <li><a href="/profissionais" class="hover:text-white transition-colors">Profissionais</a></li>'
        + '                        <li><a href="/acordo-parental-digital-automatico" class="hover:text-white transition-colors">Acordo Parental</a></li>'
        + '                        <li><a href="/minutas-gratuitas" class="hover:text-white transition-colors">Minutas Gratuitas</a></li>'
        + '                        <li><a href="/simulador-pensao-alimentos" class="hover:text-white transition-colors">Simulador Pens\u00e3o</a></li>'
        + '                        <li><a href="/simulador-irs" class="hover:text-white transition-colors">Simulador IRS</a></li>'
        // TODO: Uncomment when ready to promote the app (Verificar footer link)
        // + '                        <li><a href="/verificar" class="hover:text-white transition-colors">Verificar Documento</a></li>'
        + '                        <li><a href="/faq" class="hover:text-white transition-colors">Perguntas Frequentes</a></li>'
        + '                        <li><a href="/#story" class="hover:text-white transition-colors">A Nossa Hist\u00f3ria</a></li>'
        + '                        <li><a href="mailto:suporte@elios.pt" class="hover:text-white transition-colors">Suporte</a></li>'
        + '                    </ul>'
        + '                </div>'
        + '                <div>'
        + '                    <h4 class="text-white font-bold mb-4">Legal</h4>'
        + '                    <ul class="space-y-3 text-slate-400 text-sm">'
        + '                        <li><a href="/privacidade" class="hover:text-white transition-colors">Pol\u00edtica de Privacidade</a></li>'
        + '                        <li><a href="/termos" class="hover:text-white transition-colors">Termos de Uso</a></li>'
        + '                    </ul>'
        + '                </div>'
        + '            </div>'
        + '            <div class="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-sm">'
        + '                <p>\u00a9 2026 Elios App. Orgulhosamente criada em Portugal.</p>'
        + '                <p>Encripta\u00e7\u00e3o AES-256 \u2022 Servidores na UE \u2022 Conformidade RGPD</p>'
        + '            </div>'
        + '        </div>'
        + '    </div>'
        + '</footer>';

    // Replace placeholders
    var navEl = document.getElementById('site-nav');
    if (navEl) navEl.outerHTML = NAV_HTML;

    var footerEl = document.getElementById('site-footer');
    if (footerEl) footerEl.outerHTML = FOOTER_HTML;

    // Tawk.to live chat
    var Tawk_API = window.Tawk_API || {};
    Tawk_API.onLoad = function() {
        Tawk_API.minimize();
    };
    var Tawk_LoadStart = new Date();
    (function() {
        var s1 = document.createElement('script');
        s1.async = true;
        s1.src = 'https://embed.tawk.to/6991f95e5b86961c2d6f1887/1jhh3c6un';
        s1.charset = 'UTF-8';
        s1.setAttribute('crossorigin', '*');
        var s0 = document.getElementsByTagName('script')[0];
        s0.parentNode.insertBefore(s1, s0);
    })();
})();
