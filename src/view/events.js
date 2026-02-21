// ============================================================
// VIEW — events.js
// Event handler initializers.
// Wires up category buttons, search input, and demo UIs.
// Callbacks are injected from the controller (main.js).
// ============================================================

// ── SmartStorage Runtime (for Live Demo) ─────────────────────

const SmartStorage = {
    set(key, value, ttl = null) {
        try {
            const item = { value, expiry: ttl ? Date.now() + ttl : null };
            localStorage.setItem(key, JSON.stringify(item));
        } catch (error) {
            console.warn(`SmartStorage.set failed for key "${key}":`, error.message);
        }
    },
    get(key) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const item = JSON.parse(raw);
            if (item.expiry && Date.now() > item.expiry) {
                localStorage.removeItem(key);
                return null;
            }
            return item.value;
        } catch (error) {
            console.warn(`SmartStorage.get failed for key "${key}":`, error.message);
            return null;
        }
    },
    remove(key) {
        try { localStorage.removeItem(key); }
        catch (error) { console.warn(`SmartStorage.remove failed:`, error.message); }
    },
    clearExpired() {
        let cleared = 0;
        try {
            const keys = Object.keys(localStorage);
            const now = Date.now();
            keys.forEach(key => {
                try {
                    const item = JSON.parse(localStorage.getItem(key));
                    if (item?.expiry && now > item.expiry) { localStorage.removeItem(key); cleared++; }
                } catch { /* ignore non-SmartStorage keys */ }
            });
        } catch (error) { console.warn('SmartStorage.clearExpired failed:', error.message); }
        return cleared;
    },
    clear() {
        try { localStorage.clear(); }
        catch (error) { console.warn('SmartStorage.clear failed:', error.message); }
    }
};

// ── SafeFetch Runtime (for Live Demo) ────────────────────────

const SafeFetch = {
    async request(url, options = {}) {
        const { timeout = 8000, retries = 3, ...fetchOptions } = options;
        let attempt = 0;
        const execute = async () => {
            attempt++;
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), timeout);
            try {
                _logSafeFetch(`Attempt ${attempt}/${retries + 1}: Fetching ${url}...`, 'info');
                const response = await fetch(url, { ...fetchOptions, signal: controller.signal });
                clearTimeout(id);
                if (!response.ok) throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
                const contentType = response.headers.get('content-type');
                const data = contentType && contentType.includes('application/json')
                    ? await response.json()
                    : await response.text();
                return { data, error: null, ok: true };
            } catch (err) {
                clearTimeout(id);
                const msg = err.name === 'AbortError' ? `Timeout (${timeout}ms)` : err.message;
                _logSafeFetch(`❌ Failed attempt ${attempt}: ${msg}`, 'error');
                if (attempt <= retries) {
                    const delay = 500 * Math.pow(2, attempt - 1);
                    _logSafeFetch(`⏳ Retrying in ${delay}ms...`, 'info');
                    await new Promise(r => setTimeout(r, delay));
                    return execute();
                }
                return { data: null, error: `Failed after ${attempt - 1} retries: ${msg}`, ok: false };
            }
        };
        return execute();
    },
    get(url, options = {}) { return this.request(url, { ...options, method: 'GET' }); },
    post(url, body, options = {}) {
        return this.request(url, {
            ...options, method: 'POST',
            headers: { 'Content-Type': 'application/json', ...options.headers },
            body: JSON.stringify(body)
        });
    }
};

// ── nanoSignal Runtime (for Live Demo) ────────────────────────

let context = [];

