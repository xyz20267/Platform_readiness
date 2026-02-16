import { normalizeEntry, validateEntry } from './analysisSchema.js'

export const STORAGE_KEY = 'placement_readiness_history'

const MAX_JD_LENGTH = 30000

function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function isStorageAvailable() {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return false
  try {
    const test = '__placement_test__'
    window.localStorage.setItem(test, test)
    window.localStorage.removeItem(test)
    return true
  } catch {
    return false
  }
}

/**
 * Load history with validation. Corrupted entries are skipped.
 * @returns {{ list: object[], skippedCount: number }}
 */
export function getHistoryWithMeta() {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') {
    return { list: [], skippedCount: 0 }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const arr = raw ? safeParse(raw, []) : []
    const list = Array.isArray(arr) ? arr : []
    const result = []
    let skippedCount = 0
    for (let i = 0; i < list.length; i++) {
      const item = list[i]
      if (!validateEntry(item)) {
        skippedCount++
        continue
      }
      try {
        const normalized = normalizeEntry(item, item.id || `pr-legacy-${i}`)
        if (normalized.jdText && normalized.jdText.length > MAX_JD_LENGTH) {
          normalized.jdText = normalized.jdText.slice(0, MAX_JD_LENGTH) + '…'
        }
        result.push(normalized)
      } catch {
        skippedCount++
      }
    }
    return { list: result, skippedCount }
  } catch {
    return { list: [], skippedCount: 0 }
  }
}

/** @returns {object[]} List of normalized entries (corrupted skipped). */
export function getHistory() {
  const { list } = getHistoryWithMeta()
  return list
}

export function saveAnalysis(entry) {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return null
  const id = entry.id || `pr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  let normalized
  try {
    normalized = normalizeEntry(
      {
        ...entry,
        baseScore: entry.baseScore ?? entry.baseReadinessScore ?? entry.readinessScore,
        finalScore: entry.finalScore ?? entry.readinessScore ?? entry.baseReadinessScore ?? entry.readinessScore,
        updatedAt: new Date().toISOString(),
      },
      id
    )
  } catch {
    return null
  }
  if (normalized.jdText && normalized.jdText.length > MAX_JD_LENGTH) {
    normalized.jdText = normalized.jdText.slice(0, MAX_JD_LENGTH) + '…'
  }
  const { list } = getHistoryWithMeta()
  const next = [normalized, ...list]
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return id
  } catch (e) {
    try {
      normalized.jdText = (normalized.jdText || '').slice(0, 2000) + '… [truncated]'
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([normalized, ...list]))
      return id
    } catch {
      return null
    }
  }
}

export function getAnalysisById(id) {
  const { list } = getHistoryWithMeta()
  const item = list.find((e) => e.id === id) || null
  return item
}

export function getLatestAnalysis() {
  const { list } = getHistoryWithMeta()
  const first = list.length > 0 ? list[0] : null
  return first
}

/**
 * Update an existing history entry. Persists finalScore, skillConfidenceMap, updatedAt (normalized).
 */
export function updateAnalysisEntry(id, updates) {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return false
  try {
    const { list } = getHistoryWithMeta()
    const index = list.findIndex((e) => e.id === id)
    if (index === -1) return false
    const current = list[index]
    const merged = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    const normalized = normalizeEntry(merged, id)
    const nextList = [...list]
    nextList[index] = normalized
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList))
    return true
  } catch {
    return false
  }
}
