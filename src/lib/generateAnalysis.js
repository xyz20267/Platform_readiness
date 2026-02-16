import { CATEGORY_KEYS } from './skillKeywords.js'

const ROUND_1_BASE = [
  'Brush up quantitative aptitude (percentages, ratios, time-speed-distance)',
  'Revise verbal reasoning and comprehension',
  'Practice logical reasoning and sequences',
  'Time yourself on sample aptitude tests',
  'Review basic grammar and error correction',
  'Practice data interpretation',
  'Solve 2–3 mock aptitude papers',
  'Identify weak areas and revise formulas',
]

const ROUND_2_BASE = [
  'Revise core data structures: arrays, linked lists, stacks, queues',
  'Practice trees and graphs (traversals, BFS/DFS)',
  'Review sorting and searching algorithms',
  'Solve 5–10 medium DSA problems daily',
  'Revise OOP concepts and design patterns',
  'Review DBMS: normalization, indexing, queries',
  'Revise OS: processes, threads, scheduling, memory',
  'Revise Computer Networks: TCP/IP, HTTP, basics',
]

const ROUND_3_BASE = [
  'Prepare 2–3 project stories with STAR format',
  'Align resume bullet points with JD keywords',
  'Prepare “Tell me about yourself” (2 min)',
  'Revise tech stack mentioned in JD',
  'Prepare deep-dive on one project (architecture, trade-offs)',
  'Practice coding on whiteboard/screen share',
  'Prepare system design basics if required',
  'Review version control and deployment experience',
]

const ROUND_4_BASE = [
  'Prepare “Why this company?” and “Why this role?”',
  'List 3 strengths and 3 weaknesses with examples',
  'Prepare situational questions (conflict, failure, leadership)',
  'Research company culture and recent news',
  'Prepare questions to ask the interviewer',
  'Practice salary expectations and negotiation',
  'Prepare relocation/remote preferences',
  'Review behavioral STAR examples',
]

function pickItems(pool, count = 6) {
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, Math.min(count, pool.length))
}

export function generateChecklist(extracted) {
  const { categories, allSkills } = extracted
  const hasDSA = categories.coreCS?.skills?.length > 0
  const hasWeb = categories.web?.skills?.length > 0
  const hasData = categories.data?.skills?.length > 0
  const hasCloud = categories.cloudDevOps?.skills?.length > 0

  const round2 = [...ROUND_2_BASE]
  if (hasWeb) round2.push('Revise frontend/backend stack and API design')
  if (hasData) round2.push('Practice SQL queries and DB design')
  if (hasCloud) round2.push('Revise cloud/deployment basics')

  const round3 = [...ROUND_3_BASE]
  if (hasWeb) round3.push('Prepare React/Node project deep-dive')
  if (hasData) round3.push('Prepare database design discussion')
  if (hasCloud) round3.push('Prepare deployment/CI-CD discussion')

  return [
    { round: 'Round 1: Aptitude / Basics', items: pickItems(ROUND_1_BASE, 6) },
    { round: 'Round 2: DSA + Core CS', items: pickItems(round2, 7) },
    { round: 'Round 3: Tech interview (projects + stack)', items: pickItems(round3, 8) },
    { round: 'Round 4: Managerial / HR', items: pickItems(ROUND_4_BASE, 6) },
  ]
}

const DAY_1_2 = [
  'Revise core CS: OOP, DBMS, OS, Networks',
  'Brush up basics of data structures',
  'Review key concepts from your coursework',
]
const DAY_3_4 = [
  'DSA: arrays, strings, hashing, two pointers',
  'DSA: trees, graphs, recursion',
  'Solve 5–8 coding problems',
  'Practice time complexity analysis',
]
const DAY_5 = [
  'Align resume with JD keywords',
  'Prepare 2 project stories (STAR)',
  'Update portfolio/LinkedIn if needed',
]
const DAY_6 = [
  'Mock interview: tech questions',
  'Mock interview: HR/behavioral',
  'Practice speaking aloud while coding',
]
const DAY_7 = [
  'Revision: weak areas from the week',
  'Quick recap of key concepts',
  'Rest and stay calm',
]

