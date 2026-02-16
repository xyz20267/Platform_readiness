/**
 * Keywords per category for JD parsing. Order longer/ambiguous first for matching.
 * Case-insensitive match with word boundaries where needed.
 */
export const SKILL_CATEGORIES = {
  coreCS: {
    label: 'Core CS',
    keywords: ['DSA', 'Data Structures', 'Algorithms', 'OOP', 'DBMS', 'OS', 'Operating Systems', 'Networks', 'Computer Networks'],
  },
  languages: {
    label: 'Languages',
    keywords: ['TypeScript', 'JavaScript', 'Java', 'Python', 'C++', 'C#', 'Go', 'C'],
  },
  web: {
    label: 'Web',
    keywords: ['Next.js', 'Node.js', 'Express', 'React', 'REST', 'GraphQL', 'REST API'],
  },
  data: {
    label: 'Data',
    keywords: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'SQL'],
  },
  cloudDevOps: {
    label: 'Cloud/DevOps',
    keywords: ['Kubernetes', 'CI/CD', 'Docker', 'AWS', 'Azure', 'GCP', 'Linux'],
  },
  testing: {
    label: 'Testing',
    keywords: ['Playwright', 'Selenium', 'Cypress', 'JUnit', 'PyTest'],
  },
}

export const CATEGORY_KEYS = Object.keys(SKILL_CATEGORIES)
