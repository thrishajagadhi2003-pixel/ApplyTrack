import { useEffect, useState } from 'react'
import api from '../services/api'
import { useApplications } from '../context/ApplicationsContext'

const colors = {
  High: 'bg-red-50 text-red-800 border-red-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-slate-50 text-slate-700 border-slate-200',
}

const inputClass =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500'

export default function ShieldCheck() {
  const [text, setText] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { applications } = useApplications()
  const [applicationId, setApplicationId] = useState('')
  const [history, setHistory] = useState([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api
      .get('/shield/checks')
      .then(({ data }) => setHistory(data))
      .catch(() => setError('Could not load saved checks.'))
  }, [])

  const companyName = (id) => {
    const app = applications.find((a) => a.id === id)
    return app ? `${app.company} - ${app.role}` : 'Not linked'
  }

  const handleSave = async () => {
    setError('')
    setSaving(true)
    try {
      const { data } = await api.post('/shield/checks', { text, senderEmail, applicationId })
      setHistory((current) => [data, ...current])
      setSaved(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this saved check?')) return
    try {
      await api.delete(`/shield/checks/${id}`)
      setHistory((current) => current.filter((c) => c.id !== id))
    } catch {
      setError('Could not delete. Please try again.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setSaved(false)
    setLoading(true)
    try {
      const { data } = await api.post('/shield/check', { text, senderEmail })
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not check the message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Shield Quick Check</h1>
      <p className="mt-1 text-sm text-slate-600">
        Paste a job message. Do not enter OTPs, passwords or ID numbers.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Message
          <textarea
            className={inputClass}
            rows={6}
            maxLength={5000}
            required
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setResult(null)
            }}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Sender email (optional)
          <input
            type="email"
            className={inputClass}
            value={senderEmail}
            onChange={(e) => {
              setSenderEmail(e.target.value)
              setResult(null)
            }}
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Check message'}
        </button>
      </form>

      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}

      {result && (
        <div className={`mt-6 rounded-lg border p-4 ${colors[result.level]}`}>
          <p className="font-semibold">
            {result.level} warning level · {result.score}/100
          </p>
          <p className="text-sm">{result.summary}</p>

          <ul className="mt-3 space-y-3">
            {result.findings.map((f) => (
              <li key={f.ruleId} className="rounded-md bg-white p-3 text-sm text-slate-700">
                <p className="font-medium">{f.label} (+{f.points})</p>
                <p className="mt-1 break-words italic">{f.matchedText}</p>
                <p className="mt-1">{f.advice}</p>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-xs">
            This check cannot prove that a job is genuine or fake. Verify on the company's official website.
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <select
              aria-label="Link to application"
              className={inputClass}
              value={applicationId}
              onChange={(e) => {
                setApplicationId(e.target.value)
                setSaved(false)
              }}
            >
              <option value="">Do not link to an application</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>{a.company} - {a.role}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || saved}
              className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {saved ? 'Saved' : saving ? 'Saving...' : 'Save result'}
            </button>
          </div>
        </div>
      )}

      <h2 className="mt-10 text-lg font-semibold text-slate-900">Saved checks</h2>
      {history.length === 0 && <p className="mt-2 text-sm text-slate-600">No saved checks yet.</p>}
      <ul className="mt-3 space-y-3">
        {history.map((c) => (
          <li key={c.id} className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{c.level} · {c.score}/100</p>
              <button type="button" onClick={() => handleDelete(c.id)} className="text-red-700 hover:underline">
                Delete
              </button>
            </div>
            <p className="mt-1 break-words">{c.maskedText.slice(0, 120)}</p>
            <p className="mt-1 text-xs text-slate-500">
              {companyName(c.applicationId)} · {new Date(c.createdAt).toLocaleDateString('en-GB')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}