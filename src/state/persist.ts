import { useSyncExternalStore } from 'react'

/** Kleine store die elke wijziging meteen in localStorage bewaart. */
export function createPersistentStore<T>(key: string, initial: () => T) {
  let current: T = load()
  const listeners = new Set<() => void>()

  function load(): T {
    try {
      const raw = localStorage.getItem(key)
      if (raw) return { ...initial(), ...JSON.parse(raw) }
    } catch {
      /* corrupte of geblokkeerde opslag: begin opnieuw */
    }
    return initial()
  }

  function set(next: T) {
    current = next
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* opslag vol of geblokkeerd: spel loopt in het geheugen verder */
    }
    listeners.forEach((l) => l())
  }

  function subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  }

  return {
    get: () => current,
    set,
    use: () => useSyncExternalStore(subscribe, () => current),
  }
}
