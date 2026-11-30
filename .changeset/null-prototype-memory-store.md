---
"ssr-safe-storage": patch
---

Security: the in-memory fallback is now a `Map` instead of a plain object, so keys such as `__proto__`, `constructor` or `toString` are stored and read like any other key. Writing `__proto__` no longer changes the store's prototype, and reading an inherited name that was never set returns `null`.
