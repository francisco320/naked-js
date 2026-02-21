/**
 * Smart-LocalStorage
 * Wrapper para localStorage con TTL automático y serialización JSON transparente
 */

const SmartStorage = {
    /**
     * Guarda un valor con tiempo de expiración opcional
     * @param {string} key - Clave de almacenamiento
     * @param {*} value - Valor a guardar (se serializa automáticamente)
     * @param {number|null} ttl - Tiempo de vida en milisegundos (null = sin expiración)
     */
    set(key, value, ttl = null) {
        try {
            const item = {
                value,
                expiry: ttl ? Date.now() + ttl : null
            };
            localStorage.setItem(key, JSON.stringify(item));
        } catch (error) {
            console.warn(`SmartStorage.set failed for key "${key}":`, error.message);
        }
    },

    /**
     * Recupera un valor si no ha expirado
     * @param {string} key - Clave de almacenamiento
     * @returns {*|null} - Valor deserializado o null si expiró/no existe
     */
    get(key) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;

            const item = JSON.parse(raw);

            // Verificar expiración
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

    /**
     * Elimina una clave específica
     * @param {string} key - Clave a eliminar
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn(`SmartStorage.remove failed for key "${key}":`, error.message);
        }
    },

    /**
     * Limpia todas las claves expiradas del localStorage
     * @returns {number} - Cantidad de claves eliminadas
     */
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

                    // Solo eliminar si tiene expiry y está vencido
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

    /**
     * Limpia todo el localStorage
     */
    clear() {
        try {
            localStorage.clear();
        } catch (error) {
            console.warn('SmartStorage.clear failed:', error.message);
        }
    }
};

export default SmartStorage;
