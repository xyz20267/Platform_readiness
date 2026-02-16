/**
 * Test checklist state for Placement Readiness Platform.
 * Persisted in localStorage; used by /prp/07-test and /prp/08-ship.
 */

export const TEST_CHECKLIST_STORAGE_KEY = 'prp_test_checklist'

export const TEST_IDS = [
  'jd-required',
  'short-jd-warning',
  'skills-extraction',
  'round-mapping',
  'score-deterministic',
  'skill-toggles-live',
  'persist-after-refresh',
  'history-saves-loads',
  'export-copy-correct',
  'no-console-errors',
]

const DEFAULT_STATE = Object.fromEntries(TEST_IDS.map((id) => [id, false]))

function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json)
    return typeof parsed === 'object' && parsed !== null ? parsed : fallback
  } catch {
    return fallback
  }
}

/**
 * @returns {{ [id: string]: boolean }}
 */
export function getTestChecklistState() {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return { ...DEFAULT_STATE }
  try {
    const raw = window.localStorage.getItem(TEST_CHECKLIST_STORAGE_KEY)
    const stored = raw ? safeParse(raw, {}) : {}
    const state = { ...DEFAULT_STATE }
    TEST_IDS.forEach((id) => {
      if (typeof stored[id] === 'boolean') state[id] = stored[id]
    })
    return state
  } catch {
    return { ...DEFAULT_STATE }
  }
}

/**
 * @param {{ [id: string]: boolean }} state
 */
export function setTestChecklistState(state) {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return
  try {
    const out = {}
    TEST_IDS.forEach((id) => {
      out[id] = state[id] === true
    })
    window.localStorage.setItem(TEST_CHECKLIST_STORAGE_KEY, JSON.stringify(out))
  } catch {
    // ignore
  }
}

export function setTestChecked(id, checked) {
  const state = getTestChecklistState()
  state[id] = !!checked
  setTestChecklistState(state)
}

export function resetTestChecklist() {
  setTestChecklistState(DEFAULT_STATE)
}

/**
 * @returns {boolean} True if all 10 tests are checked.
 */
export function isTestChecklistComplete() {
  const state = getTestChecklistState()
  return TEST_IDS.every((id) => state[id] === true)
}
