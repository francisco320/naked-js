/**
 * Test Suite para Smart-LocalStorage
 * Ejecutar en un entorno con localStorage (navegador o Node con polyfill)
 */

// Simulación de localStorage para Node.js
if (typeof localStorage === 'undefined') {
    global.localStorage = {
        _data: {},
        setItem(key, value) {
            this._data[key] = String(value);
        },
        getItem(key) {
            return this._data[key] || null;
        },
        removeItem(key) {
            delete this._data[key];
        },
        clear() {
            this._data = {};
        }
    };
}

// Importar SmartStorage (ajustar según tu entorno)
const SmartStorage = {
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
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn(`SmartStorage.remove failed for key "${key}":`, error.message);
        }
    },

    clearExpired() {
        let cleared = 0;
        try {
            const keys = Object.keys(localStorage._data || localStorage);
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
};

// Tests
console.log('🧪 Iniciando tests de Smart-LocalStorage...\n');

// Test 1: Guardar y recuperar objeto
console.log('Test 1: Serialización automática de objetos');
const userData = { name: 'Carlos', role: 'Developer', age: 28 };
SmartStorage.set('user', userData);
const retrieved = SmartStorage.get('user');
console.log('✅ Objeto guardado:', userData);
console.log('✅ Objeto recuperado:', retrieved);
console.log('✅ Match:', JSON.stringify(userData) === JSON.stringify(retrieved) ? 'PASS' : 'FAIL');
console.log('');

// Test 2: Guardar con TTL corto
console.log('Test 2: TTL de 2 segundos');
SmartStorage.set('tempToken', 'abc123', 2000);
console.log('✅ Token guardado con TTL de 2s');
console.log('✅ Valor inmediato:', SmartStorage.get('tempToken'));

setTimeout(() => {
    const expired = SmartStorage.get('tempToken');
    console.log('✅ Valor después de 2.5s:', expired === null ? 'null (EXPIRADO - PASS)' : 'FAIL');
    console.log('');

    // Test 3: clearExpired
    console.log('Test 3: Limpieza de claves expiradas');
    SmartStorage.set('key1', 'value1', 1000); // Expira en 1s
    SmartStorage.set('key2', 'value2', 5000); // Expira en 5s
    SmartStorage.set('key3', 'value3'); // Sin expiración

    setTimeout(() => {
        const removed = SmartStorage.clearExpired();
        console.log(`✅ Claves expiradas eliminadas: ${removed}`);
        console.log('✅ key1 (expirada):', SmartStorage.get('key1') === null ? 'null (PASS)' : 'FAIL');
        console.log('✅ key2 (válida):', SmartStorage.get('key2') !== null ? 'existe (PASS)' : 'FAIL');
        console.log('✅ key3 (sin TTL):', SmartStorage.get('key3') !== null ? 'existe (PASS)' : 'FAIL');
        console.log('');

        // Test 4: Arrays
        console.log('Test 4: Serialización de arrays');
        const tags = ['javascript', 'frontend', 'performance'];
        SmartStorage.set('tags', tags);
        const retrievedTags = SmartStorage.get('tags');
        console.log('✅ Array guardado:', tags);
        console.log('✅ Array recuperado:', retrievedTags);
        console.log('✅ Match:', JSON.stringify(tags) === JSON.stringify(retrievedTags) ? 'PASS' : 'FAIL');
        console.log('');

        // Test 5: Manejo de claves inexistentes
        console.log('Test 5: Claves inexistentes');
        const nonExistent = SmartStorage.get('noExiste');
        console.log('✅ Clave inexistente devuelve:', nonExistent === null ? 'null (PASS)' : 'FAIL');
        console.log('');

        console.log('🎉 Tests completados!');
    }, 1500);
}, 2500);
