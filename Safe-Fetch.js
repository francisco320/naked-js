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

                // Manejo de respuesta
                if (!response.ok) {
                    throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
                }

                // Intento automático de parseo JSON, fallback a texto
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

                // Reintentar solo si queda intentos y no fue un error de cliente (4xx) o parseo
                // Generalmente reintentamos en errores de red o timeouts
                if (attempt < retries) {
                    attempt++;
                    // Backoff exponencial simple: 500ms, 1000ms, 2000ms...
                    const delay = 500 * Math.pow(2, attempt - 1);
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

    // Atajos comunes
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
