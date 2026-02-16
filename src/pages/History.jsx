import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { getHistoryWithMeta, isStorageAvailable } from '../lib/storage'
import { History as HistoryIcon, ChevronRight, RefreshCw } from 'lucide-react'

export default function HistoryPage() {
  const [list, setList] = useState([])
  const [skippedCount, setSkippedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [error, setError] = useState(null)

  const loadHistory = useCallback(() => {
    setError(null)
    setLoading(true)
    try {
      if (typeof window === 'undefined') {
        setList([])
        setSkippedCount(0)
        setLoading(false)
        return
      }
      if (!isStorageAvailable()) {
        setStorageBlocked(true)
        setList([])
        setSkippedCount(0)
        setLoading(false)
        return
      }
      setStorageBlocked(false)
      const { list: data, skippedCount: skipped } = getHistoryWithMeta()
      setList(Array.isArray(data) ? data : [])
      setSkippedCount(skipped || 0)
    } catch (e) {
      setList([])
      setSkippedCount(0)
      setError(e instanceof Error ? e.message : 'Could not load history')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  useEffect(() => {
    const onFocus = () => loadHistory()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [loadHistory])

  return (
    <div className="space-y-6" data-page="history">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">History</h2>
        <p className="text-gray-600 text-sm mt-1">
          Past JD analyses. Click an entry to view full results.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 text-sm">
          {error}
          <button
            type="button"
            onClick={loadHistory}
            className="mt-2 font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {skippedCount > 0 && (
        <p className="text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200" role="status">
          One saved entry couldn&apos;t be loaded. Create a new analysis.
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <HistoryIcon className="w-5 h-5" />
              Saved analyses
            </span>
            <button
              type="button"
              onClick={() => { setLoading(true); loadHistory(); }}
              className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
              aria-label="Refresh list"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="py-4 text-gray-600 text-sm">Could not load history. Use the Refresh button above to try again.</p>
          ) : storageBlocked ? (
            <div className="py-4 space-y-2">
              <p className="text-amber-700 font-medium">Storage is not available.</p>
              <p className="text-sm text-gray-600">
                This browser or tab may have blocked localStorage (e.g. private/incognito mode).
                History cannot be saved or shown until storage is allowed for this site.
              </p>
            </div>
          ) : loading ? (
            <p className="text-gray-600 py-4">Loading…</p>
          ) : list.length === 0 ? (
            <p className="text-gray-600 py-4">
              No analyses yet. <Link to="/dashboard/analyze" className="text-primary font-medium hover:underline">Analyze a JD</Link> to get started.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {list.map((entry) => {
                let date = '—'
                if (entry.createdAt) {
                  try {
                    const d = new Date(entry.createdAt)
                    date = d.toLocaleDateString(undefined, { dateStyle: 'medium' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
                  } catch {
                    date = String(entry.createdAt)
                  }
                }
                return (
                  <li key={entry.id}>
                    <Link
                      to={`/dashboard/results?id=${encodeURIComponent(entry.id)}`}
                      className="flex items-center justify-between gap-4 py-4 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">
                          {entry.company || 'No company'} · {entry.role || 'No role'}
                        </p>
                        <p className="text-sm text-gray-500">{date}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-lg font-semibold text-primary">{entry.finalScore ?? entry.readinessScore ?? 0}</span>
                        <span className="text-xs text-gray-500">score</span>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
