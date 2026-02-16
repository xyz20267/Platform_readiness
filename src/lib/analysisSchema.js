/**
 * Standardized analysis entry schema. All saved entries conform to this shape.
 * Validation and migration of legacy entries on read.
 */

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

const EXTRACTED_KEYS = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing', 'other']

function ensureStringArray(val) {
  return Array.isArray(val) ? val.filter((x) => typeof x === 'string') : []
}

function ensureNum(val, fallback = 0) {
  const n = Number(val)
  return Number.isFinite(n) ? n : fallback
}

/**
 * Flatten categories (old shape) to standardized extractedSkills.
 * Maps cloudDevOps -> cloud. If no skills detected, set other = DEFAULT_OTHER_SKILLS.
 */
export function normalizeExtractedSkills(extractedSkills) {
  const categories = extractedSkills?.categories || {}
  const coreCS = ensureStringArray(categories.coreCS?.skills)
  const languages = ensureStringArray(categories.languages?.skills)
  const web = ensureStringArray(categories.web?.skills)
  const data = ensureStringArray(categories.data?.skills)
  const cloud = ensureStringArray(categories.cloudDevOps?.skills)
  const testing = ensureStringArray(categories.testing?.skills)
  const hasAny = coreCS.length || languages.length || web.length || data.length || cloud.length || testing.length
  const other = hasAny ? ensureStringArray(categories.other?.skills) : [...DEFAULT_OTHER_SKILLS]

  return { coreCS, languages, web, data, cloud, testing, other }
}

/**
 * Build categories + allSkills + isGeneralFresher for UI that expects the old shape.
 */
export function extractedSkillsToLegacy(flat) {
  const labels = {
    coreCS: 'Core CS',
    languages: 'Languages',
    web: 'Web',
    data: 'Data',
    cloud: 'Cloud/DevOps',
    testing: 'Testing',
    other: 'Other',
  }
  const categories = {}
  let allSkills = []
  EXTRACTED_KEYS.forEach((key) => {
    const arr = Array.isArray(flat[key]) ? flat[key] : []
    categories[key] = { label: labels[key] || key, skills: arr }
    allSkills = allSkills.concat(arr)
  })
  const isGeneralFresher = !categories.coreCS.skills.length && !categories.languages.skills.length &&
    !categories.web.skills.length && !categories.data.skills.length && !categories.cloud.skills.length && !categories.testing.skills.length
  return { categories, allSkills, isGeneralFresher }
}

/**
 * Normalize plan (day, title, items) to plan7Days (day, focus, tasks).
 */
function normalizePlan7Days(plan) {
  if (!Array.isArray(plan)) return []
  return plan.map((p) => ({
    day: p.day || '',
    focus: p.title || p.focus || '',
    tasks: ensureStringArray(p.items || p.tasks),
  }))
}

/**
 * Normalize checklist (round, items) to (roundTitle, items).
 */
function normalizeChecklist(checklist) {
  if (!Array.isArray(checklist)) return []
  return checklist.map((c) => ({
    roundTitle: c.roundTitle || c.round || '',
    items: ensureStringArray(c.items),
  }))
}

/**
 * Normalize roundMapping from companyIntel or legacy.
 */
function normalizeRoundMapping(entry) {
  const fromIntel = entry.companyIntel?.roundMapping
  if (Array.isArray(fromIntel) && fromIntel.length) {
    return fromIntel.map((r) => ({
      roundTitle: r.roundTitle || (r.round && r.title ? `${r.round}: ${r.title}` : r.title || r.round || ''),
      focusAreas: Array.isArray(r.focusAreas) ? r.focusAreas : [],
      whyItMatters: r.whyItMatters || '',
    }))
  }
  return []
}

/**
 * Validate that an entry has minimum required fields. Returns false if corrupted.
 */
export function validateEntry(entry) {
  if (!entry || typeof entry !== 'object') return false
  if (!entry.id || typeof entry.id !== 'string') return false
  if (typeof entry.jdText !== 'string') return false
  return true
}

/**
 * Normalize any entry (new or legacy) to the standardized schema.
 * Use for save and for read. Throws if entry is invalid.
 */
export function normalizeEntry(entry, id) {
  if (!entry || typeof entry !== 'object') throw new Error('Invalid entry')
  const now = new Date().toISOString()
  const eid = id || entry.id || `pr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  let extractedFlat
  if (entry.extractedSkills && entry.extractedSkills.categories) {
    extractedFlat = normalizeExtractedSkills(entry.extractedSkills)
  } else if (entry.extractedSkills && typeof entry.extractedSkills.coreCS !== 'undefined') {
    extractedFlat = { ...entry.extractedSkills }
    EXTRACTED_KEYS.forEach((k) => {
      extractedFlat[k] = ensureStringArray(extractedFlat[k])
    })
    const hasAny = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing'].some((k) => (extractedFlat[k]?.length || 0) > 0)
    if (!hasAny && (!extractedFlat.other || extractedFlat.other.length === 0)) {
      extractedFlat.other = [...DEFAULT_OTHER_SKILLS]
    }
  } else {
    extractedFlat = normalizeExtractedSkills({ categories: {} })
  }

  const plan = Array.isArray(entry.plan) ? entry.plan : (Array.isArray(entry.plan7Days) ? entry.plan7Days.map((p) => ({ day: p.day, title: p.focus, items: p.tasks })) : [])
  const plan7Days = normalizePlan7Days(plan)
  const checklist = normalizeChecklist(entry.checklist || [])
  const roundMapping = entry.roundMapping && entry.roundMapping.length
    ? entry.roundMapping.map((r) => ({
        roundTitle: r.roundTitle || r.title || r.round || '',
        focusAreas: Array.isArray(r.focusAreas) ? r.focusAreas : [],
        whyItMatters: r.whyItMatters || '',
      }))
    : normalizeRoundMapping(entry)

  const baseScore = ensureNum(entry.baseScore ?? entry.baseReadinessScore ?? entry.readinessScore, 0)
  const finalScore = ensureNum(entry.finalScore ?? entry.readinessScore, baseScore)
  const skillConfidenceMap = entry.skillConfidenceMap && typeof entry.skillConfidenceMap === 'object'
    ? entry.skillConfidenceMap
    : {}

  return {
    id: eid,
    createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : now,
    updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : now,
    company: typeof entry.company === 'string' ? entry.company : '',
    role: typeof entry.role === 'string' ? entry.role : '',
    jdText: String(entry.jdText || ''),
    extractedSkills: extractedFlat,
    roundMapping,
    checklist,
    plan7Days,
    questions: ensureStringArray(entry.questions),
    baseScore,
    skillConfidenceMap,
    finalScore,
    companyIntel: entry.companyIntel && typeof entry.companyIntel === 'object' ? entry.companyIntel : null,
  }
}

/**
 * Get legacy-shaped fields for UI (plan, checklist with round/items, categories).
 */
export function getLegacyView(entry) {
  const flat = entry.extractedSkills || {}
  const { categories, allSkills, isGeneralFresher } = extractedSkillsToLegacy(flat)
  const plan = (entry.plan7Days || []).map((p) => ({ day: p.day, title: p.focus, items: p.tasks }))
  const checklist = (entry.checklist || []).map((c) => ({ round: c.roundTitle, items: c.items || [] }))
  return {
    plan,
    checklist,
    categories,
    allSkills,
    isGeneralFresher,
    questions: entry.questions || [],
    readinessScore: entry.finalScore ?? entry.baseScore,
    baseReadinessScore: entry.baseScore,
  }
}