const nanoSignal = {
    createSignal(value) {
        const subscriptions = new Set();
        const read = () => {
            const observer = context[context.length - 1];
            if (observer) subscriptions.add(observer);
            return value;
        };
        const write = (newValue) => {
            const next = typeof newValue === 'function' ? newValue(value) : newValue;
            if (next !== value) {
                value = next;
                [...subscriptions].forEach(fn => fn());
            }
        };
        return [read, write];
    },
    createEffect(fn) {
        const execute = () => {
            context.push(execute);
            try { fn(); } finally { context.pop(); }
        };
        execute();
    },
    createComputed(fn) {
        const [val, setVal] = this.createSignal();
        this.createEffect(() => setVal(fn()));
        return val;
    }
};

// ── ghostSync Runtime (for Live Demo) ────────────────────────

const ghostSync = {
    createStore(key, initialState = {}) {
        const channel = window.BroadcastChannel ? new BroadcastChannel(`ghost-${key}`) : null;
        const subscribers = new Set();

        const saved = localStorage.getItem(key);
        let currentState = saved ? JSON.parse(saved) : initialState;

        const notify = () => {
            subscribers.forEach(fn => fn(currentState));
            localStorage.setItem(key, JSON.stringify(currentState));
        };

        const handler = {
            get(target, prop) {
                if (typeof target[prop] === 'object' && target[prop] !== null) {
                    return new Proxy(target[prop], handler);
                }
                return target[prop];
            },
            set(target, prop, value) {
                if (target[prop] === value) return true;
                target[prop] = value;
                notify();
                channel?.postMessage({ type: 'sync', state: currentState });
                return true;
            }
        };

        const proxy = new Proxy(currentState, handler);

        const onSync = (event) => {
            if (event.type === 'storage' && event.key === key) {
                currentState = JSON.parse(event.newValue);
                subscribers.forEach(fn => fn(currentState));
            } else if (event.data?.type === 'sync') {
                currentState = event.data.state;
                subscribers.forEach(fn => fn(currentState));
            }
        };

        if (channel) channel.onmessage = onSync;
        else window.addEventListener('storage', onSync);

        return {
            state: proxy,
            subscribe: (fn) => {
                subscribers.add(fn);
                fn(currentState);
                return () => subscribers.delete(fn);
            }
        };
    }
};

// ── Console Log Helpers ───────────────────────────────────────

function _log(outputId, msg, type = 'info') {
    const output = document.getElementById(outputId);
    if (!output) return;
    const line = document.createElement('div');
    line.className = `console-line ${type}`;
    const ts = new Date().toLocaleTimeString();
    line.innerHTML = `<span style="color:#666;margin-right:8px">[${ts}]</span><span>${msg}</span>`;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
}

function _logStorage(msg, type) { _log('consoleOutput', msg, type); }
function _logSafeFetch(msg, type) { _log('consoleOutputSafeFetch', msg, type); }
function _logNano(msg, type) { _log('consoleOutputNano', msg, type); }
function _logGhost(msg, type) { _log('consoleOutputGhost', msg, type); }

// ── SmartStorage Demo Handlers ────────────────────────────────

function _demoSet() {
    const key = document.getElementById('demoKey')?.value.trim();
    const valueStr = document.getElementById('demoValue')?.value.trim();
    const ttl = document.getElementById('demoTTL')?.value.trim();
    if (!key) return _logStorage('❌ Error: Key is required', 'error');
    if (!valueStr) return _logStorage('❌ Error: Value is required', 'error');
    try {
        let value;
        try { value = JSON.parse(valueStr); } catch { value = valueStr; }
        const ttlMs = ttl ? parseInt(ttl) : null;
        SmartStorage.set(key, value, ttlMs);
        const ttlMsg = ttlMs ? ` (TTL: ${ttlMs}ms)` : ' (sin expiración)';
        _logStorage(`✅ Set: "${key}" = ${JSON.stringify(value)}${ttlMsg}`, 'success');
    } catch (err) { _logStorage(`❌ Error: ${err.message}`, 'error'); }
}

