// ============================================================
// VIEW — ui.js
// Pure render functions. No state, no side effects.
// Receives data, writes to DOM.
// ============================================================

// ── Helpers ──────────────────────────────────────────────────

export function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function copyWrapperCode(elementId) {
    const code = document.getElementById(elementId)?.textContent || '';
    navigator.clipboard.writeText(code)
        .then(() => alert('✅ Código copiado al portapapeles!'))
        .catch(() => alert('❌ No se pudo copiar el código'));
}

// ── Template Builders ─────────────────────────────────────────

function buildFeaturesGrid(features) {
    return features.map(f => `
        <div class="bg-black/30 p-4 rounded-lg">
            <div class="${f.color} font-bold mb-1">${f.icon} ${f.label}</div>
            <div class="text-sm text-gray-400">${f.desc}</div>
        </div>`).join('');
}

function buildSpecsRows(specs) {
    return specs.map(s => `
        <tr>
            <td class="py-3 font-medium text-gray-400 w-40">${s.label}</td>
            <td class="py-3 ${s.color || (s.highlight ? 'text-cyan-400 font-mono' : '')}">${s.value}</td>
        </tr>`).join('');
}

function buildDemoHTML(w) {
    if (w.hasDemo === 'smart-storage') {
        return `
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-6 flex items-center">
                <span class="mr-2">🚀</span> Live Demo Interactiva
            </h3>
            <div class="grid md:grid-cols-2 gap-6 mb-6">
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-2 text-gray-400">Key (Clave)</label>
                        <input type="text" id="demoKey" placeholder="ej: userToken" />
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-2 text-gray-400">Value (puede ser objeto JSON)</label>
                        <textarea id="demoValue" rows="3" placeholder='ej: {"name": "Carlos", "role": "Developer"}'></textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-2 text-gray-400">TTL (milisegundos, opcional)</label>
                        <input type="number" id="demoTTL" placeholder="ej: 5000 (5 segundos)" />
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-2 text-gray-400">Console Output</label>
                    <div id="consoleOutput" class="console-output"></div>
                </div>
            </div>
            <div class="flex flex-wrap gap-3">
                <button id="btn-demo-set" class="btn btn-primary">Set Item</button>
                <button id="btn-demo-get" class="btn btn-secondary">Get Item</button>
                <button id="btn-demo-remove" class="btn btn-secondary">Remove Item</button>
                <button id="btn-demo-clear-expired" class="btn btn-secondary">Clear Expired</button>
                <button id="btn-demo-clear" class="btn btn-secondary">Clear All</button>
            </div>
        </div>`;
    }

    if (w.hasDemo === 'safe-fetch') {
        return `
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-6 flex items-center">
                <span class="mr-2">🚀</span> Live Demo Interactiva
            </h3>
            <div class="grid md:grid-cols-2 gap-6 mb-6">
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium mb-2 text-gray-400">URL</label>
                        <div class="flex">
                            <select id="fetchMethod" class="bg-gray-800 text-sm rounded-l-lg border-r-0 px-2 w-auto" style="border-radius:8px 0 0 8px; width:80px;">
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                            </select>
                            <input type="text" id="fetchUrl" value="https://jsonplaceholder.typicode.com/posts/1" style="border-radius:0 8px 8px 0;" />
                        </div>
                    </div>
                    <div id="fetchBodyContainer" class="hidden">
                        <label class="block text-sm font-medium mb-2 text-gray-400">Body (JSON)</label>
                        <textarea id="fetchBody" rows="3" class="font-mono text-sm">{"title": "foo", "body": "bar", "userId": 1}</textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium mb-2 text-gray-400">Timeout (ms)</label>
                            <input type="number" id="fetchTimeout" value="3000" />
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2 text-gray-400">Retries</label>
                            <input type="number" id="fetchRetries" value="3" />
                        </div>
                    </div>
                    <div class="text-xs text-gray-500">
                        💡 Prueba:
                        <a href="#" id="link-timeout" class="text-cyan-400 hover:underline">Timeout (4s)</a>,
                        <a href="#" id="link-error500" class="text-cyan-400 hover:underline">Error 500</a>
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-2 text-gray-400">Console Output</label>
                    <div id="consoleOutputSafeFetch" class="console-output"></div>
                </div>
            </div>
            <div class="flex flex-wrap gap-3">
                <button id="btn-safe-fetch-run" class="btn btn-primary w-full md:w-auto">📡 Run Safe Request</button>
                <button id="btn-safe-fetch-clear" class="btn btn-secondary">Clear Console</button>
            </div>
        </div>`;
    }

    if (w.hasDemo === 'nanosignal') {
        return `
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-6 flex items-center">
                <span class="mr-2">🚀</span> Live Demo: Reactividad Pura
            </h3>
            <div class="grid md:grid-cols-2 gap-6 mb-6">
                <div class="space-y-6">
                    <div class="bg-black/40 p-6 rounded-xl border border-gray-800">
                        <div class="text-sm text-gray-400 mb-2 uppercase tracking-wider font-bold">Estado (Signal)</div>
                        <div class="flex items-center justify-between">
                            <span class="text-4xl font-mono text-amber-400" id="nano-count-display">0</span>
                            <div class="flex gap-2">
                                <button id="btn-nano-dec" class="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">-1</button>
                                <button id="btn-nano-inc" class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg transition-colors">+1</button>
                            </div>
                        </div>
                    </div>

                    <div class="bg-black/40 p-6 rounded-xl border border-gray-800">
                        <div class="text-sm text-gray-400 mb-2 uppercase tracking-wider font-bold">Estado Derivado (Computed)</div>
                        <div class="text-2xl font-mono text-blue-400">
                            Count x 2 = <span id="nano-double-display">0</span>
                        </div>
                        <div class="text-sm text-gray-500 mt-2 italic">Actualización automática sin llamar a render()</div>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2 text-gray-400">Reactive Effect Log</label>
                    <div id="consoleOutputNano" class="console-output h-[220px]"></div>
                </div>
            </div>
            
            <div class="flex flex-wrap gap-3 mt-4">
                <button id="btn-nano-reset" class="btn btn-secondary">Reset Signal</button>
                <button id="btn-nano-clear-log" class="btn btn-secondary">Clear Log</button>
            </div>
        </div>`;
    }

    if (w.hasDemo === 'ghostsync') {
        return `
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-6 flex items-center">
                <span class="mr-2">🚀</span> Live Demo: Sincronización Multi-Pestaña
            </h3>
            <div class="grid md:grid-cols-2 gap-6 mb-6">
                <div class="space-y-6">
                    <div class="bg-black/40 p-6 rounded-xl border border-gray-800">
                        <div class="text-sm text-gray-400 mb-2 uppercase tracking-wider font-bold">Estado del Store (Persistente)</div>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-xs text-gray-500 mb-1">Contador</label>
                                <div class="flex items-center justify-between">
                                    <span class="text-4xl font-mono text-indigo-400" id="ghost-count-display">0</span>
                                    <div class="flex gap-2">
                                        <button id="btn-ghost-dec" class="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded transition-colors">-</button>
                                        <button id="btn-ghost-inc" class="px-3 py-1 bg-indigo-500 hover:bg-indigo-600 text-black font-bold rounded transition-colors">+</button>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label class="block text-xs text-gray-500 mb-1">Nombre de Usuario</label>
                                <input type="text" id="ghost-user-input" class="w-full bg-black/50 border-gray-700 text-sm" placeholder="Escribe algo..." />
                            </div>
                        </div>
                    </div>

                    <div class="info-box bg-indigo-500/5 border-indigo-500/20 text-indigo-300/80 text-sm p-4 rounded-lg">
                        💡 <strong>Prueba esto:</strong> Abre esta misma página en una nueva pestaña (o ventana de incógnito si el navegador lo permite) y verás cómo los cambios se reflejan al instante.
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2 text-gray-400">Sync Activity Log</label>
                    <div id="consoleOutputGhost" class="console-output h-[220px]"></div>
                </div>
            </div>
            
            <div class="flex flex-wrap gap-3 mt-4">
                <button id="btn-ghost-reset" class="btn btn-secondary text-xs">Reset Store</button>
                <button id="btn-ghost-clear-log" class="btn btn-secondary text-xs">Clear Log</button>
            </div>
        </div>`;
    }

    return '';
}