export function generatePlan(extracted) {
  const { categories } = extracted
  const hasWeb = categories.web?.skills?.length > 0
  const hasDSA = categories.coreCS?.skills?.length > 0

  const day1_2 = [...DAY_1_2]
  const day3_4 = [...DAY_3_4]
  if (hasWeb) {
    day1_2.push('Revise web fundamentals (HTTP, REST, frontend basics)')
    day3_4.push('Revise React/Node or stack from JD')
  }

  return [
    { day: 'Day 1–2', title: 'Basics + Core CS', items: day1_2 },
    { day: 'Day 3–4', title: 'DSA + Coding practice', items: day3_4 },
    { day: 'Day 5', title: 'Project + Resume alignment', items: DAY_5 },
    { day: 'Day 6', title: 'Mock interview questions', items: DAY_6 },
    { day: 'Day 7', title: 'Revision + Weak areas', items: DAY_7 },
  ]
}

const QUESTION_TEMPLATES = {
  coreCS: [
    'How would you optimize search in sorted data?',
    'Explain time complexity of common sorting algorithms.',
    'Difference between stack and queue with use cases.',
    'Explain BFS vs DFS and when to use each.',
    'How does indexing help in databases? When would you use it?',
    'Explain process vs thread. What are deadlocks?',
    'Explain TCP vs UDP. When is HTTP used?',
  ],
  languages: [
    'Explain OOP pillars with examples in your preferred language.',
    'How do you handle memory in C++ vs Java?',
    'Explain async/await or promises in JavaScript.',
    'Difference between let, const, and var.',
  ],
  web: [
    'Explain state management options in React.',
    'How does React reconcile the DOM?',
    'Explain REST vs GraphQL. When would you use each?',
    'How would you design a scalable API?',
    'Explain Next.js SSR vs client-side rendering.',
  ],
  data: [
    'Explain indexing and when it helps.',
    'SQL: Write a query to find Nth highest salary.',
    'When would you choose SQL vs NoSQL?',
    'Explain transactions and ACID.',
  ],
  cloudDevOps: [
    'Explain Docker vs VMs. What are containers?',
    'How would you set up CI/CD for a web app?',
    'Explain Kubernetes basics: pods, services.',
    'How do you manage secrets in production?',
  ],
  testing: [
    'Explain unit vs integration tests.',
    'How would you test a login flow end-to-end?',
    'What is mocking? When do you use it?',
  ],
}

export function generateQuestions(extracted) {
  const { categories } = extracted
  const questions = []
  const used = new Set()

  CATEGORY_KEYS.forEach((key) => {
    const skills = categories[key]?.skills || []
    if (skills.length === 0) return
    const pool = QUESTION_TEMPLATES[key] || []
    pool.forEach((q) => {
      if (!used.has(q) && questions.length < 10) {
        used.add(q)
        questions.push(q)
      }
    })
  })

  // Fallback generic if we have fewer than 10
  const generic = [
    'Tell me about yourself.',
    'Describe a challenging project and how you solved it.',
    'How do you handle disagreement in a team?',
    'Where do you see yourself in 5 years?',
    'What is your greatest weakness and how do you work on it?',
    'Explain a technical concept to a non-technical person.',
    'How do you prioritize when you have multiple deadlines?',
    'Describe a time you failed and what you learned.',
    'Why do you want to join our company?',
    'Do you have any questions for us?',
  ]
  while (questions.length < 10) {
    const q = generic.find((x) => !used.has(x))
    if (!q) break
    used.add(q)
    questions.push(q)
  }

  return questions.slice(0, 10)
}

/**
 * Readiness score: start 35, +5 per category (max 30), +10 company, +10 role, +10 JD length > 800. Cap 100.
 */
export function computeReadinessScore(extracted, company, role, jdText) {
  let score = 35
  const { categories } = extracted
  let categoryCount = 0
  CATEGORY_KEYS.forEach((key) => {
    if ((categories[key]?.skills?.length || 0) > 0) categoryCount++
  })
  score += Math.min(categoryCount * 5, 30)
  if (company && String(company).trim()) score += 10
  if (role && String(role).trim()) score += 10
  if ((jdText || '').length > 800) score += 10
  return Math.min(100, Math.max(0, score))
}
