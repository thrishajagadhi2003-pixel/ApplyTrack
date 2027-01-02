import { useEffect, useState } from 'react'
import api from '../services/api'
import { useApplications } from '../context/ApplicationsContext'

function useSafety() {
  const [summary, setSummary] = useState({})
  useEffect(() => {
    api.get('/shield/summary').then(({ data }) => setSummary(data)).catch(() => {})
  }, [])
  return summary
}

const isRisky = (s) => s?.level === 'High' || s?.decision === 'Do not proceed'

export function RiskSummary() {
  const { applications } = useApplications()
  const summary = useSafety()
  const risky = applications.filter((a) => isRisky(summary[a.id]))
  if (risky.length === 0) return null

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p className="font-semibold">⚠️ Applications that need attention: {risky.length}</p>
      <p className="mt-1">{risky.map((a) => a.company).join(', ')}</p>
    </div>
  )
}

export function SafetyBadges({ applications }) {
  const summary = useSafety()
  return applications
    .filter((a) => summary[a.id])
    .map((a) => {
      const { level, decision } = summary[a.id]
      return (
        <span key={a.id} className="mr-2 inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-xs">
          {a.company}: {level ? `${level} warning` : 'No check yet'}
          {decision && decision !== 'Undecided' ? ` · ${decision}` : ''}
        </span>
      )
    })
}