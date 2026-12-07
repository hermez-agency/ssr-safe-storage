---
"ssr-safe-storage": minor
---

New `ssr-safe-storage/react` entry point with a `useStorage(key, fallback)` hook built on `useSyncExternalStore`: it returns the fallback on the server and during hydration, so there is no hydration mismatch, then the stored value, and re-renders when `setInStorage` or `removeInStorage` changes the key in the same tab. React is an optional peer dependency; the main entry point stays dependency-free. The core also exports `subscribeToStorage(listener)`, which reports same-tab changes.
