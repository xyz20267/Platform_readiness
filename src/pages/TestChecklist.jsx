import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  getTestChecklistState,
  setTestChecked,
  resetTestChecklist,
  TEST_IDS,
  isTestChecklistComplete,
} from '../lib/testChecklistStorage'
import { CheckSquare, RotateCcw, ChevronDown, ChevronRight, Ship } from 'lucide-react'

const TESTS = [
  { id: 'jd-required', label: 'JD required validation works', hint: 'Submit Analyze with empty JD; you must see an error and analysis must not run.' },
  { id: 'short-jd-warning', label: 'Short JD warning shows for <200 chars', hint: 'Paste fewer than 200 characters in the JD field; a calm warning should appear; Analyze should still be allowed.' },
  { id: 'skills-extraction', label: 'Skills extraction groups correctly', hint: 'Paste a JD with keywords (e.g. React, DSA, Java); open Results and confirm skills appear under Core CS, Languages, Web, etc.' },
  { id: 'round-mapping', label: 'Round mapping changes based on company + skills', hint: 'Analyze with a company name (e.g. TCS, Amazon); open Results and confirm Company Intel and Round Mapping appear and reflect company/skills.' },
  { id: 'score-deterministic', label: 'Score calculation is deterministic', hint: 'Run the same JD + company + role twice; base score on Results should be the same.' },
  { id: 'skill-toggles-live', label: 'Skill toggles update score live', hint: 'On Results, toggle "I know this" / "Need practice" on a skill; the readiness score should update immediately.' },
  { id: 'persist-after-refresh', label: 'Changes persist after refresh', hint: 'Toggle a few skills, refresh the page or reopen Results from History; toggles and score should be unchanged.' },
  { id: 'history-saves-loads', label: 'History saves and loads correctly', hint: 'Run an analysis, go to History; entry should appear with date, company, role, score; opening it should show full results.' },
  { id: 'export-copy-correct', label: 'Export buttons copy the correct content', hint: 'On Results, use Copy 7-day plan, Copy checklist, Copy questions; paste elsewhere and confirm content matches the displayed plan/checklist/questions.' },
  { id: 'no-console-errors', label: 'No console errors on core pages', hint: 'Open Dashboard, Analyze, Results, History (and run one analysis); keep DevTools Console open and confirm no errors on these flows.' },
]

export default function TestChecklist() {
  const [state, setState] = useState(() => getTestChecklistState())
  const [expandedHint, setExpandedHint] = useState(null)

  const loadState = useCallback(() => {
    setState(getTestChecklistState())
  }, [])

  useEffect(() => {
    loadState()
  }, [loadState])

  const handleToggle = useCallback((id, checked) => {
    setTestChecked(id, checked)
    setState(getTestChecklistState())
  }, [])

  const handleReset = useCallback(() => {
    resetTestChecklist()
    setState(getTestChecklistState())
  }, [])

  const passed = TEST_IDS.filter((id) => state[id]).length
  const total = TEST_IDS.length
  const allPassed = isTestChecklistComplete()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Test Checklist</h1>
            <p className="text-gray-600 text-sm mt-1">Placement Readiness Platform — verify before shipping.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/prp/proof"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Build Proof
            </Link>
            <Link
              to="/prp/08-ship"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Ship className="w-4 h-4" />
              Go to Ship
            </Link>
          </div>
        </div>

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              Tests Passed: {passed} / {total}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {allPassed ? (
              <p className="text-sm text-gray-700">All tests passed. You can unlock Ship.</p>
            ) : (
              <p className="text-sm text-amber-700 font-medium">Fix issues before shipping.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Checklist</CardTitle>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset checklist
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            {TESTS.map(({ id, label, hint }) => (
              <div
                key={id}
                className="flex flex-col gap-2 rounded-lg border border-gray-200 p-4 hover:border-gray-300 transition-colors"
              >
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={!!state[id]}
                    onChange={(e) => handleToggle(id, e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                    aria-label={label}
                  />
                  <span className="text-sm font-medium text-gray-900 group-hover:text-gray-700">{label}</span>
                </label>
                {hint && (
                  <div className="pl-8">
                    <button
                      type="button"
                      onClick={() => setExpandedHint(expandedHint === id ? null : id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                    >
                      {expandedHint === id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      How to test
                    </button>
                    {expandedHint === id && (
                      <p className="mt-1.5 text-xs text-gray-600 pl-5 border-l-2 border-gray-200">{hint}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="text-xs text-gray-500">
          Checklist is stored in localStorage and persists across sessions. Complete all 10 items to unlock Ship.
        </p>
      </div>
    </div>
  )
}