function _demoGet() {
    const key = document.getElementById('demoKey')?.value.trim();
    if (!key) return _logStorage('❌ Error: Key is required', 'error');
    const value = SmartStorage.get(key);
    if (value === null) _logStorage(`⚠️ Get: "${key}" = null (no existe o expiró)`, 'info');
    else _logStorage(`✅ Get: "${key}" = ${JSON.stringify(value)}`, 'success');
}

function _demoRemove() {
    const key = document.getElementById('demoKey')?.value.trim();
    if (!key) return _logStorage('❌ Error: Key is required', 'error');
    SmartStorage.remove(key);
    _logStorage(`✅ Removed: "${key}"`, 'success');
}

function _demoClearExpired() {
    const count = SmartStorage.clearExpired();
    _logStorage(`✅ Cleared ${count} expired key(s)`, 'success');
}

function _demoClear() {
    if (confirm('⚠️ ¿Estás seguro de limpiar TODO el localStorage?')) {
        SmartStorage.clear();
        _logStorage('✅ All localStorage cleared', 'success');
    }
}

// ── SafeFetch Demo Handlers ───────────────────────────────────

async function _demoSafeFetch() {
    const url = document.getElementById('fetchUrl')?.value;
    const method = document.getElementById('fetchMethod')?.value;
    const timeout = parseInt(document.getElementById('fetchTimeout')?.value) || 3000;
    const retries = parseInt(document.getElementById('fetchRetries')?.value) || 3;
    const options = { timeout, retries };

    _logSafeFetch(`🚀 Starting Request: ${method} ${url}`, 'info');
    const start = Date.now();
    let result;

    if (method === 'POST') {
        try {
            const body = JSON.parse(document.getElementById('fetchBody')?.value);
            result = await SafeFetch.post(url, body, options);
        } catch (e) {
            _logSafeFetch(`❌ Invalid JSON Body: ${e.message}`, 'error');
            return;
        }
    } else {
        result = await SafeFetch.get(url, options);
    }

    const duration = Date.now() - start;
    if (result.ok) {
        _logSafeFetch(`✅ Success (${duration}ms):`, 'success');
        _logSafeFetch(JSON.stringify(result.data, null, 2), 'success');
    } else {
        _logSafeFetch(`⛔ Final Error (${duration}ms):`, 'error');
        _logSafeFetch(result.error, 'error');
    }
}

// ── nanoSignal Demo Handlers ──────────────────────────────────

let _nanoState = {
    setCount: null,
    count: null
};

function _initNanoSignalDemo() {
    if (_nanoState.setCount) return; // already init

    const [count, setCount] = nanoSignal.createSignal(0);
    const double = nanoSignal.createComputed(() => count() * 2);

    _nanoState.count = count;
    _nanoState.setCount = setCount;

    // Effect for the log
    nanoSignal.createEffect(() => {
        const val = count();
        _logNano(`Effect triggered: count is now ${val}`, 'info');
    });

    // Effect for the UI displays
    nanoSignal.createEffect(() => {
        const el = document.getElementById('nano-count-display');
        if (el) el.textContent = count();
    });

    nanoSignal.createEffect(() => {
        const el = document.getElementById('nano-double-display');
        if (el) el.textContent = double();
    });
}

function _incrementNanoSignal() {
    if (!_nanoState.setCount) _initNanoSignalDemo();
    _nanoState.setCount(c => c + 1);
}

function _decrementNanoSignal() {
    if (!_nanoState.setCount) _initNanoSignalDemo();
    _nanoState.setCount(c => c - 1);
}

function _resetNanoSignal() {
    if (!_nanoState.setCount) _initNanoSignalDemo();
    _nanoState.setCount(0);
    _logNano('Signal reset to 0', 'success');
}

// ── ghostSync Demo Handlers ──────────────────────────────────

let _ghostStore = null;

