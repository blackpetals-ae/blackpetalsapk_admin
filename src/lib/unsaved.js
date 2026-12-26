// Unsaved changes of App settings and the App builder. They live outside the pages and in this browser's
// storage, so they survive changing pages and refreshing until they are published or discarded.
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { useAuth } from '../context/AuthContext'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const listeners = new Set()
const cache = new Map() // storage key -> { value, base } or null; base is what the changes started from

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const emit = () => listeners.forEach((fn) => fn())

function read(key) {
  if (!cache.has(key)) {
    let entry = null
    try {
      entry = JSON.parse(localStorage.getItem(key))
    } catch {
      // Unreadable or blocked storage: start from what is published.
    }
    cache.set(key, entry?.value && entry.base ? entry : null)
  }
  return cache.get(key)
}

function write(key, entry) {
  cache.set(key, entry)
  try {
    if (entry) localStorage.setItem(key, JSON.stringify(entry))
    else localStorage.removeItem(key)
  } catch {
    // Storage is full or blocked: the changes still survive changing pages, not a refresh.
  }
  emit()
}

// The same page open in another tab.
window.addEventListener('storage', (e) => {
  if (e.key && !cache.has(e.key)) return
  if (e.key) cache.delete(e.key)
  else cache.clear()
  emit()
})

// Each login has its own unsaved changes on a shared computer.
const useKey = (name) => `bp-unsaved:${useAuth().user?.id ?? 'demo'}:${name}`

export function useHasUnsaved(name) {
  const key = useKey(name)
  return useSyncExternalStore(subscribe, () => !!read(key))
}

// `start` is what is saved now (undefined while loading). `restore` fills in anything that
// changes kept by an older version of this site are missing.
export function useUnsaved(name, start, restore) {
  const key = useKey(name)
  const entry = useSyncExternalStore(subscribe, () => read(key))
  const kept = useMemo(() => {
    if (!entry) return null
    try {
      return restore(entry.value)
    } catch {
      return null
    }
  }, [entry, restore])

  const set = (next) => {
    const now = read(key)
    const value = typeof next === 'function' ? next(now ? restore(now.value) : start) : next
    write(key, same(value, start) ? null : { value, base: now?.base ?? start })
  }
  const discard = () => write(key, null)
  // After a save, forget what was sent but keep anything changed while it was being saved.
  const saved = useCallback((sent) => {
    const now = read(key)
    if (now) write(key, same(now.value, sent) ? null : { value: now.value, base: sent })
  }, [key])

  const unsaved = !!start && !!kept && !same(kept, start)
  // Nothing left to keep: the same thing was saved meanwhile, or what was kept can't be read any more.
  useEffect(() => {
    if (start && entry && !unsaved) write(key, null)
  }, [key, start, entry, unsaved])
  // Someone published or saved something else after these changes were started.
  const outdated = useMemo(() => unsaved && !same(entry.base, start), [unsaved, entry, start])
  return { value: start && (kept ?? start), set, discard, saved, unsaved, outdated }
}
