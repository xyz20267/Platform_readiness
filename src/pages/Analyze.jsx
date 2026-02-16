import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { extractSkills } from '../lib/extractSkills'
import { generateChecklist, generatePlan, generateQuestions, computeReadinessScore } from '../lib/generateAnalysis'
import { buildCompanyIntel } from '../lib/companyIntel'
import { saveAnalysis, getAnalysisById } from '../lib/storage'
import { FileText } from 'lucide-react'

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const jdTrimmed = (jdText || '').trim()
  const isJdShort = jdTrimmed.length > 0 && jdTrimmed.length < 200

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const jd = jdTrimmed
    if (!jd) {
      setError('Please paste the job description.')
      return
    }

    setLoading(true)
    try {
      const extractedSkills = extractSkills(jd)
      const plan = generatePlan(extractedSkills)
      const checklist = generateChecklist(extractedSkills)
      const questions = generateQuestions(extractedSkills)
      const readinessScore = computeReadinessScore(extractedSkills, company, role, jd)

      const companyTrimmed = (company || '').trim()
      const companyIntel = companyTrimmed ? buildCompanyIntel(companyTrimmed, extractedSkills) : null
      const payload = {
        company: companyTrimmed,
        role: (role || '').trim(),
        jdText: jd,
        extractedSkills,
        plan,
        checklist,
        questions,
        readinessScore,
        baseReadinessScore: readinessScore,
        companyIntel: companyIntel || undefined,
        skillConfidenceMap: {},
      }
      const id = saveAnalysis(payload)
      if (!id) {
        setError('Could not save analysis. Your browser may have blocked storage (e.g. private mode). Try allowing localStorage for this site.')
        return
      }
      const savedEntry = getAnalysisById(id)
      navigate(`/dashboard/results?id=${encodeURIComponent(id)}`, {
        replace: true,
        state: { analysis: savedEntry },
      })
    } catch (err) {
      setError('Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Analyze JD</h2>
        <p className="text-gray-600 text-sm mt-1">
          Paste a job description to extract skills, get a preparation plan, and readiness score.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Job details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg" role="alert">
                {error}
              </p>
            )}
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                Company (optional)
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. Tech Corp"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role (optional)
              </label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="e.g. SDE 1"
              />
            </div>
            <div>
              <label htmlFor="jd" className="block text-sm font-medium text-gray-700 mb-1">
                Job description <span className="text-gray-500">(required)</span>
              </label>
              <textarea
                id="jd"
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                rows={12}
                required
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary font-mono text-sm"
                placeholder="Paste the full job description here..."
                aria-describedby={isJdShort ? 'jd-short-warning' : undefined}
              />
              {isJdShort && (
                <p id="jd-short-warning" className="mt-2 text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200" role="status">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-60 disabled:pointer-events-none"
            >
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
