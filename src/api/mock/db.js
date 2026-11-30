import { seed } from './seed.js'

const STORAGE_KEY = 'fos.db.v1'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function freshDb() {
  return clone(seed)
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return resetDb()
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== seed.version) return resetDb()
    return parsed
  } catch {
    return resetDb()
  }
}

export function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Storage can be unavailable (private mode, quota). The session still works in memory.
  }
  return db
}

export function resetDb() {
  const db = freshDb()
  saveDb(db)
  return db
}

export function mutate(fn) {
  const db = loadDb()
  const result = fn(db)
  saveDb(db)
  return result
}
