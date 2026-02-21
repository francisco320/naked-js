# Safe-Fetch

## 🎯 The Killer Feature
**Resiliencia automática para tu API:** Transform `fetch` en un tanque con reintentos automáticos, timeouts integrados y manejo de errores unificado, sin configurar nada.

---

## 📦 Código Fuente

```javascript
/**
 * Safe-Fetch
 * Wrapper para fetch con reintentos, timeout y manejo de errores robusto
 */

const SafeFetch = {
  /**
   * Realiza una petición HTTP con superpoderes
   * @param {string} url - URL destino
   * @param {Object} options - Opciones nativas de fetch + extras
   * @param {number} [options.timeout=8000] - Tiempo máximo de espera (ms)
   * @param {number} [options.retries=3] - Intentos adicionales en caso de fallo de red
   * @returns {Promise<{data: any, error: string|null, ok: boolean}>}
   */
  async request(url, options = {}) {
    const { 
      timeout = 8000, 
      retries = 3, 
      ...fetchOptions 
    } = options;

    let attempt = 0;

    const execute = async () => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal
        });

        clearTimeout(id);

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        let data;
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        return { data, error: null, ok: true };

      } catch (err) {
        clearTimeout(id);
        const isAbort = err.name === 'AbortError';
        const errorMessage = isAbort ? `Timeout (${timeout}ms)` : err.message;

        if (attempt < retries) {
          attempt++;
          const delay = 500 * Math.pow(2, attempt - 1); // Backoff: 500ms, 1s, 2s
          await new Promise(r => setTimeout(r, delay));
          return execute();
        }

        return { 
          data: null, 
          error: `SafeFetch request failed after ${attempt} retries: ${errorMessage}`, 
          ok: false 
        };
      }
    };

    return execute();
  },

  get(url, options = {}) {
    return this.request(url, { ...options, method: 'GET' });
  },

  post(url, body, options = {}) {
    return this.request(url, { 
      ...options, 
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      body: JSON.stringify(body) 
    });
  }
};

export default SafeFetch;
```

---

## 💡 Ejemplo de Uso

```javascript
import SafeFetch from './Safe-Fetch.js';

// 1. Petición GET simple (con retry y timeout automáticos)
const { data, error, ok } = await SafeFetch.get('https://api.example.com/users');

if (!ok) {
  console.error('Falló todo:', error); // "SafeFetch request failed after 3 retries..."
  return;
}
console.log('Usuarios:', data);

// 2. Petición POST con configuración personalizada
const result = await SafeFetch.post(
  'https://api.example.com/orders',
  { productId: 123, quantity: 2 },
  { 
    timeout: 3000, // Timeout más estricto (3s)
    retries: 5,    // Más persistencia (5 intentos)
    headers: { 'Authorization': 'Bearer ...' }
  }
);

// 3. Manejo unificado de errores (sin try/catch gigante)
if (result.ok) {
  showSuccess('Orden creada');
} else {
  showError(result.error);
}
```

---

## 📊 Ficha Técnica

| Característica | Detalle |
|----------------|---------|
| **Peso del Snippet** | < 1kb minificado |
| **Browser Support** | Modern Browsers (AbortController requerido: Chrome 66+, FF 57+, Edge 16+) |
| **Dependencias** | Ninguna (100% Vanilla JS) |
| **Resiliencia** | Retries exponenciales + Timeouts automáticos |
| **Return Value** | Objeto estandarizado `{ data, error, ok }` |

---

## ✅ Ventajas sobre fetch nativo

- 🛡️ **No crashea tu app:** Nunca lanza excepciones no controladas, siempre retorna un objeto.
- ⏱️ **Network Timeout:** `fetch` nativo no tiene timeout. Safe-Fetch sí (default 8s).
- 🔄 **Auto-Retries:** Si la red parpadea, Safe-Fetch lo intenta de nuevo automáticamente.
- 📄 **JSON Automático:** No más `await res.json()` repetitivo.
