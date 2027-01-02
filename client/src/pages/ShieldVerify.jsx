import { useState } from 'react'
import api from '../services/api'
import { useApplications } from '../context/ApplicationsContext'

const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'

const steps = [
  ['website', 'I checked the official company website'],
  ['careersPage', 'I found the vacancy on the careers page'],
  ['emailDomain', 'I compared the recruiter email domain'],
  ['officialContact', 'I contacted the company using its official number or email'],
  ['interviewDetails', 'I cross-checked the interview details'],
  ['noPayment', 'No payment was requested'],
]

export default function ShieldVerify() {
  const { applications } = useApplications()
  const [applicationId, setApplicationId] = useState('')
  const [form, setForm] = useState(null)
  const [message, setMessage] = useState('')

  const choose = async (id) => {
    setApplicationId(id)
    setForm(null)
    setMessage('')
    if (!id) return
    try {
      const { data } = await api.get(`/shield/recruiter-checks/${id}`)
      setForm(data)
    } catch {
      setMessage('Could not load. Please try again.')
    }
  }

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value, result: '' }))
    setMessage('')
  }

  const toggle = (key) =>
    set('steps', form.steps.includes(key) ? form.steps.filter((s) => s !== key) : [...form.steps, key])

  const save = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/shield/recruiter-checks', { ...form, applicationId })
      setForm(data)
      setMessage('Saved.')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Recruiter Check & Verification Passport</h1>
      <p className="mt-1 text-sm text-slate-600">This records what you checked. It does not certify the employer.</p>

      <select aria-label="Application" className={`${input} mt-4`} value={applicationId} onChange={(e) => choose(e.target.value)}>
        <option value="">Choose an application</option>
        {applications.map((a) => (
          <option key={a.id} value={a.id}>{a.company} - {a.role}</option>
        ))}
      </select>

      {form && (
        <form onSubmit={save} className="mt-4 space-y-3">
          <input className={input} aria-label="Official company website" placeholder="Official company website (find it yourself)" value={form.officialDomain} onChange={(e) => set('officialDomain', e.target.value)} />
          <input className={input} aria-label="Recruiter email" placeholder="Recruiter email" value={form.recruiterDomain} onChange={(e) => set('recruiterDomain', e.target.value)} />
          {form.result && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{form.result}</p>}
          <p className="text-sm font-medium">Completed checks: {form.steps.length}/{steps.length}</p>
          {steps.map(([key, label]) => (
            <label key={key} className="flex gap-2 text-sm">
              <input type="checkbox" checked={form.steps.includes(key)} onChange={() => toggle(key)} /> {label}
            </label>
          ))}
          <p className="text-sm">
            You can also look up the company in{' '}
            <a className="underline" href="https://www.mca.gov.in" target="_blank" rel="noreferrer">MCA records</a>.
            Registration does not prove the recruiter is genuine.
          </p>
          <label className="block text-sm font-medium">
            My decision
            <select className={input} value={form.decision} onChange={(e) => set('decision', e.target.value)}>
              {['Undecided', 'Continue', 'Pause', 'Do not proceed'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white">Save</button>
        </form>
      )}
      {message && <p role="status" className="mt-3 text-sm">{message}</p>}
    </div>
  )
}