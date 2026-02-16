/**
 * Proof & Final Submission for Placement Readiness Platform.
 * Stored in localStorage under prp_final_submission.
 */

import { isTestChecklistComplete } from './testChecklistStorage'

export const PROOF_STORAGE_KEY = 'prp_final_submission'

export const STEP_IDS = ['1', '2', '3', '4', '5', '6', '7', '8']

export const STEP_LABELS = {
  '1': 'Landing & navigation',
  '2': 'Dashboard',
  '3': 'JD Analysis',
  '4': 'Results & skill toggles',
  '5': 'History',
  '6': 'Test Checklist (10 items)',
  '7': 'Ship unlocked',
  '8': 'Proof & submission',
}

const DEFAULT_STEPS = Object.fromEntries(STEP_IDS.map((id) => [id, false]))

const DEFAULT_SUBMISSION = {
  steps: { ...DEFAULT_STEPS },
  lovableUrl: '',
  githubUrl: '',
  deployedUrl: '',
}

function safeParse(json, fallback) {
  try {
    const parsed = JSON.parse(json)
    return typeof parsed === 'object' && parsed !== null ? parsed : fallback
  } catch {
    return fallback
  }
}

/**
 * Validate URL: must be http or https and parseable.
 */
export function isValidUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const u = new URL(value.trim())
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * @returns {{ steps: Record<string,boolean>, lovableUrl: string, githubUrl: string, deployedUrl: string }}
 */
export function getProofSubmission() {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') {
    return { ...DEFAULT_SUBMISSION, steps: { ...DEFAULT_STEPS } }
  }
  try {
    const raw = window.localStorage.getItem(PROOF_STORAGE_KEY)
    const stored = raw ? safeParse(raw, {}) : {}
    const steps = { ...DEFAULT_STEPS }
    STEP_IDS.forEach((id) => {
      if (typeof stored.steps?.[id] === 'boolean') steps[id] = stored.steps[id]
    })
    return {
      steps,
      lovableUrl: typeof stored.lovableUrl === 'string' ? stored.lovableUrl : '',
      githubUrl: typeof stored.githubUrl === 'string' ? stored.githubUrl : '',
      deployedUrl: typeof stored.deployedUrl === 'string' ? stored.deployedUrl : '',
    }
  } catch {
    return { ...DEFAULT_SUBMISSION, steps: { ...DEFAULT_STEPS } }
  }
}

/**
 * @param {{ steps?: Record<string,boolean>, lovableUrl?: string, githubUrl?: string, deployedUrl?: string }} payload
 */
export function setProofSubmission(payload) {
  if (typeof window === 'undefined' || typeof window.localStorage !== 'object') return
  try {
    const current = getProofSubmission()
    const next = { ...current }
    if (payload.steps && typeof payload.steps === 'object') {
      STEP_IDS.forEach((id) => {
        if (typeof payload.steps[id] === 'boolean') next.steps[id] = payload.steps[id]
      })
    }
    if (typeof payload.lovableUrl === 'string') next.lovableUrl = payload.lovableUrl
    if (typeof payload.githubUrl === 'string') next.githubUrl = payload.githubUrl
    if (typeof payload.deployedUrl === 'string') next.deployedUrl = payload.deployedUrl
    window.localStorage.setItem(PROOF_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
}

export function setStepCompleted(stepId, completed) {
  const current = getProofSubmission()
  if (STEP_IDS.includes(String(stepId))) {
    current.steps[String(stepId)] = !!completed
    setProofSubmission({ steps: current.steps })
  }
}

/**
 * Shipped ONLY IF: all 8 steps completed + all 10 checklist items passed + all 3 proof links valid.
 */
export function isShipped() {
  const submission = getProofSubmission()
  const allStepsComplete = STEP_IDS.every((id) => submission.steps[id] === true)
  const checklistComplete = isTestChecklistComplete()
  const allLinksValid =
    isValidUrl(submission.lovableUrl) &&
    isValidUrl(submission.githubUrl) &&
    isValidUrl(submission.deployedUrl)
  return allStepsComplete && checklistComplete && allLinksValid
}
