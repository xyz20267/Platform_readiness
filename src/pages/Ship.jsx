import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { isTestChecklistComplete } from '../lib/testChecklistStorage'
import { Lock, CheckSquare, Ship as ShipIcon } from 'lucide-react'

export default function Ship() {
  const [unlocked, setUnlocked] = useState(false)

  const check = useCallback(() => {
    setUnlocked(isTestChecklistComplete())
  }, [])

  useEffect(() => {
    check()
  }, [check])

  useEffect(() => {
    const onStorage = () => check()
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [check])

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-lg mx-auto p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Ship</h1>
            <p className="text-gray-600 text-sm mt-1">Unlock after completing the Test Checklist.</p>
          </div>

          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <Lock className="w-5 h-5 shrink-0" />
                Locked
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-amber-800">
                Complete all 10 items on the Test Checklist to unlock Ship.
              </p>
              <Link
                to="/prp/07-test"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
              >
                <CheckSquare className="w-4 h-4" />
                Open Test Checklist
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Ship</h1>
          <p className="text-gray-600 text-sm mt-1">All tests passed. Ready to ship.</p>
        </div>

        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <ShipIcon className="w-5 h-5" />
              Ready to ship
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700">
              The Placement Readiness Platform has passed the built-in test checklist. You can proceed with deployment.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-4">
          <Link to="/prp/proof" className="text-sm font-medium text-primary hover:underline">
            Build Proof →
          </Link>
          <Link to="/prp/07-test" className="text-sm font-medium text-primary hover:underline">
            ← Back to Test Checklist
          </Link>
        </div>
      </div>
    </div>
  )
}
