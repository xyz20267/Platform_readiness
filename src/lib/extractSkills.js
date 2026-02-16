import { SKILL_CATEGORIES, CATEGORY_KEYS } from './skillKeywords.js'

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchKeyword(jdLower, keyword) {
  const k = keyword.trim().toLowerCase()
  if (!k) return false
  // Word boundary for short or ambiguous terms (Java vs JavaScript, C vs other)
  const needBoundary = k.length <= 3 || ['java', 'go'].some((x) => k === x || k.startsWith(x))
  if (needBoundary) {
    const escaped = escapeRegex(k.replace(/\s+$/, ''))
    const pattern = new RegExp('\\b' + escaped + '\\b', 'i')
    return pattern.test(jdLower)
  }
  return jdLower.includes(k)
}

/**
 * Extract skill keywords from JD text (case-insensitive).
 * Returns { categories: { coreCS: [], ... }, allSkills: [], isGeneralFresher: boolean }
 */
export function extractSkills(jdText) {
  const text = (jdText || '').trim()
  const jdLower = text.toLowerCase()
  const categories = {}
  const allSkills = []

  CATEGORY_KEYS.forEach((key) => {
    const { label, keywords } = SKILL_CATEGORIES[key]
    const found = []
    // Prefer longer keywords first so "JavaScript" matches before "Java"
    const sorted = [...keywords].sort((a, b) => b.length - a.length)
    for (const kw of sorted) {
      const normalized = kw.replace(/\s+$/, '')
      if (matchKeyword(jdLower, kw) && !found.includes(normalized)) {
        found.push(normalized)
        if (!allSkills.includes(normalized)) allSkills.push(normalized)
      }
    }
    categories[key] = { label, skills: found }
  })

  const hasAny = allSkills.length > 0
  return {
    categories,
    allSkills,
    isGeneralFresher: !hasAny,
  }
}
