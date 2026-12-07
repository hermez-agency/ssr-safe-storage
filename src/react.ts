/**
 * React bindings — `ssr-safe-storage/react`.
 *
 * Kept out of the main entry point so the core stays free of any dependency.
 */

import { useCallback, useRef, useSyncExternalStore } from "react"
import { getInStorage, subscribeToStorage } from "@/storage"

/**
 * Returns `previous` when `next` holds the same JSON, so that a value parsed
 * anew on every read keeps one identity until it really changes — which
 * `useSyncExternalStore` requires of a snapshot.
 */
function keepIdentity<T>(
  previous: { value: T; json: string | undefined } | undefined,
  next: T
) {
  const json = JSON.stringify(next)
  return previous && previous.json === json ? previous : { value: next, json }
}

/**
 * Reads `key` from storage and re-renders when `setInStorage` or
 * `removeInStorage` changes it in this tab.
 *
 * On the server and during hydration it returns `fallback`, as does a key that
 * was never set, so the first client render matches the server HTML and no
 * hydration mismatch is reported. The stored value follows right after.
 *
 * Cross-tab changes are not tracked.
 */
export function useStorage<T>(key: string, fallback: T): T {
  const fallbackRef = useRef<{ value: T; json: string | undefined }>(undefined)
  fallbackRef.current = keepIdentity(fallbackRef.current, fallback)

  const snapshotRef = useRef<{ value: T; json: string | undefined }>(undefined)

  const getSnapshot = useCallback((): T => {
    const stored = getInStorage<T>(key)
    const next = keepIdentity(
      snapshotRef.current,
      stored ?? fallbackRef.current!.value
    )
    snapshotRef.current = next
    return next.value
  }, [key])

  const getServerSnapshot = useCallback((): T => fallbackRef.current!.value, [])

  const subscribe = useCallback(
    (onChange: () => void) =>
      subscribeToStorage((changed) => {
        if (changed === key) {
          onChange()
        }
      }),
    [key]
  )

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
