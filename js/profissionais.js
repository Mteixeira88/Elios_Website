/**
 * Elios — Diretório de Profissionais
 * 2-step flow: type selection → filtered directory
 * Lazy Leaflet, Haversine distance, GA4 tracking
 */
console.log('profissionais.js loaded - change 5');

(function() {
    'use strict';

    // ── State ───────────────────────────────────────────────────────────
    var allProfissionais = [];
    var map = null;
    var markersLayer = null;
    var userLat = null;
    var userLng = null;
    var selectedTipo = '';
    var leafletLoaded = false;
    var leafletLoading = false;
    var mapVisible = false;

    var DISTRITOS = [
        'Aveiro','Beja','Braga','Bragança','Castelo Branco','Coimbra',
        'Évora','Faro','Guarda','Leiria','Lisboa','Portalegre','Porto',
        'Santarém','Setúbal','Viana do Castelo','Vila Real','Viseu',
        'Açores','Ilha da Madeira','Ilha de Porto Santo'
    ];

    var TIPOLOGIA_COLORS = {
        'Advogado': '#3B82F6',
        'Mediador Familiar': '#22C55E',
        'Psicólogo': '#F97316'
    };

    var TIPOLOGIA_BADGES = {
        'Advogado': 'badge-advogado',
        'Mediador Familiar': 'badge-mediador',
        'Psicólogo': 'badge-psicologo'
    };

    // ── Helpers ─────────────────────────────────────────────────────────
    function removeAccents(str) {
        return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    function haversine(lat1, lon1, lat2, lon2) {
        var R = 6371;
        var dLat = (lat2 - lat1) * Math.PI / 180;
        var dLon = (lon2 - lon1) * Math.PI / 180;
        var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    function formatDistance(km) {
        if (km < 1) return Math.round(km * 1000) + ' m';
        return km.toFixed(1).replace('.', ',') + ' km';
    }

    function debounce(fn, delay) {
        var timer;
        return function() {
            var ctx = this, args = arguments;
            clearTimeout(timer);
            timer = setTimeout(function() { fn.apply(ctx, args); }, delay);
        };
    }

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.textContent = str || '';
        return div.innerHTML;
    }

    function slugifyDistrito(name) {
        return removeAccents(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    function trackEvent(eventName, params) {
        if (typeof gtag === 'function') {
            gtag('event', eventName, params);
        }
    }

    function getLocation(p) {
        var loc = p.localidade || p.concelho || '';
        if (p.distrito && loc) return loc + ', ' + p.distrito;
        if (p.distrito) return p.distrito;
        return loc;
    }

    // ── Data Loading ────────────────────────────────────────────────────
    function loadData() {
        var sources = [
            { url: '/data/mediadores.json' },
            { url: '/data/advogados.json' },
            { url: '/data/psicologos.json' }
        ];

        var loaded = 0;
        var total = sources.length;

        sources.forEach(function(src) {
            fetch(src.url)
                .then(function(r) {
                    if (!r.ok) throw new Error(r.status);
                    return r.json();
                })
                .then(function(data) {
                    if (data.profissionais && Array.isArray(data.profissionais)) {
                        allProfissionais = allProfissionais.concat(data.profissionais);
                    }
                })
                .catch(function() {})
                .finally(function() {
                    loaded++;
                    if (loaded === total) onDataReady();
                });
        });
    }

    function onDataReady() {
        var counts = { 'Advogado': 0, 'Mediador Familiar': 0, 'Psicólogo': 0 };
        allProfissionais.forEach(function(p) {
            if (counts[p.tipologia] !== undefined) counts[p.tipologia]++;
        });

        var el;
        el = document.getElementById('count-advogado');
        if (el) el.textContent = counts['Advogado'];
        el = document.getElementById('count-mediador');
        if (el) el.textContent = counts['Mediador Familiar'];
        el = document.getElementById('count-psicologo');
        if (el) el.textContent = counts['Psicólogo'];

        populateDistritoSelect();
        populateDistritoLinks();

        // Check URL for pre-selected type
        var urlParams = new URLSearchParams(window.location.search);
        var tipoParam = urlParams.get('tipo');
        if (tipoParam) {
            var tipoMap = {
                'advogado': 'Advogado',
                'mediador-familiar': 'Mediador Familiar',
                'mediador': 'Mediador Familiar',
                'psicologo': 'Psicólogo'
            };
            if (tipoMap[tipoParam]) {
                selectType(tipoMap[tipoParam], false);
            }
        }

        // Check URL for distrito param
        var distritoParam = urlParams.get('distrito');
        if (distritoParam) {
            DISTRITOS.forEach(function(d) {
                if (slugifyDistrito(d) === distritoParam) {
                    document.getElementById('distrito-select').value = d;
                }
            });
        }

        // Check path: /profissionais/{distrito-slug}
        var path = window.location.pathname.replace(/\/$/, '');
        var pathParts = path.split('/');
        if (pathParts.length === 3 && pathParts[1] === 'profissionais') {
            var slug = pathParts[2];
            DISTRITOS.forEach(function(d) {
                if (slugifyDistrito(d) === slug) {
                    document.getElementById('distrito-select').value = d;
                    showDirectoryForDistrict(d);
                }
            });
        }
    }

    // ── Type Selection ──────────────────────────────────────────────────
    window.__selectType = function(tipo) {
        selectType(tipo, true);
    };

    function selectType(tipo, trackAnalytics) {
        selectedTipo = tipo;

        if (trackAnalytics) {
            trackEvent('profissional_tipo_selecionado', { tipo: tipo });
        }

        var typeSection = document.getElementById('type-selection');
        var dirSection = document.getElementById('directory-section');
        if (typeSection) typeSection.style.display = 'none';
        if (dirSection) dirSection.style.display = 'block';

        // Update header badge
        var badge = document.getElementById('selected-type-badge');
        if (badge) {
            badge.textContent = tipo;
            badge.className = (TIPOLOGIA_BADGES[tipo] || 'badge-mediador');
            badge.style.cssText = 'font-size:0.8125rem;font-weight:600;padding:0.375rem 0.75rem;border-radius:9999px';
        }

        // Update URL
        var tipoSlug = slugifyDistrito(tipo);
        if (history.replaceState) {
            history.replaceState(null, '', '/profissionais?tipo=' + tipoSlug);
        }

        filterAndRender();

        if (dirSection) {
            dirSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function showDirectoryForDistrict(distrito) {
        selectedTipo = '';

        var typeSection = document.getElementById('type-selection');
        var dirSection = document.getElementById('directory-section');
        if (typeSection) typeSection.style.display = 'none';
        if (dirSection) dirSection.style.display = 'block';

        var badge = document.getElementById('selected-type-badge');
        if (badge) {
            badge.textContent = 'Todos';
            badge.className = '';
            badge.style.cssText = 'font-size:0.8125rem;font-weight:600;padding:0.375rem 0.75rem;border-radius:9999px;background:#f1f5f9;color:#475569';
        }

        filterAndRender();
    }

    function backToTypes() {
        selectedTipo = '';
        var typeSection = document.getElementById('type-selection');
        var dirSection = document.getElementById('directory-section');
        if (typeSection) typeSection.style.display = 'block';
        if (dirSection) dirSection.style.display = 'none';

        if (history.replaceState) {
            history.replaceState(null, '', '/profissionais');
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ── Populate UI ─────────────────────────────────────────────────────
    function populateDistritoSelect() {
        var select = document.getElementById('distrito-select');
        if (!select) return;
        DISTRITOS.forEach(function(d) {
            var opt = document.createElement('option');
            opt.value = d;
            opt.textContent = d;
            select.appendChild(opt);
        });
    }

    function populateDistritoLinks() {
        var container = document.getElementById('distrito-links');
        if (!container) return;

        var html = '';
        DISTRITOS.forEach(function(d) {
            var slug = slugifyDistrito(d);
            var count = allProfissionais.filter(function(p) { return p.distrito === d; }).length;
            html += '<a href="/profissionais/' + slug + '" class="distrito-link">'
                  + '<span style="font-weight:600;font-size:0.875rem">' + escapeHtml(d) + '</span>'
                  + (count > 0 ? '<span style="display:block;font-size:0.75rem;color:#94a3b8;margin-top:0.125rem">' + count + ' profissiona' + (count === 1 ? 'l' : 'is') + '</span>' : '')
                  + '</a>';
        });
        container.innerHTML = html;
    }

    // ── Lazy Leaflet ────────────────────────────────────────────────────
    function loadLeaflet(callback) {
        if (leafletLoaded) { callback(); return; }
        if (leafletLoading) return;
        leafletLoading = true;

        // Load CSS
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        link.crossOrigin = '';
        document.head.appendChild(link);

        // Load JS
        var script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.crossOrigin = '';
        script.onload = function() {
            leafletLoaded = true;
            leafletLoading = false;
            callback();
        };
        script.onerror = function() {
            leafletLoading = false;
        };
        document.head.appendChild(script);
    }

    function initMap() {
        if (typeof L === 'undefined' || map) return;

        map = L.map('map', { scrollWheelZoom: false }).setView([39.5, -8.0], 7);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 18
        }).addTo(map);
        markersLayer = L.layerGroup().addTo(map);
    }

    function toggleMap() {
        var container = document.getElementById('map-container');
        var btn = document.getElementById('map-toggle');
        if (!container || !btn) return;

        if (mapVisible) {
            container.style.display = 'none';
            btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg> Ver no mapa';
            mapVisible = false;
        } else {
            container.style.display = 'block';
            btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg> Esconder mapa';
            mapVisible = true;

            if (!leafletLoaded) {
                btn.innerHTML = '<svg style="width:1rem;height:1rem;animation:spin 1s linear infinite" fill="none" viewBox="0 0 24 24"><circle style="opacity:0.25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path style="opacity:0.75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> A carregar mapa...';
                loadLeaflet(function() {
                    initMap();
                    updateMapFromCurrentFilter();
                    btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg> Esconder mapa';
                });
            } else {
                if (!map) initMap();
                updateMapFromCurrentFilter();
            }
        }
    }

    function updateMapMarkers(filtered) {
        if (!markersLayer) return;
        markersLayer.clearLayers();

        var bounds = [];

        filtered.forEach(function(p) {
            if (!p.lat || !p.lng) return;
            var lat = parseFloat(p.lat);
            var lng = parseFloat(p.lng);
            if (isNaN(lat) || isNaN(lng)) return;

            bounds.push([lat, lng]);
            var color = TIPOLOGIA_COLORS[p.tipologia] || '#3B82F6';

            var marker = L.circleMarker([lat, lng], {
                radius: 7,
                fillColor: color,
                color: color,
                weight: 2,
                opacity: 0.8,
                fillOpacity: 0.6
            });

            var popup = '<div style="font-size:13px;line-height:1.4;">'
                + '<strong>' + escapeHtml(p.nome) + '</strong><br>'
                + '<span style="color:#888;">' + escapeHtml(p.tipologia) + '</span><br>'
                + '<span style="color:#aaa;">' + escapeHtml(getLocation(p)) + '</span>'
                + '<br><a href="/profissional/' + encodeURIComponent(p.slug) + '" style="color:#3B82F6;">Ver detalhes &rarr;</a>'
                + '</div>';

            marker.bindPopup(popup);
            markersLayer.addLayer(marker);
        });

        if (bounds.length > 0) {
            map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
        }
    }

    // ── Filter & Render ─────────────────────────────────────────────────
    var lastFiltered = [];

    function updateMapFromCurrentFilter() {
        if (mapVisible && map) {
            updateMapMarkers(lastFiltered);
        }
    }

    function filterAndRender() {
        var searchInput = document.getElementById('search-input');
        var distritoSelect = document.getElementById('distrito-select');
        var searchTerm = removeAccents((searchInput ? searchInput.value : '').trim().toLowerCase());
        var selectedDistrito = distritoSelect ? distritoSelect.value : '';

        var filtered = allProfissionais.filter(function(p) {
            if (selectedTipo && p.tipologia !== selectedTipo) return false;

            if (searchTerm) {
                var haystack = removeAccents(
                    (p.nome || '') + ' ' + (p.localidade || '') + ' ' + (p.distrito || '') + ' ' + (p.concelho || '') + ' ' + (p.municipios || []).join(' ')
                ).toLowerCase();
                if (haystack.indexOf(searchTerm) === -1) return false;
            }

            if (selectedDistrito && p.distrito !== selectedDistrito) return false;

            return true;
        });

        // Calculate distances
        if (userLat !== null && userLng !== null) {
            filtered.forEach(function(p) {
                if (p.lat && p.lng) {
                    p._distance = haversine(userLat, userLng, parseFloat(p.lat), parseFloat(p.lng));
                } else {
                    p._distance = Infinity;
                }
            });
            filtered.sort(function(a, b) { return a._distance - b._distance; });
        } else {
            filtered.sort(function(a, b) { return (a.nome || '').localeCompare(b.nome || '', 'pt'); });
        }

        lastFiltered = filtered;
        renderList(filtered);
        updateResultsCount(filtered.length);
        updateMapFromCurrentFilter();

        // Show/hide clear filters
        var clearBtn = document.getElementById('clear-filters');
        if (clearBtn) {
            var hasFilters = searchTerm || selectedDistrito || userLat !== null;
            clearBtn.style.display = hasFilters ? 'inline' : 'none';
        }
    }

    function renderList(filtered) {
        var container = document.getElementById('results-list');
        if (!container) return;

        if (filtered.length === 0) {
            container.innerHTML = '<div style="text-align:center;padding:4rem 0">'
                + '<svg style="width:3rem;height:3rem;margin:0 auto 1rem;color:#cbd5e1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>'
                + '<p style="font-weight:600;color:#94a3b8">Nenhum profissional encontrado</p>'
                + '<p style="font-size:0.8125rem;color:#94a3b8;margin-top:0.25rem">Tente alterar os filtros de pesquisa</p>'
                + '</div>';
            return;
        }

        var showing = Math.min(filtered.length, 50);
        var html = '<div class="prof-grid">';

        for (var i = 0; i < showing; i++) {
            html += renderProfItem(filtered[i]);
        }

        html += '</div>';

        if (filtered.length > showing) {
            html += '<div style="text-align:center;margin-top:1.5rem">'
                + '<button id="load-more-btn" style="padding:0.75rem 2rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:0.75rem;font-size:0.875rem;font-weight:600;cursor:pointer;font-family:inherit;transition:background 0.15s"'
                + ' onmouseover="this.style.background=\'#f1f5f9\'" onmouseout="this.style.background=\'#f8fafc\'"'
                + ' data-total="' + filtered.length + '" data-showing="' + showing + '">'
                + 'Mostrar mais (' + (filtered.length - showing) + ' restantes)'
                + '</button></div>';
        }

        container.innerHTML = html;

        // Load more handler
        var loadMoreBtn = document.getElementById('load-more-btn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', function() {
                var newShowing = Math.min(filtered.length, showing + 100);
                var moreHtml = '';
                for (var j = showing; j < newShowing; j++) {
                    moreHtml += renderProfItem(filtered[j]);
                }

                var grid = container.querySelector('.prof-grid');
                if (grid) grid.insertAdjacentHTML('beforeend', moreHtml);

                if (newShowing >= filtered.length) {
                    loadMoreBtn.parentElement.remove();
                } else {
                    loadMoreBtn.setAttribute('data-showing', newShowing);
                    loadMoreBtn.textContent = 'Mostrar mais (' + (filtered.length - newShowing) + ' restantes)';
                    showing = newShowing;
                }
            });
        }
    }

    function renderProfItem(p) {
        var dotColor = TIPOLOGIA_COLORS[p.tipologia] || '#3B82F6';
        var location = getLocation(p);
        var distText = '';
        if (p._distance !== undefined && p._distance !== Infinity) {
            distText = '<span class="dist-badge">' + formatDistance(p._distance) + '</span>';
        }

        var html = '<a href="/profissional/' + encodeURIComponent(p.slug) + '" class="prof-card">';
        html += '<span class="prof-dot" style="background:' + dotColor + '"></span>';
        html += '<div class="prof-card-info">';
        html += '<span class="prof-name">' + escapeHtml(p.nome) + '</span>';
        html += '<div class="prof-meta">';

        // Type badge (only in district/all view)
        if (!selectedTipo) {
            html += '<span style="font-size:0.6875rem;font-weight:600;padding:0.125rem 0.5rem;border-radius:9999px" class="' + (TIPOLOGIA_BADGES[p.tipologia] || '') + '">' + escapeHtml(p.tipologia) + '</span>';
        }

        if (location) {
            html += '<span>' + escapeHtml(location) + '</span>';
        }
        if (distText) {
            html += distText;
        }
        if (p.online) {
            html += '<span class="prof-online">Online</span>';
        }

        html += '</div></div>';
        html += '<svg class="prof-chevron" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>';
        html += '</a>';
        return html;
    }

    function updateResultsCount(count) {
        var el = document.getElementById('results-count');
        if (el) {
            el.textContent = count + ' profissiona' + (count === 1 ? 'l' : 'is');
        }
    }

    // ── Geolocation ─────────────────────────────────────────────────────
    function handleGeo(btn) {
        if (!navigator.geolocation) {
            alert('Geolocalização não suportada neste browser.');
            return;
        }
        btn.disabled = true;
        btn.innerHTML = '<svg style="width:1rem;height:1rem;animation:spin 1s linear infinite" fill="none" viewBox="0 0 24 24"><circle style="opacity:0.25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path style="opacity:0.75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> A localizar...';

        navigator.geolocation.getCurrentPosition(
            function(pos) {
                userLat = pos.coords.latitude;
                userLng = pos.coords.longitude;

                btn.innerHTML = '<svg style="width:1rem;height:1rem" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Localizado';
                btn.classList.add('located');
                btn.disabled = false;

                trackEvent('profissional_geolocalizacao', { distrito_detectado: '' });
                filterAndRender();
            },
            function() {
                btn.disabled = false;
                btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Perto de mim';
                alert('Não foi possível obter a localização.');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }

    // ── Event Listeners ─────────────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', function() {
        loadData();

        // Add spin animation
        var style = document.createElement('style');
        style.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
        document.head.appendChild(style);

        // Back button
        var backBtn = document.getElementById('back-to-types');
        if (backBtn) backBtn.addEventListener('click', backToTypes);

        // Search
        var searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', debounce(function() {
                trackEvent('profissional_search', { search_term: searchInput.value, tipo: selectedTipo });
                filterAndRender();
            }, 300));
        }

        // Distrito
        var distritoSelect = document.getElementById('distrito-select');
        if (distritoSelect) {
            distritoSelect.addEventListener('change', function() {
                trackEvent('profissional_filtro', { filtro_tipo: 'distrito', filtro_valor: distritoSelect.value, tipo: selectedTipo });
                filterAndRender();
            });
        }

        // Geolocation
        var geoBtn = document.getElementById('geo-btn');
        if (geoBtn) geoBtn.addEventListener('click', function() { handleGeo(geoBtn); });

        // Map toggle
        var mapToggle = document.getElementById('map-toggle');
        if (mapToggle) mapToggle.addEventListener('click', toggleMap);

        // Clear filters
        var clearBtn = document.getElementById('clear-filters');
        if (clearBtn) {
            clearBtn.addEventListener('click', function(e) {
                e.preventDefault();
                if (searchInput) searchInput.value = '';
                if (distritoSelect) distritoSelect.value = '';
                userLat = null;
                userLng = null;

                var geo = document.getElementById('geo-btn');
                if (geo) {
                    geo.disabled = false;
                    geo.classList.remove('located');
                    geo.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Perto de mim';
                }

                filterAndRender();
            });
        }
    });
})();
