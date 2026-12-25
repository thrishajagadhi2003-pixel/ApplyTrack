import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApplications } from '../context/ApplicationsContext'
import { useAuth } from '../context/AuthContext'
import DateField from '../components/DateField'

const statuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']
const jobTypes = ['Full-time', 'Internship', 'Remote']
const sources = ['LinkedIn', 'Naukri', 'Company website', 'Walk-in', 'Referral', 'Other']

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500'

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  )
}

function getEmptyForm() {
  return {
    company: '',
    role: '',
    location: '',
    type: 'Full-time',
    appliedDate: '',
    salary: '',
    source: 'LinkedIn',
    status: 'Applied',
    jobUrl: '',
    description: '',
    notes: '',
  }
}

// Read the saved draft. Returns null when there is none.
function readDraft(key) {
  try {
    const saved = localStorage.getItem(key)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function writeDraft(key, form) {
  try {
    localStorage.setItem(key, JSON.stringify(form))
  } catch {
    // Storage can be full or blocked. The form still works without a draft.
  }
}

function removeDraft(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Nothing to do
  }
}

// Start from an empty form and copy over only the text fields we know
function formFromDraft(draft) {
  const form = getEmptyForm()
  if (!draft) return form
  for (const field of Object.keys(form)) {
    if (typeof draft[field] === 'string') form[field] = draft[field]
  }
  return form
}

export default function AddApplication() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addApplication } = useApplications()

  // One draft per account
  const draftKey = `applytrack:draft:application:${user.id}`

  const [initialDraft] = useState(() => readDraft(draftKey))
  const [form, setForm] = useState(() => formFromDraft(initialDraft))
  const [draftRestored, setDraftRestored] = useState(Boolean(initialDraft))
  const [formVersion, setFormVersion] = useState(0)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  // Save the draft every time the form changes (only when something was typed)
  useEffect(() => {
    const empty = getEmptyForm()
    const changed = Object.keys(empty).some((field) => form[field] !== empty[field])
    if (changed) writeDraft(draftKey, form)
    else removeDraft(draftKey)
  }, [form, draftKey])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const clearForm = () => {
    removeDraft(draftKey)
    setForm(getEmptyForm())
    setFormVersion((version) => version + 1)
    setErrors({})
    setServerError('')
    setDraftRestored(false)
  }

  const cancel = () => {
    removeDraft(draftKey)
    navigate('/applications')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const newErrors = {}
    if (!form.company.trim()) newErrors.company = 'Enter the company name.'
    if (!form.role.trim()) newErrors.role = 'Enter the job role.'
    if (!form.appliedDate) newErrors.appliedDate = 'Choose the applied date.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    try {
      await addApplication(form)
      removeDraft(draftKey)
      navigate('/applications')
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Cannot reach the server. Check that the backend is running.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-navy-900">Add New Application</h1>
      <p className="mt-1 text-sm text-slate-500">Save a job you applied to so you can track it.</p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        {draftRestored && (
          <p className="rounded-lg bg-brand-50 px-3.5 py-2.5 text-sm text-brand-600">
            We restored the details you were typing. Select "Clear form" to start fresh.
          </p>
        )}

        {serverError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {serverError}
          </p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Company name" error={errors.company}>
            <input name="company" value={form.company} onChange={handleChange} placeholder="ABC Technologies" className={inputClass} />
          </Field>
          <Field label="Job role" error={errors.role}>
            <input name="role" value={form.role} onChange={handleChange} placeholder="Python Developer" className={inputClass} />
          </Field>
          <Field label="Location">
            <input name="location" value={form.location} onChange={handleChange} placeholder="Coimbatore" className={inputClass} />
          </Field>
          <Field label="Job type">
            <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
              {jobTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Applied date">
            <DateField
              key={formVersion}
              name="appliedDate"
              range="past"
              value={form.appliedDate}
              onChange={handleChange}
              error={errors.appliedDate}
            />
          </Field>
          <Field label="Salary (per month)">
            <input type="number" name="salary" value={form.salary} onChange={handleChange} placeholder="20000" className={inputClass} />
          </Field>
          <Field label="Application source">
            <select name="source" value={form.source} onChange={handleChange} className={inputClass}>
              {sources.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Current status">
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Job posting URL">
          <input type="url" name="jobUrl" value={form.jobUrl} onChange={handleChange} placeholder="https://..." className={inputClass} />
        </Field>
        <Field label="Job description">
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Paste the job description here" className={inputClass} />
        </Field>
        <Field label="Notes">
          <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="HR name, referral, anything to remember" className={inputClass} />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={clearForm}
            className="text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            Clear form
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={cancel}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save application'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}