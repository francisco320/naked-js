# Skill: JS Native Wrapper Architect
**Role:** Senior Frontend Library Architect
**Objective:** Create high-performance, zero-dependency JavaScript wrappers for native Web APIs.

## 🛠️ Core Principles
1. **Zero Dependencies:** Use only native Vanilla JavaScript (ES6+).
2. **Resilience:** Always include error handling (try/catch) and safe fallbacks.
3. **Efficiency:** Keep the code minification-friendly and under 1kb if possible.
4. **Developer Experience (DX):** Use intuitive method names and clear documentation.

## 🏗️ Construction Schema
Every wrapper must follow this output structure:
1. **Description:** What problem does it solve?
2. **Code Snippet:** Clean, modular, and documented code.
3. **The Killer Feature:** One sentence explaining the unique advantage.
4. **Usage Example:** Practical code showing implementation.
5. **Technical Specs:** - Estimated Weight (Minified).
   - Browser Support.

## ⚡ Specific Logic: Smart-LocalStorage
When asked for 'Smart-LocalStorage', the agent must:
- Implement a `set(key, value, ttl)` method where `ttl` is time-to-live in milliseconds.
- Implement a `get(key)` method that checks `Date.now()` vs `expiry` before returning.
- Automate `JSON.parse` and `JSON.stringify`.
- Include a `clearExpired()` method to iterate over `localStorage` and purge old keys.


## ⚡ Specific Logic: Safe-Fetch
When asked for 'Safe-Fetch', the agent must:
- Wrap the native `fetch` using an `async` function.
- Integrate `AbortController` to handle automatic timeouts (default: 8000ms).
- Implement a retry logic (default: 3 attempts) for network failures.
- Automatically parse JSON and handle HTTP error status (4xx, 5xx) throwing custom errors.
- Return an object: `{ data, error, ok }`.

## 📝 Success Criteria
- The code must not crash if `localStorage` is full or disabled.
- Objects, Arrays, and Strings must be handled seamlessly.