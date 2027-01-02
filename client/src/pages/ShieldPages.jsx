import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import api from '../services/api'
import { useApplications } from '../context/ApplicationsContext'

const box = 'rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700'
const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'
const button = 'rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60'

const tabs = [
  ['/shield', 'Quick Check'],
  ['/shield/calls', 'Call Log'],
  ['/shield/timeline', 'Timeline'],
  ['/shield/verify', 'Verify'],
  ['/shield/safety', 'Safety Centre'],
]

export function ShieldLayout() {
  return (
    <>
      <nav className="mx-auto mb-6 flex max-w-2xl flex-wrap gap-2">
        {tabs.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-600 text-white' : 'bg-white text-slate-700'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}

function ApplicationSelect({ value, onChange, placeholder }) {
  const { applications } = useApplications()
  return (
    <select aria-label="Application" className={input} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {applications.map((a) => (
        <option key={a.id} value={a.id}>{a.company} - {a.role}</option>
      ))}
    </select>
  )
}

const emptyCall = { company: '', phone: '', callDate: '', notes: '', askedMoney: false, askedDocs: false, applicationId: '' }

export function CallLog() {
  const [form, setForm] = useState(emptyCall)
  const [calls, setCalls] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    api.get('/shield/calls').then(({ data }) => setCalls(data)).catch(() => setError('Could not load calls.'))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const { data } = await api.post('/shield/calls', form)
      setCalls((list) => [data, ...list])
      setForm(emptyCall)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the call.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this call?')) return
    try {
      await api.delete(`/shield/calls/${id}`)
      setCalls((list) => list.filter((c) => c.id !== id))
    } catch {
      setError('Could not delete.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Call Log</h1>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input className={input} required maxLength={100} placeholder="Company name" value={form.company} onChange={(e) => set('company', e.target.value)} />
        <input className={input} maxLength={20} placeholder="Phone number (only last 4 digits are saved)" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <input className={input} required type="date" aria-label="Call date" value={form.callDate} onChange={(e) => set('callDate', e.target.value)} />
        <textarea className={input} rows={4} maxLength={2000} placeholder="What did they say? No OTPs or ID numbers." value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={form.askedMoney} onChange={(e) => set('askedMoney', e.target.checked)} /> They asked for money
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={form.askedDocs} onChange={(e) => set('askedDocs', e.target.checked)} /> They asked for ID documents
        </label>
        <ApplicationSelect value={form.applicationId} onChange={(v) => set('applicationId', v)} placeholder="Do not link to an application" />
        <button className={button} disabled={saving}>{saving ? 'Saving...' : 'Save call'}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <ul className="mt-6 space-y-3">
        {calls.map((c) => (
          <li key={c.id} className={box}>
            <div className="flex justify-between gap-3">
              <p className="font-medium">{c.company} · {c.level} ({c.score}/100)</p>
              <button type="button" onClick={() => remove(c.id)} className="text-red-700">Delete</button>
            </div>
            <p className="mt-1">{c.callDate} {c.phone}</p>
            <p className="mt-1 break-words">{c.notes}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Timeline() {
  const [id, setId] = useState('')
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  const choose = async (value) => {
    setId(value)
    setEvents(null)
    setError('')
    if (!value) return
    try {
      const [timeline, calls] = await Promise.all([api.get(`/shield/timeline/${value}`), api.get('/shield/calls')])
      const callEvents = calls.data
        .filter((c) => c.applicationId === value)
        .map((c) => ({ date: c.callDate, title: `Call: ${c.level} (${c.score}/100)`, level: c.level }))
      setEvents([...timeline.data.events, ...callEvents].sort((a, b) => a.date.localeCompare(b.date)))
    } catch {
      setError('Could not load the timeline.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">Journey Timeline</h1>
      <ApplicationSelect value={id} onChange={choose} placeholder="Choose an application" />
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {events && (
        <ol className="mt-6 space-y-3 border-l-2 border-slate-200 pl-4">
          {events.map((e, i) => (
            <li key={i} className={`${box} ${e.level === 'High' ? 'border-red-300 bg-red-50' : ''}`}>
              <p className="text-xs text-slate-500">{e.date}</p>
              <p className="font-medium">{e.title}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export function SafetyCentre() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Safety Centre</h1>
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-semibold">Already lost money? Act now.</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Call the cyber fraud helpline <a className="underline" href="tel:1930">1930</a>.</li>
          <li>Contact your bank or payment app.</li>
          <li>Report at <a className="underline" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.</li>
          <li>Keep screenshots, messages and transaction IDs.</li>
        </ol>
      </div>
      <div className={box}>
        <p className="font-semibold">Before you trust a job offer</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Do not pay registration, training or laptop fees.</li>
          <li>Never share an OTP, PIN or password.</li>
          <li>Find the vacancy on the company's official careers page.</li>
          <li>Compare the sender's email domain with the official website.</li>
        </ul>
      </div>
      <p className="text-xs text-slate-500">Saving something here does not report it to the police.</p>
    </div>
  )
}