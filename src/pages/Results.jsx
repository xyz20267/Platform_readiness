import { useSearchParams, useLocation, Link } from 'react-router-dom'
import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { getAnalysisById, getLatestAnalysis, updateAnalysisEntry } from '../lib/storage'
import { getLegacyView } from '../lib/analysisSchema'
import { CATEGORY_KEYS } from '../lib/skillKeywords'
import { buildCompanyIntel } from '../lib/companyIntel'
import { Calendar, Building2, Briefcase, Target, ListChecks, CalendarDays, MessageCircle, Copy, Download, MapPin } from 'lucide-react'

function computeLiveScore(baseScore, skillConfidenceMap, allSkillList) {
  if (!allSkillList || allSkillList.length === 0) return Math.max(0, Math.min(100, baseScore))
  let score = baseScore
  allSkillList.forEach((skill) => {
    const c = skillConfidenceMap[skill]
    if (c === 'know') score += 2
    else score -= 2 // 'practice' or missing
  })
  return Math.max(0, Math.min(100, Math.round(score)))
}

function planToText(plan) {
  if (!plan || !plan.length) return '7-day plan\n\n(No plan data)'
  return plan
    .map(
      (day) =>
        `${day.day}: ${day.title}\n${(day.items || []).map((i) => `  • ${i}`).join('\n')}`
    )
    .join('\n\n')
}

function checklistToText(checklist) {
  if (!checklist || !checklist.length) return 'Round-wise checklist\n\n(No checklist data)'
  return checklist
    .map(
      (round) =>
        `${round.round}\n${(round.items || []).map((i) => `  • ${i}`).join('\n')}`
    )
    .join('\n\n')
}

function questionsToText(questions) {
  if (!questions || !questions.length) return '10 likely questions\n\n(No questions)'
  return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
}