function buildWrapperSection(w, idx) {
    return `
    <section class="wrapper-section fade-in max-w-6xl mx-auto" style="animation-delay:${idx * 0.07}s">
        <!-- Header -->
        <div class="mb-8">
            <span class="badge ${w.badgeColor}">${w.category}</span>
            <h2 class="text-4xl font-bold mt-4 mb-3">${w.title}</h2>
            <p class="text-xl font-medium" style="color:${w.accentColor}">${w.killerFeature}</p>
        </div>

        <!-- Concept Section (Optional) -->
        ${w.concept ? `
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-4">Explicación Conceptual</h3>
            <p class="text-gray-300 leading-relaxed">${w.concept}</p>
        </div>` : ''}

        <!-- Features Grid -->
        <div class="card p-8 mb-8">
            <h3 class="text-2xl font-semibold mb-4">Características Principales</h3>
            <div class="grid md:grid-cols-3 gap-4">
                ${buildFeaturesGrid(w.features)}
            </div>
        </div>

        <!-- Live Demo -->
        ${buildDemoHTML(w)}

        <!-- Innovation & Use Cases (Optional) -->
        ${w.innovation || w.useCases ? `
        <div class="grid md:grid-cols-2 gap-6 mb-8">
            ${w.innovation ? `
            <div class="card p-8">
                <h3 class="text-2xl font-semibold mb-4">¿Por qué es innovador?</h3>
                <p class="text-gray-300 leading-relaxed">${w.innovation}</p>
            </div>` : ''}
            ${w.useCases ? `
            <div class="card p-8">
                <h3 class="text-2xl font-semibold mb-4">Casos de Uso Modernos</h3>
                <ul class="space-y-3">
                    ${w.useCases.map(u => `
                        <li class="flex items-start">
                            <span class="text-amber-400 mr-2">→</span>
                            <span class="text-gray-300">${u}</span>
                        </li>`).join('')}
                </ul>
            </div>` : ''}
        </div>` : ''}

        <!-- Source Code -->
        <div class="card p-8 mb-8">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-2xl font-semibold">Código Fuente</h3>
                <button data-copy-id="code-${w.id}" class="btn btn-secondary text-sm copy-btn">
                    📋 Copy to Clipboard
                </button>
            </div>
            <div class="code-block">
                <pre id="code-${w.id}"><code class="text-gray-300">${escapeHTML(w.code)}</code></pre>
            </div>
        </div>

        <!-- Technical Specs -->
        <div class="card p-8">
            <h3 class="text-2xl font-semibold mb-6">Ficha Técnica</h3>
            <div class="overflow-x-auto">
                <table class="w-full">
                    <tbody class="divide-y divide-gray-800">
                        ${buildSpecsRows(w.specs)}
                    </tbody>
                </table>
            </div>
        </div>
    </section>`;
}

