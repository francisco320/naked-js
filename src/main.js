// ============================================================
// CONTROLLER — main.js
// Application brain. Manages state. Coordinates Model ↔ View.
// Entry point: bootstrapped by index.html as type="module"
// ============================================================

import { WRAPPERS, CATEGORIES } from './model/wrappers.js';
import {
    renderCards,
    renderCategories,
    setActiveCategoryUI,
    updateResultsInfo,
    wireSafeFetchToggle
} from './view/ui.js';
import {
    initCategoryListeners,
    initSearchListener,
    initDemoListeners
} from './view/events.js';

// ── Application State ─────────────────────────────────────────

let activeFilter = 'all';
let searchQuery = '';

// ── Filter Logic ──────────────────────────────────────────────

function getFiltered() {
    return WRAPPERS.filter(w => {
        const matchesCategory = activeFilter === 'all' || w.category === activeFilter;
        const q = searchQuery.toLowerCase();
        const matchesSearch = !q
            || w.title.toLowerCase().includes(q)
            || w.category.toLowerCase().includes(q)
            || w.killerFeature.toLowerCase().includes(q)
            || w.code.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
    });
}

// ── Refresh ───────────────────────────────────────────────────

/**
 * Re-renders both the category grid and the wrapper cards
 * based on the current application state.
 */
function refresh() {
    const filtered = getFiltered();

    renderCategories(CATEGORIES, WRAPPERS, activeFilter);
    updateResultsInfo(filtered.length, WRAPPERS.length, activeFilter);
    renderCards(filtered, WRAPPERS.length, activeFilter);

    // Must be re-wired after every renderCards() since DOM is rebuilt
    wireSafeFetchToggle();
}

// ── Event Callbacks (injected into event layer) ───────────────

function handleCategorySelect(category) {
    activeFilter = category;
    searchQuery = ''; // clear search when picking a category

    // Sync the search input UI
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';

    setActiveCategoryUI(category);
    refresh();

    document.getElementById('wrappersContainer')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleSearch(query) {
    searchQuery = query;

    // When searching, reset category filter to 'all' for best results
    if (query) {
        activeFilter = 'all';
        setActiveCategoryUI('all');
    }

    refresh();
}

// ── Init ──────────────────────────────────────────────────────

function init() {
    // 1. Render initial UI
    refresh();

    // 2. Wire persistent event listeners
    initCategoryListeners(handleCategorySelect);
    initSearchListener(handleSearch);
    initDemoListeners(); // uses event delegation — wire once, survives re-renders
}

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', init);
