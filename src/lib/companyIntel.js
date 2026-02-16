/**
 * Company Intel + Round Mapping — heuristic only. No external APIs or scraping.
 * Demo Mode: Company intel generated heuristically.
 */

const ENTERPRISE_NAMES = [
  'amazon', 'infosys', 'tcs', 'tata consultancy', 'wipro', 'accenture', 'capgemini',
  'microsoft', 'google', 'meta', 'apple', 'ibm', 'oracle', 'cognizant', 'hcl',
  'tech mahindra', 'ltimindtree', 'dell', 'cisco', 'salesforce', 'adobe', 'netflix',
  'goldman sachs', 'jp morgan', 'morgan stanley', 'barclays', 'deloitte', 'ey', 'kpmg', 'pwc',
]

function normalizeCompany(name) {
  return String(name || '').trim().toLowerCase()
}

/**
 * @returns {'startup' | 'mid' | 'enterprise'}
 */
export function getCompanySize(companyName) {
  const n = normalizeCompany(companyName)
  if (!n) return 'startup'
  const isEnterprise = ENTERPRISE_NAMES.some((ent) => n.includes(ent) || ent.includes(n))
  if (isEnterprise) return 'enterprise'
  return 'startup'
}

/**
 * Simple industry guess from company name or default Technology Services.
 */
export function getIndustry(companyName, extractedSkills = {}) {
  const n = normalizeCompany(companyName)
  if (!n) return 'Technology Services'
  if (n.includes('bank') || n.includes('capital') || n.includes('goldman') || n.includes('jp morgan')) return 'Financial Services'
  if (n.includes('health') || n.includes('pharma')) return 'Healthcare / Pharma'
  if (n.includes('retail') || n.includes('amazon')) return 'Retail / E-commerce'
  return 'Technology Services'
}

/**
 * Typical Hiring Focus template by size.
 */
export function getTypicalHiringFocus(size) {
  if (size === 'enterprise') {
    return 'Structured DSA and core CS fundamentals; standardized online tests and technical rounds. Strong emphasis on algorithms, system design basics, and behavioral fit.'
  }
  if (size === 'mid') {
    return 'Balance of problem-solving and stack depth. Often a mix of coding tasks and project discussions.'
  }
  return 'Practical problem-solving and stack depth. Focus on what you can build; less emphasis on formal DSA rounds.'
}

/**
 * Round mapping: array of { round, title, whyItMatters }.
 * Based on company size and detected skills (DSA, web, etc.).
 */
export function getRoundMapping(size, extractedSkills = {}) {
  const categories = extractedSkills.categories || {}
  const hasDSA = (categories.coreCS?.skills?.length || 0) > 0
  const hasWeb = (categories.web?.skills?.length || 0) > 0
  const hasData = (categories.data?.skills?.length || 0) > 0

  if (size === 'enterprise') {
    const rounds = [
      {
        round: 'Round 1',
        title: 'Online Test (DSA + Aptitude)',
        whyItMatters: 'Screens for baseline problem-solving and quantitative ability. Strong performance here is required to advance.',
      },
      {
        round: 'Round 2',
        title: 'Technical (DSA + Core CS)',
        whyItMatters: 'Deep dive into data structures, algorithms, and CS fundamentals. Expect coding and conceptual questions.',
      },
      {
        round: 'Round 3',
        title: 'Tech + Projects',
        whyItMatters: 'Evaluates real-world application. Be ready to discuss your projects and trade-offs.',
      },
      {
        round: 'Round 4',
        title: 'HR',
        whyItMatters: 'Culture fit and behavioral alignment. Prepare STAR stories and questions about the company.',
      },
    ]
    if (!hasDSA) {
      rounds[0].title = 'Online Test (Aptitude + Technical)'
      rounds[1].title = 'Technical (Core CS + Coding)'
    }
    return rounds
  }

  if (size === 'mid') {
    return [
      {
        round: 'Round 1',
        title: 'Technical / Coding',
        whyItMatters: 'Assesses coding ability and approach. Often a mix of DSA and practical tasks.',
      },
      {
        round: 'Round 2',
        title: 'System / Project discussion',
        whyItMatters: 'Understanding of design and how you apply skills in projects.',
      },
      {
        round: 'Round 3',
        title: 'HR / Culture fit',
        whyItMatters: 'Team fit and communication. Have concrete examples ready.',
      },
    ]
  }

  // startup
  if (hasWeb || hasData) {
    return [
      {
        round: 'Round 1',
        title: 'Practical coding',
        whyItMatters: 'You may be asked to build or explain something small. Focus on clarity and getting things done.',
      },
      {
        round: 'Round 2',
        title: 'System / stack discussion',
        whyItMatters: 'They want to see depth in your stack and how you make technical decisions.',
      },
      {
        round: 'Round 3',
        title: 'Culture fit',
        whyItMatters: 'Startups care about ownership and communication. Be ready to talk about your work style.',
      },
    ]
  }

  return [
    {
      round: 'Round 1',
      title: 'Technical / Problem-solving',
      whyItMatters: 'Demonstrates how you approach problems. Think aloud and clarify requirements.',
    },
    {
      round: 'Round 2',
      title: 'Culture fit',
      whyItMatters: 'Team fit and motivation. Prepare questions about the role and company.',
    },
  ]
}

/**
 * Size category label for display.
 */
export function getSizeLabel(size) {
  if (size === 'enterprise') return 'Enterprise (2000+)'
  if (size === 'mid') return 'Mid-size (200–2000)'
  return 'Startup (<200)'
}

/**
 * Build full company intel object for an entry. Persist this in history.
 */
export function buildCompanyIntel(companyName, extractedSkills) {
  if (!companyName || !String(companyName).trim()) return null
  const size = getCompanySize(companyName)
  return {
    companyName: String(companyName).trim(),
    industry: getIndustry(companyName, extractedSkills),
    size,
    sizeLabel: getSizeLabel(size),
    typicalHiringFocus: getTypicalHiringFocus(size),
    roundMapping: getRoundMapping(size, extractedSkills),
  }
}