// ── Public API ────────────────────────────────────────────────

/**
 * Renders the filtered wrapper cards into #wrappersContainer.
 * @param {Array} filteredWrappers
 * @param {number} total - total number of all wrappers (for counter)
 * @param {string} filter - active filter id
 */
export function renderCards(filteredWrappers, total, filter) {
    const container = document.getElementById('wrappersContainer');

    if (filteredWrappers.length === 0) {
        container.innerHTML = `
        <div class="empty-state fade-in">
            <div class="empty-icon">🔍</div>
            <h3 class="text-xl font-semibold mb-2">Sin resultados</h3>
            <p class="text-gray-500">No hay wrappers en la categoría <strong>${filter}</strong> todavía.<br>Esta sección está en el roadmap. ¡Vuelve pronto!</p>
        </div>`;
        return;
    }

    container.innerHTML = filteredWrappers.map((w, idx) => buildWrapperSection(w, idx)).join('');

    // Wire copy buttons (using data attributes instead of inline onclick)
    container.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => copyWrapperCode(btn.dataset.copyId));
    });
}

/**
 * Renders the category bento grid into #categoryGrid.
 * @param {Array} categories
 * @param {Array} allWrappers
 * @param {string} activeFilter
 */
export function renderCategories(categories, allWrappers, activeFilter) {
    const grid = document.getElementById('categoryGrid');

    grid.innerHTML = categories.map(cat => {
        const count = cat.id === 'all'
            ? allWrappers.length
            : allWrappers.filter(w => w.category === cat.id).length;

        return `
        <button
            class="category-btn ${activeFilter === cat.id ? 'active' : ''}"
            data-category="${cat.id}"
            id="cat-${cat.id.replace(/[^a-z0-9]/gi, '-')}"
            aria-pressed="${activeFilter === cat.id}"
        >
            <div class="flex items-center">
                <span class="text-2xl">${cat.icon}</span>
                <span class="cat-title">${cat.label}</span>
            </div>
            <p class="cat-desc">${cat.desc}</p>
            <span class="cat-count">${count} wrapper${count !== 1 ? 's' : ''}</span>
        </button>`;
    }).join('');
}

/**
 * Updates the active state of category buttons without re-rendering the grid.
 * @param {string} activeCategory
 */
export function setActiveCategoryUI(activeCategory) {
    document.querySelectorAll('.category-btn').forEach(btn => {
        const isActive = btn.dataset.category === activeCategory;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive);
    });
}

/**
 * Updates the results info counter text.
 * @param {number} filteredCount
 * @param {number} total
 * @param {string} filter
 */
export function updateResultsInfo(filteredCount, total, filter) {
    const info = document.getElementById('resultsInfo');
    if (!info) return;
    info.textContent = filteredCount === total
        ? `${total} wrappers disponibles`
        : `${filteredCount} de ${total} wrappers · filtro: "${filter === 'all' ? 'Todos' : filter}"`;
}

/**
 * Re-wires the Safe-Fetch method select/body toggle after DOM rebuild.
 * Must be called after renderCards() because it rebuilds the DOM.
 */
export function wireSafeFetchToggle() {
    const methodSelect = document.getElementById('fetchMethod');
    const bodyContainer = document.getElementById('fetchBodyContainer');
    if (!methodSelect || !bodyContainer) return;

    methodSelect.addEventListener('change', (e) => {
        if (e.target.value === 'POST') {
            bodyContainer.classList.remove('hidden');
            document.getElementById('fetchUrl').value = 'https://jsonplaceholder.typicode.com/posts';
        } else {
            bodyContainer.classList.add('hidden');
            document.getElementById('fetchUrl').value = 'https://jsonplaceholder.typicode.com/posts/1';
        }
    });
}
