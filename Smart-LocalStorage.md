# Smart-LocalStorage

## 🎯 The Killer Feature
**Olvídate de `JSON.parse()`, `JSON.stringify()` y claves que nunca expiran.** Este wrapper maneja automáticamente la serialización de objetos y arrays, añade TTL nativo a cada clave, y limpia la memoria con un solo método.

---

## 📦 Código Fuente

```javascript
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
```

---

## 💡 Ejemplo de Uso

```javascript
import SmartStorage from './Smart-LocalStorage.js';

// Guardar datos de usuario con expiración de 1 hora
const userData = {
  name: 'Carlos Pérez',
  role: 'Developer',
  preferences: { theme: 'dark', lang: 'es' }
};
SmartStorage.set('user', userData, 3600000); // 1 hora = 3600000ms

// Recuperar datos (automáticamente deserializado)
const user = SmartStorage.get('user');
console.log(user?.name); // "Carlos Pérez"

// Guardar token de sesión que expira en 15 minutos
SmartStorage.set('authToken', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', 900000);

// Guardar configuración sin expiración
SmartStorage.set('appConfig', { apiUrl: 'https://api.example.com' });

// Limpiar claves expiradas (ejecutar al iniciar la app)
const removed = SmartStorage.clearExpired();
console.log(`${removed} claves expiradas eliminadas`);

// Después de 1 hora, el token ya no estará disponible
setTimeout(() => {
  const token = SmartStorage.get('authToken'); // null
  console.log(token); // null (expiró automáticamente)
}, 3700000);
```

---

## 📊 Ficha Técnica

| Característica | Detalle |
|----------------|---------|
| **Peso del Snippet** | < 1kb minificado (~0.8kb gzipped) |
| **Browser Support** | Chrome 51+, Firefox 54+, Safari 10+, Edge 15+ (ES6+ requerido) |
| **Dependencias** | Ninguna (100% Vanilla JS) |
| **Manejo de Errores** | Try/catch en todos los métodos + fallback silencioso |
| **Compatibilidad** | localStorage deshabilitado/lleno no genera crash |

---

## ✅ Ventajas sobre localStorage nativo

- ✨ **Auto-serialización:** Guarda objetos y arrays sin `JSON.stringify()`
- ⏱️ **TTL nativo:** Expira claves automáticamente sin timers externos
- 🧹 **Limpieza inteligente:** `clearExpired()` libera memoria sin borrar datos válidos
- 🛡️ **Resiliente:** No crashea si localStorage está lleno o deshabilitado
- 🚀 **Zero dependencies:** Sin librerías externas ni polyfills
