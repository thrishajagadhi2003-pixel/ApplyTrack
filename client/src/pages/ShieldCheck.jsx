import { useState } from 'react'
import api from '../services/api'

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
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
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Sender email (optional)
          <input
            type="email"
            className={inputClass}
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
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
        </div>
      )}
    </div>
  )
}