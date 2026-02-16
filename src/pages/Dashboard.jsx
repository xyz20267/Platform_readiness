import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '../components/ui/card'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'

const SKILL_DATA = [
  { subject: 'DSA', value: 75, fullMark: 100 },
  { subject: 'System Design', value: 60, fullMark: 100 },
  { subject: 'Communication', value: 80, fullMark: 100 },
  { subject: 'Resume', value: 85, fullMark: 100 },
  { subject: 'Aptitude', value: 70, fullMark: 100 },
]

const WEEK_DAYS = [
  { label: 'Mon', active: true },
  { label: 'Tue', active: true },
  { label: 'Wed', active: true },
  { label: 'Thu', active: true },
  { label: 'Fri', active: false },
  { label: 'Sat', active: false },
  { label: 'Sun', active: false },
]

const ASSESSMENTS = [
  { title: 'DSA Mock Test', when: 'Tomorrow, 10:00 AM' },
  { title: 'System Design Review', when: 'Wed, 2:00 PM' },
  { title: 'HR Interview Prep', when: 'Friday, 11:00 AM' },
]

const READINESS_SCORE = 72
const READINESS_MAX = 100
const CIRCLE_R = 64
const CIRCLE_CX = 80
const CIRCLE_CY = 80
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_R
const STROKE_OFFSET = CIRCUMFERENCE * (1 - READINESS_SCORE / READINESS_MAX)

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 text-sm mt-1">
          Your placement prep at a glance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overall Readiness */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Readiness</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center pb-6">
            <div className="relative inline-flex items-center justify-center">
              <svg
                className="w-44 h-44 -rotate-90"
                viewBox="0 0 160 160"
                aria-hidden
              >
                <circle
                  cx={CIRCLE_CX}
                  cy={CIRCLE_CY}
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(245, 58%, 92%)"
                  strokeWidth="12"
                />
                <circle
                  cx={CIRCLE_CX}
                  cy={CIRCLE_CY}
                  r={CIRCLE_R}
                  fill="none"
                  stroke="hsl(245, 58%, 51%)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={STROKE_OFFSET}
                  style={{
                    transition: 'stroke-dashoffset 0.6s ease-in-out',
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-gray-900">
                  {READINESS_SCORE}
                </span>
                <span className="text-sm text-gray-500">/ {READINESS_MAX}</span>
                <span className="text-xs text-gray-500 mt-0.5">
                  Readiness Score
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skill Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Skill Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={SKILL_DATA}>
                  <PolarGrid stroke="hsl(245, 58%, 90%)" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: 'hsl(220, 10%, 40%)', fontSize: 12 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: 'hsl(220, 10%, 55%)', fontSize: 10 }}
                  />
                  <Radar
                    name="Score"
                    dataKey="value"
                    stroke="hsl(245, 58%, 51%)"
                    fill="hsl(245, 58%, 51%)"
                    fillOpacity={0.35}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Continue Practice */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Practice</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-900 font-medium">Dynamic Programming</p>
            <p className="text-sm text-gray-500 mt-0.5">3 of 10 problems completed</p>
            <div className="mt-3 h-2 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: '30%' }}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Link
              to="/dashboard/practice"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
            >
              Continue
            </Link>
          </CardFooter>
        </Card>

        {/* Weekly Goals */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">
                Problems Solved: <span className="font-semibold text-gray-900">12/20</span> this week
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: '60%' }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              {WEEK_DAYS.map((day) => (
                <div
                  key={day.label}
                  className="flex flex-col items-center gap-1 flex-1 min-w-0"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex-shrink-0 ${
                      day.active ? 'bg-primary' : 'bg-gray-200'
                    }`}
                    title={day.active ? 'Activity' : 'No activity'}
                  />
                  <span className="text-xs text-gray-500 truncate w-full text-center">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Assessments - span 2 cols on desktop */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-gray-100">
              {ASSESSMENTS.map((item) => (
                <li
                  key={item.title}
                  className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-medium text-gray-900">{item.title}</span>
                  <span className="text-sm text-gray-500">{item.when}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
