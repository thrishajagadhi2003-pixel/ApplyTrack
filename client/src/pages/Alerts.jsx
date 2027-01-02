import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import api from '../services/api'
import { useApplications } from '../context/ApplicationsContext'

// Every saved message check and call with a High warning (50 or more)
async function loadAlerts() {
  const [checks, calls] = await Promise.all([api.get('/shield/checks'), api.get('/shield/calls')])
  return [
    ...checks.data.map((c) => ({ ...c, type: 'Message', text: c.maskedText })),
    ...calls.data.map((c) => ({ ...c, type: 'Call', text: c.notes || c.company })),
  ]
    .filter((a) => a.level === 'High')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function AlertsLink({ onClose }) {
  const [count, setCount] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const refresh = () => loadAlerts().then((list) => setCount(list.length)).catch(() => {})
    refresh()
    // Refresh the number after a Shield item is saved or deleted
    const watcher = api.interceptors.response.use((response) => {
      const { method, url } = response.config
      if (method !== 'get' && url.startsWith('/shield')) refresh()
      return response
    })
    return () => api.interceptors.response.eject(watcher)
  }, [pathname])

  return (
    <NavLink
      to="/alerts"
      onClick={onClose}
      className={({ isActive }) =>
        `mx-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
          isActive ? 'bg-brand-600 text-white' : 'hover:bg-navy-800 hover:text-white'
        }`
      }
    >
      <Bell size={18} />
      Alerts
      {count > 0 && (
        <span className="ml-auto rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">{count}</span>
      )}
    </NavLink>
  )
}

export default function Alerts() {
  const { applications } = useApplications()
  const [alerts, setAlerts] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAlerts().then(setAlerts).catch(() => setError('Could not load alerts.'))
  }, [])

  const company = (a) => applications.find((x) => x.id === a.applicationId)?.company || a.company || 'Not linked'

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Alerts</h1>
      <p className="mt-1 text-sm text-slate-600">Saved messages and calls with a High warning level.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {alerts?.length === 0 && <p className="mt-4 text-sm text-slate-600">No high warnings saved.</p>}
      <ul className="mt-4 space-y-3">
        {alerts?.map((a) => (
          <li key={a.id} className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-slate-700">
            <p className="font-medium text-red-800">⚠️ {company(a)} · {a.type} · {a.score}/100</p>
            <p className="mt-1 break-words">{a.text}</p>
            <p className="mt-1 text-xs text-slate-500">{new Date(a.createdAt).toLocaleDateString('en-GB')}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}