function _initGhostSyncDemo() {
    if (_ghostStore) return;

    _ghostStore = ghostSync.createStore('ghost-demo-counter', { count: 0, username: '' });

    _ghostStore.subscribe(state => {
        const countEl = document.getElementById('ghost-count-display');
        const userEl = document.getElementById('ghost-user-input');

        if (countEl) countEl.textContent = state.count;
        if (userEl && userEl.value !== state.username) userEl.value = state.username;

        _logGhost(`Store updated: { count: ${state.count}, user: "${state.username}" }`, 'info');
    });

    const userIn = document.getElementById('ghost-user-input');
    if (userIn) {
        userIn.addEventListener('input', (e) => {
            _ghostStore.state.username = e.target.value;
        });
    }
}

function _incrementGhost() {
    if (!_ghostStore) _initGhostSyncDemo();
    _ghostStore.state.count++;
}

function _decrementGhost() {
    if (!_ghostStore) _initGhostSyncDemo();
    _ghostStore.state.count--;
}

function _resetGhost() {
    if (!_ghostStore) _initGhostSyncDemo();
    _ghostStore.state.count = 0;
    _ghostStore.state.username = '';
    _logGhost('Store reset to Defaults', 'success');
}

// ── Public Initializers ───────────────────────────────────────

/**
 * Wires up click events on category buttons.
 * Uses event delegation on the grid container.
 * @param {function} onCategorySelect - callback(categoryId: string)
 */
export function initCategoryListeners(onCategorySelect) {
    const grid = document.getElementById('categoryGrid');
    if (!grid) return;

    // Use event delegation — re-rendering the grid kills direct listeners
    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.category-btn');
        if (!btn) return;
        onCategorySelect(btn.dataset.category);
    });
}

/**
 * Wires up input event on the search bar.
 * @param {function} onSearch - callback(query: string)
 */
export function initSearchListener(onSearch) {
    const input = document.getElementById('searchInput');
    if (!input) return;

    input.addEventListener('input', (e) => {
        onSearch(e.target.value);
    });
}

/**
 * Wires up all demo button listeners.
 * Must be called AFTER renderCards() rebuilds the DOM for each render.
 * Uses event delegation on #wrappersContainer to survive re-renders.
 */
export function initDemoListeners() {
    const container = document.getElementById('wrappersContainer');
    if (!container) return;

    container.addEventListener('click', async (e) => {
        const id = e.target.id;
        switch (id) {
            case 'btn-demo-set': _demoSet(); break;
            case 'btn-demo-get': _demoGet(); break;
            case 'btn-demo-remove': _demoRemove(); break;
            case 'btn-demo-clear-expired': _demoClearExpired(); break;
            case 'btn-demo-clear': _demoClear(); break;
            case 'btn-safe-fetch-run': await _demoSafeFetch(); break;
            case 'btn-safe-fetch-clear': {
                const el = document.getElementById('consoleOutputSafeFetch');
                if (el) el.innerHTML = '';
                break;
            }
            case 'link-timeout': {
                e.preventDefault();
                const el = document.getElementById('fetchUrl');
                if (el) el.value = 'https://httpstat.us/200?sleep=4000';
                break;
            }
            case 'link-error500': {
                e.preventDefault();
                const el = document.getElementById('fetchUrl');
                if (el) el.value = 'https://httpstat.us/500';
                break;
            }
            case 'btn-nano-inc': _incrementNanoSignal(); break;
            case 'btn-nano-dec': _decrementNanoSignal(); break;
            case 'btn-nano-reset': _resetNanoSignal(); break;
            case 'btn-nano-clear-log': {
                const el = document.getElementById('consoleOutputNano');
                if (el) el.innerHTML = '';
                break;
            }
            case 'btn-ghost-inc': _incrementGhost(); break;
            case 'btn-ghost-dec': _decrementGhost(); break;
            case 'btn-ghost-reset': _resetGhost(); break;
            case 'btn-ghost-clear-log': {
                const el = document.getElementById('consoleOutputGhost');
                if (el) el.innerHTML = '';
                break;
            }
        }
    });
}