export default function Results() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const rawId = searchParams.get('id')
  const id = rawId ? decodeURIComponent(rawId) : null
  const [entry, setEntry] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [copyFeedback, setCopyFeedback] = useState(null)

  useEffect(() => {
    setLoaded(false)
    const fromState = location.state?.analysis
    if (fromState && (!id || fromState.id === id)) {
      const e = { ...fromState, skillConfidenceMap: fromState.skillConfidenceMap || {} }
      setEntry(e)
      setNotFound(false)
      setLoaded(true)
      return
    }
    const data = id ? getAnalysisById(id) : getLatestAnalysis()
    if (data) {
      setEntry({ ...data, skillConfidenceMap: data.skillConfidenceMap || {} })
      setNotFound(false)
    } else if (id) {
      setEntry(null)
      setNotFound(true)
    } else {
      setEntry(null)
      setNotFound(false)
    }
    setLoaded(true)
  }, [id, location.state])

  const setSkillConfidence = useCallback(
    (skill, value) => {
      if (!entry || !entry.id) return
      const map = { ...(entry.skillConfidenceMap || {}), [skill]: value }
      const legacy = getLegacyView(entry)
      const allSkills = legacy.allSkills || []
      const baseScore = entry.baseScore ?? 0
      const finalScore = computeLiveScore(baseScore, map, allSkills)
      const next = { ...entry, skillConfidenceMap: map, finalScore }
      setEntry(next)
      updateAnalysisEntry(entry.id, { skillConfidenceMap: map, finalScore })
    },
    [entry]
  )

  const copyToClipboard = useCallback((text, label) => {
    const ok =
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    if (ok) {
      navigator.clipboard.writeText(text).then(
        () => {
          setCopyFeedback(label)
          setTimeout(() => setCopyFeedback(null), 2000)
        },
        () => setCopyFeedback(null)
      )
    }
  }, [])

  const downloadTxt = useCallback(() => {
    if (!entry) return
    const legacy = getLegacyView(entry)
    const { company, role } = entry
    const score = entry.finalScore ?? entry.baseScore ?? 0
    const lines = [
      'Placement Readiness — Analysis Export',
      '========================================',
      '',
      `Company: ${company || '—'}`,
      `Role: ${role || '—'}`,
      `Readiness Score: ${score}`,
      '',
      '--- Key skills ---',
      ...(legacy.allSkills?.length ? legacy.allSkills : ['General fresher stack']),
      '',
      '--- 7-day plan ---',
      planToText(legacy.plan),
      '',
      '--- Round-wise checklist ---',
      checklistToText(legacy.checklist),
      '',
      '--- 10 likely questions ---',
      questionsToText(legacy.questions),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-readiness-${entry.company || 'export'}-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [entry])

  if (!loaded && id) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Results</h2>
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-600">Loading saved analysis…</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Results</h2>
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-600">
              {notFound ? 'No analysis found for this link.' : 'No analyses yet.'}
            </p>
            <Link
              to="/dashboard/analyze"
              className="inline-block mt-3 text-primary font-medium hover:underline"
            >
              Analyze a JD →
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const viewingSavedAnalysis = Boolean(id)
  const legacy = getLegacyView(entry)
  const { plan, checklist, categories, isGeneralFresher, questions } = legacy
  const { company, role, createdAt } = entry
  const skillConfidenceMap = entry.skillConfidenceMap || {}
  const dateLabel = createdAt ? new Date(createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' }) : ''

  const allSkillsList = legacy.allSkills || []
  const baseScore = entry.baseScore ?? 0
  const liveScore = allSkillsList.length > 0
    ? computeLiveScore(baseScore, skillConfidenceMap, allSkillsList)
    : (entry.finalScore ?? baseScore)

  const practiceSkills = allSkillsList.filter((s) => skillConfidenceMap[s] !== 'know')
  const top3Weak = practiceSkills.slice(0, 3)

  const companyIntel = entry.companyIntel || (company ? buildCompanyIntel(company, extractedSkills) : null)

  return (
    <div className="space-y-6">
      {viewingSavedAnalysis && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-primary font-medium flex items-center gap-1.5" role="status">
            <span className="inline-block w-2 h-2 rounded-full bg-primary" aria-hidden />
            Viewing saved analysis
          </p>
          <Link
            to="/dashboard/history"
            className="text-sm font-medium text-gray-600 hover:text-primary hover:underline"
          >
            ← Back to History
          </Link>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Analysis results</h2>
          <p className="text-gray-600 text-sm mt-1">
            {dateLabel}
            {company && ` · ${company}`}
            {role && ` · ${role}`}
          </p>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-primary">{liveScore}</div>
          <div className="text-xs text-gray-500">Readiness (live)</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
        {company && (
          <span className="flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            {company}
          </span>
        )}
        {role && (
          <span className="flex items-center gap-1.5">
            <Briefcase className="w-4 h-4" />
            {role}
          </span>
        )}
        {dateLabel && (
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {dateLabel}
          </span>
        )}
      </div>

      {/* Company Intel + Round Mapping */}
      {companyIntel && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Company intel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 font-medium">Company</p>
                  <p className="text-gray-900 font-medium">{companyIntel.companyName}</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">Industry</p>
                  <p className="text-gray-900">{companyIntel.industry}</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">Estimated size</p>
                  <p className="text-gray-900">{companyIntel.sizeLabel}</p>
                </div>
              </div>
              <div>
                <p className="text-gray-500 font-medium mb-1">Typical hiring focus</p>
                <p className="text-sm text-gray-700 leading-relaxed">{companyIntel.typicalHiringFocus}</p>
              </div>
              <p className="text-xs text-gray-500 italic">Demo Mode: Company intel generated heuristically.</p>
            </CardContent>
          </Card>

          {companyIntel.roundMapping && companyIntel.roundMapping.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Round mapping
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-l-2 border-gray-200 pl-6 space-y-5">
                  {companyIntel.roundMapping.map((r, i) => (
                    <div key={i} className="relative -ml-[26px] flex gap-3">
                      <div className="w-3 h-3 rounded-full bg-primary shrink-0 mt-1.5" aria-hidden />
                      <div className="min-w-0 pb-1">
                        <p className="font-medium text-gray-900">
                          {r.round}: {r.title}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">Why this round matters: {r.whyItMatters}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Export tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyToClipboard(planToText(plan), 'Plan')}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(checklistToText(checklist), 'Checklist')}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(questionsToText(questions), 'Questions')}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
          >
            <Download className="w-4 h-4" />
            Download as TXT
          </button>
          {copyFeedback && (
            <span className="text-sm text-primary font-medium ml-2">Copied: {copyFeedback}</span>
          )}
        </CardContent>
      </Card>

      {/* Key skills with toggles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Key skills extracted
          </CardTitle>
          <p className="text-sm text-gray-500 font-normal mt-1">
            Toggle each skill between &quot;I know this&quot; and &quot;Need practice&quot; — your choices update the readiness score.
          </p>
        </CardHeader>
        <CardContent>
          {allSkillsList.length === 0 ? (
            <p className="text-gray-600">No skills to display. Run a new analysis with a longer JD for better output.</p>
          ) : (
            <div className="space-y-4">
              {[...CATEGORY_KEYS, 'other'].map((key) => {
                const cat = categories?.[key]
                const skills = cat?.skills || []
                if (skills.length === 0) return null
                return (
                  <div key={key}>
                    <p className="text-sm font-medium text-gray-700 mb-2">{cat.label}</p>
                    <div className="flex flex-wrap gap-3">
                      {skills.map((s) => {
                        const confidence = skillConfidenceMap[s] || 'practice'
                        const isKnow = confidence === 'know'
                        return (
                          <div
                            key={s}
                            className="flex flex-wrap items-center gap-3 px-3 py-2.5 rounded-lg border border-gray-200 bg-white"
                          >
                            <span className="text-sm font-medium text-gray-900">{s}</span>
                            <span className="text-xs text-gray-400 font-normal">Mark as:</span>
                            <div className="flex gap-2" role="group" aria-label={`Toggle ${s} between I know this and Need practice`}>
                              <button
                                type="button"
                                onClick={() => setSkillConfidence(s, 'know')}
                                aria-pressed={isKnow}
                                aria-label="I know this"
                                className={`px-3 py-1.5 text-sm font-medium rounded border transition-colors ${
                                  isKnow
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                                }`}
                              >
                                I know this
                              </button>
                              <button
                                type="button"
                                onClick={() => setSkillConfidence(s, 'practice')}
                                aria-pressed={!isKnow}
                                aria-label="Need practice"
                                className={`px-3 py-1.5 text-sm font-medium rounded border transition-colors ${
                                  !isKnow
                                    ? 'bg-primary/10 text-primary border-primary/30'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50 hover:text-primary'
                                }`}
                              >
                                Need practice
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Round-wise checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListChecks className="w-5 h-5" />
            Round-wise preparation checklist
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-6">
            {(checklist || []).map((round, i) => (
              <li key={i}>
                <h4 className="font-medium text-gray-900 mb-2">{round.round}</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  {(round.items || []).map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 7-day plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5" />
            7-day plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {(plan || []).map((day, i) => (
              <li key={i}>
                <h4 className="font-medium text-gray-900">
                  {day.day}: {day.title}
                </h4>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-sm text-gray-600">
                  {(day.items || []).map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 10 likely questions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            10 likely interview questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
            {(questions || []).map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Action Next */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base">Action next</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {top3Weak.length > 0 ? (
            <>
              <p className="text-sm text-gray-700">
                Top skills to practice: {top3Weak.join(', ')}
              </p>
              <p className="text-sm font-medium text-gray-900">
                Start Day 1 plan now.
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-700">
              You’ve marked all extracted skills as known. Keep revising and run mocks.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
