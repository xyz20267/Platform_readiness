import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  getProofSubmission,
  setProofSubmission,
  setStepCompleted,
  isShipped,
  isValidUrl,
  STEP_IDS,
  STEP_LABELS,
} from '../lib/proofStorage'
import { CheckCircle2, Circle, Copy, FileCheck } from 'lucide-react'

const BORDER = '------------------------------------------'

function buildFinalSubmissionText(lovableUrl, githubUrl, deployedUrl) {
  return [
    BORDER,
    'Placement Readiness Platform — Final Submission',
    '',
    `Lovable Project: ${lovableUrl || '—'}`,
    `GitHub Repository: ${githubUrl || '—'}`,
    `Live Deployment: ${deployedUrl || '—'}`,
    '',
    'Core Capabilities:',
    '- JD skill extraction (deterministic)',
    '- Round mapping engine',
    '- 7-day prep plan',
    '- Interactive readiness scoring',
    '- History persistence',
    BORDER,
  ].join('\n')
}

export default function Proof() {
  const [submission, setSubmissionState] = useState(() => getProofSubmission())
  const [copyFeedback, setCopyFeedback] = useState(null)
  const [urlErrors, setUrlErrors] = useState({ lovableUrl: '', githubUrl: '', deployedUrl: '' })

  const load = useCallback(() => {
    setSubmissionState(getProofSubmission())
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const shipped = isShipped()

  const handleStepToggle = useCallback((stepId, completed) => {
    setStepCompleted(stepId, completed)
    setSubmissionState(getProofSubmission())
  }, [])

  const handleUrlChange = useCallback((field, value) => {
    setProofSubmission({ [field]: value })
    setSubmissionState(getProofSubmission())
    if (value.trim()) {
      setUrlErrors((prev) => ({ ...prev, [field]: isValidUrl(value) ? '' : 'Enter a valid URL (http or https).' }))
    } else {
      setUrlErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }, [])

  const handleBlurUrl = useCallback((field, value) => {
    if (value.trim()) {
      setUrlErrors((prev) => ({ ...prev, [field]: isValidUrl(value) ? '' : 'Enter a valid URL (http or https).' }))
    }
  }, [])

  const copyFinalSubmission = useCallback(() => {
    const { lovableUrl, githubUrl, deployedUrl } = getProofSubmission()
    const text = buildFinalSubmissionText(lovableUrl, githubUrl, deployedUrl)
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => {
          setCopyFeedback('Copied to clipboard.')
          setTimeout(() => setCopyFeedback(null), 2500)
        },
        () => setCopyFeedback(null)
      )
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Build Proof</h1>
            <p className="text-gray-600 text-sm mt-1">Step completion and final submission artifacts.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/prp/08-ship"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            >
              Ship
            </Link>
            <Link
              to="/prp/07-test"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            >
              Test Checklist
            </Link>
          </div>
        </div>

        {/* Status badge */}
        <Card className={shipped ? 'border-primary/30 bg-primary/5' : 'border-gray-200'}>
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-gray-700">Project status</span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${
                shipped ? 'bg-primary text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {shipped ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Shipped
                </>
              ) : (
                'In Progress'
              )}
            </span>
          </CardContent>
        </Card>

        {/* Completion message when Shipped */}
        {shipped && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6 space-y-4">
              <p className="text-base font-medium text-gray-900 leading-relaxed">
                You built a real product.
              </p>
              <p className="text-base font-medium text-gray-900 leading-relaxed">
                Not a tutorial. Not a clone.
              </p>
              <p className="text-base font-medium text-gray-900 leading-relaxed">
                A structured tool that solves a real problem.
              </p>
              <p className="text-base font-semibold text-primary leading-relaxed">
                This is your proof of work.
              </p>
            </CardContent>
          </Card>
        )}

        {/* A) Step Completion Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="w-5 h-5" />
              Step Completion Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {STEP_IDS.map((id) => {
              const completed = !!submission.steps[id]
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-4 py-2 px-3 rounded-lg border border-gray-200 hover:border-gray-300"
                >
                  <span className="text-sm font-medium text-gray-900">{STEP_LABELS[id]}</span>
                  <label className="flex items-center gap-2 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={completed}
                      onChange={(e) => handleStepToggle(id, e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      aria-label={`Mark step ${id} as ${completed ? 'pending' : 'completed'}`}
                    />
                    <span className="text-sm text-gray-600">
                      {completed ? (
                        <span className="flex items-center gap-1.5 text-primary font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          Completed
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-gray-500">
                          <Circle className="w-4 h-4" />
                          Pending
                        </span>
                      )}
                    </span>
                  </label>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* B) Artifact Inputs */}
        <Card>
          <CardHeader>
            <CardTitle>Artifact Inputs (Required for Ship Status)</CardTitle>
            <p className="text-sm font-normal text-gray-500 mt-1">
              All three URLs must be valid (http or https) for status to become Shipped.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="lovable-url" className="block text-sm font-medium text-gray-700 mb-1">
                Lovable Project Link
              </label>
              <input
                id="lovable-url"
                type="url"
                value={submission.lovableUrl}
                onChange={(e) => handleUrlChange('lovableUrl', e.target.value)}
                onBlur={(e) => handleBlurUrl('lovableUrl', e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
              {urlErrors.lovableUrl && (
                <p className="mt-1 text-sm text-red-600" role="alert">{urlErrors.lovableUrl}</p>
              )}
            </div>
            <div>
              <label htmlFor="github-url" className="block text-sm font-medium text-gray-700 mb-1">
                GitHub Repository Link
              </label>
              <input
                id="github-url"
                type="url"
                value={submission.githubUrl}
                onChange={(e) => handleUrlChange('githubUrl', e.target.value)}
                onBlur={(e) => handleBlurUrl('githubUrl', e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
              {urlErrors.githubUrl && (
                <p className="mt-1 text-sm text-red-600" role="alert">{urlErrors.githubUrl}</p>
              )}
            </div>
            <div>
              <label htmlFor="deployed-url" className="block text-sm font-medium text-gray-700 mb-1">
                Deployed URL
              </label>
              <input
                id="deployed-url"
                type="url"
                value={submission.deployedUrl}
                onChange={(e) => handleUrlChange('deployedUrl', e.target.value)}
                onBlur={(e) => handleBlurUrl('deployedUrl', e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
              {urlErrors.deployedUrl && (
                <p className="mt-1 text-sm text-red-600" role="alert">{urlErrors.deployedUrl}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Copy Final Submission */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5" />
              Final Submission Export
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Copies a formatted block with your three links and core capabilities for submission.
            </p>
            <button
              type="button"
              onClick={copyFinalSubmission}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy Final Submission
            </button>
            {copyFeedback && (
              <p className="text-sm text-primary font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {copyFeedback}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
