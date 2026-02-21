// ============================================================
// MODEL — Single Source of Truth
// All wrapper data and category metadata lives here.
// No logic, no DOM, just pure data.
// ============================================================

export const WRAPPERS = [
  {
    id: 'smart-localstorage',
    category: 'Storage & Data',
    title: 'Smart-LocalStorage',
    badgeColor: 'border border-purple-500/30 text-purple-300 bg-purple-500/10',
    accentColor: '#c4b5fd',
    killerFeature: '🎯 Olvídate de JSON.parse(), JSON.stringify() y claves que nunca expiran',
    features: [
      { icon: '✨', color: 'text-cyan-400', label: 'Auto-serialización', desc: 'Sin JSON.parse/stringify manual' },
      { icon: '⏱️', color: 'text-purple-400', label: 'TTL nativo', desc: 'Expira claves automáticamente' },
      { icon: '🧹', color: 'text-green-400', label: 'Limpieza inteligente', desc: 'clearExpired() libera memoria' }
    ],
    hasDemo: 'smart-storage',
    code: `const SmartStorage = {
  set(key, value, ttl = null) {
    try {
      const item = {
        value,
        expiry: ttl ? Date.now() + ttl : null
      };
      localStorage.setItem(key, JSON.stringify(item));
    } catch (error) {
      console.warn(\`SmartStorage.set failed for key "\${key}":\`, error.message);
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
      console.warn(\`SmartStorage.get failed for key "\${key}":\`, error.message);
      return null;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn(\`SmartStorage.remove failed for key "\${key}":\`, error.message);
    }
  },

  clearExpired() {
    let cleared = 0;
    try {
      const keys = Object.keys(localStorage);
      const now = Date.now();

      keys.forEach(key => {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) return;

          const item = JSON.parse(raw);

          if (item.expiry && now > item.expiry) {
            localStorage.removeItem(key);
            cleared++;
          }
        } catch {
          // Ignorar claves que no sean del formato SmartStorage
        }
      });
    } catch (error) {
      console.warn('SmartStorage.clearExpired failed:', error.message);
    }
    return cleared;
  },

  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.warn('SmartStorage.clear failed:', error.message);
    }
  }
};`,
    specs: [
      { label: 'Peso del Snippet', value: '< 1kb minificado (~0.8kb gzipped)', highlight: true },
      { label: 'Browser Support', value: 'Chrome 51+, Firefox 54+, Safari 10+, Edge 15+' },
      { label: 'Dependencias', value: 'Ninguna (100% Vanilla JS)', highlight: true, color: 'text-green-400' },
      { label: 'Manejo de Errores', value: 'Try/catch en todos los métodos + fallback silencioso' },
      { label: 'Compatibilidad', value: 'localStorage deshabilitado/lleno no genera crash' }
    ]
  },
  {
    id: 'safe-fetch',
    category: 'Network & API',
    title: 'Safe-Fetch',
    badgeColor: 'border border-green-500/30 text-green-400 bg-green-500/10',
    accentColor: '#4ade80',
    killerFeature: '🛡️ Resiliencia automática: transforma fetch en un tanque',
    features: [
      { icon: '🔄', color: 'text-cyan-400', label: 'Auto-Retries', desc: 'Recuperación automática de fallos de red' },
      { icon: '⏱️', color: 'text-purple-400', label: 'Timeout Nativo', desc: 'Evita que tu app se cuelgue indefinidamente' },
      { icon: '🛡️', color: 'text-green-400', label: 'Error-Free', desc: 'Siempre retorna un objeto, nunca lanza una excepción' }
    ],
    hasDemo: 'safe-fetch',
    code: `const SafeFetch = {
  async request(url, options = {}) {
    const { timeout = 8000, retries = 3, ...fetchOptions } = options;
    let attempt = 0;

    const execute = async () => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, { ...fetchOptions, signal: controller.signal });
        clearTimeout(id);
        if (!response.ok) throw new Error(\`HTTP Error: \${response.status}\`);

        const data = response.headers.get('content-type')?.includes('application/json')
            ? await response.json()
            : await response.text();

        return { data, error: null, ok: true };
      } catch (err) {
        clearTimeout(id);
        const isAbort = err.name === 'AbortError';
        const msg = isAbort ? \`Timeout (\${timeout}ms)\` : err.message;

        if (attempt < retries) {
          attempt++;
          const delay = 500 * Math.pow(2, attempt - 1);
          await new Promise(r => setTimeout(r, delay));
          return execute();
        }
        return { data: null, error: \`Failed after \${attempt} retries: \${msg}\`, ok: false };
      }
    };
    return execute();
  },
  get(url, options = {}) { return this.request(url, { ...options, method: 'GET' }); },
  post(url, body, options = {}) {
    return this.request(url, {
      ...options,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      body: JSON.stringify(body)
    });
  }
};`,
    specs: [
      { label: 'Peso del Snippet', value: '< 1kb minificado', highlight: true },
      { label: 'Browser Support', value: 'Chrome 66+, FF 57+, Edge 16+ (AbortController)' },
      { label: 'Dependencias', value: 'Ninguna (100% Vanilla JS)', color: 'text-green-400' },
      { label: 'Retry Strategy', value: 'Exponential backoff: 500ms → 1s → 2s' },
      { label: 'Timeout', value: 'AbortController nativo, configurable por request' }
    ]
  },
  {
    id: 'nanosignal',
    category: 'Estado & Reactividad',
    title: 'nanoSignal – Reactividad moderna en Vanilla JS',
    badgeColor: 'border border-amber-500/30 text-amber-300 bg-amber-500/10',
    accentColor: '#fbbf24',
    killerFeature: 'Reactividad estilo SolidJS en puro Vanilla JS y ultra ligero',
    concept: 'Sistema de reactividad de grano fino basado en un grafo de dependencias invisible. Los efectos se suscriben automáticamente a las señales que consumen durante su ejecución, eliminando la necesidad de dependencias manuales o hooks complejos.',
    innovation: 'A diferencia de enfoques basados en Diffing o Proxies pesados, nanoSignal utiliza un mecanismo de "Context Stack" para el rastreo de dependencias. Esto permite actualizaciones atómicas que solo afectan a las partes del sistema que realmente han cambiado, manteniendo un rendimiento máximo con un peso ínfimo.',
    useCases: [
      'Micro-frameworks sin dependencias',
      'Sistemas de diseño reactivos con Web Components',
      'Gestión de estado ultra-eficiente en Dashboards',
      'Aplicaciones Progressive Web Apps (PWA) de alto rendimiento'
    ],
    features: [
      { icon: '📡', color: 'text-amber-400', label: 'Signals', desc: 'Primitivas de estado con tracking automático' },
      { icon: '🔄', color: 'text-blue-400', label: 'Automatic Tracking', desc: 'Efectos que se auto-suscriben a dependencias' },
      { icon: '🧮', color: 'text-green-400', label: 'Computed', desc: 'Estado derivado que solo se recalcula si es necesario' }
    ],
    hasDemo: 'nanosignal',
    code: `// El Core de la Reactividad
let context = [];

export function createSignal(value) {
  const subscriptions = new Set();

  const read = () => {
    const observer = context[context.length - 1];
    if (observer) subscriptions.add(observer);
    return value;
  };

  const write = (newValue) => {
    value = typeof newValue === 'function' ? newValue(value) : newValue;
    [...subscriptions].forEach(fn => fn());
  };

  return [read, write];
}

export function createEffect(fn) {
  const execute = () => {
    context.push(execute);
    try { fn(); } finally { context.pop(); }
  };
  execute();
}

export function createComputed(fn) {
  const [val, setVal] = createSignal();
  createEffect(() => setVal(fn()));
  return val;
}`,
    specs: [
      { label: 'Peso del Snippet', value: '< 200 bytes (Core)', highlight: true },
      { label: 'Tracking', value: 'Automático basado en Context Stack' },
      { label: 'Dependencias', value: '0 (Zero Dependencies)', color: 'text-green-400' },
      { label: 'Eficiencia', value: 'Actualizaciones quirúrgicas por componente' }
    ]
  },
  {
    id: 'ghostsync',
    category: 'Estado & Arquitectura Moderna',
    title: 'ghostSync – Persistent Reactive Store Multi-Tab',
    badgeColor: 'border border-indigo-500/30 text-indigo-300 bg-indigo-500/10',
    accentColor: '#818cf8',
    killerFeature: 'Sincronización de estado en tiempo real entre múltiples pestañas sin servidor',
    concept: 'ghostSync resuelve el problema de la fragmentación de estado en aplicaciones multi-pestaña. Al utilizar BroadcastChannel y almacenamiento persistente, asegura que un cambio en la Pestaña A se refleje instantáneamente en la Pestaña B, manteniendo una experiencia de usuario coherente y fluida.',
    innovation: 'Utiliza una arquitectura de Proxy reactivo combinada con un bus de mensajes (BroadcastChannel). A diferencia de las soluciones que dependen únicamente del evento "storage", ghostSync ofrece latencia casi cero y una API de suscripción de grano fino que evita re-renderizados innecesarios.',
    useCases: [
      'Carritos de compra sincronizados',
      'Sincronización de sesiones de usuario y autenticación',
      'Dashboards con actualizaciones multi-ventana',
      'Configuraciones de perfil que afectan a toda la aplicación'
    ],
    features: [
      { icon: '🔄', color: 'text-indigo-400', label: 'Multi-Tab Sync', desc: 'Sincronización instantánea vía BroadcastChannel' },
      { icon: '💾', color: 'text-emerald-400', label: 'Persistence', desc: 'Persistencia automática en localStorage' },
      { icon: '🛡️', color: 'text-cyan-400', label: 'Proxy Reactive', desc: 'Detección de cambios transparente mediante Proxies' }
    ],
    hasDemo: 'ghostsync',
    code: `export function createStore(key, initialState = {}) {
  const channel = window.BroadcastChannel ? new BroadcastChannel(\`ghost-\${key}\`) : null;
  const subscribers = new Set();
  
  // Cargar estado inicial persistido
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

  // Escuchar otras pestañas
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
    },
    destroy: () => {
      channel?.close();
      window.removeEventListener('storage', onSync);
    }
  };
}`,
    specs: [
      { label: 'Peso del Snippet', value: '< 1.5kb minificado', highlight: true },
      { label: 'Latency', value: '~5ms (BroadcastChannel)', highlight: true, color: 'text-cyan-400' },
      { label: 'Fallbacks', value: 'Storage Event (Safari < 15.4)' },
      { label: 'Dependencias', value: '0 (Pure Vanilla JS)', color: 'text-green-400' }
    ]
  }
];

export const CATEGORIES = [
  {
    id: 'all',
    label: 'Todos',
    icon: '🗂️',
    desc: 'Todos los recursos disponibles'
  },
  {
    id: 'Network & API',
    label: 'Network & API',
    icon: '🌐',
    desc: 'Resiliencia en peticiones HTTP'
  },
  {
    id: 'Storage & Data',
    label: 'Storage & Data',
    icon: '💾',
    desc: 'Persistencia inteligente con TTL'
  },
  {
    id: 'Browser Features',
    label: 'Browser Features',
    icon: '🎯',
    desc: 'UX avanzada con APIs de hardware'
  },
  {
    id: 'Performance & Logic',
    label: 'Performance & Logic',
    icon: '⚡',
    desc: 'Optimización y lógica reactiva'
  },
  {
    id: 'Estado & Reactividad',
    label: 'Estado & Reactividad',
    icon: '🔗',
    desc: 'Signals y efectos reactivos modernos'
  },
  {
    id: 'Estado & Arquitectura Moderna',
    label: 'Estado & Arquitectura Moderna',
    icon: '👻',
    desc: 'Stores persistentes y sync multi-pestaña'
  }
];
