import { useState } from 'react'
import { Plus, Trash2, Video, MapPin, X } from 'lucide-react'
import { useApplications } from '../context/ApplicationsContext'
import DateField from '../components/DateField'

const rounds = ['Written test', 'Technical', 'HR', 'Managerial', 'Final']
const defaultChecklist = [
  'Revise the key topics',
  'Research the company',
  'Prepare questions to ask',
  'Test internet and meeting link',
]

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

function formatWhen(date, time) {
  return new Date(`${date}T${time}`).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function InterviewCard({ interview, onToggle, onDelete }) {
  const done = interview.checklist.filter((c) => c.done).length
  const total = interview.checklist.length

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-navy-900">{interview.company}</h3>
          <p className="text-sm text-slate-500">{interview.round} round</p>
        </div>
        <button
          onClick={() => onDelete(interview.id, interview.company)}
          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          aria-label={`Delete ${interview.company} interview`}
        >
          <Trash2 size={16} />
        </button>
      </div>

      <p className="mt-3 text-sm font-medium text-slate-700">
        {formatWhen(interview.date, interview.time)}
      </p>

      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
        {interview.mode === 'Online' ? <Video size={14} /> : <MapPin size={14} />}
        {interview.mode}
        {interview.mode === 'Online' && interview.meetingLink && (
          <a
            href={interview.meetingLink}
            target="_blank"
            rel="noreferrer"
            className="ml-2 font-medium text-brand-600 hover:underline"
          >
            Join meeting
          </a>
        )}
      </p>

      {interview.notes && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{interview.notes}</p>
      )}

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-slate-700">
          Preparation ({done} of {total} done)
        </p>
        <ul className="space-y-1.5">
          {interview.checklist.map((item, index) => (
            <li key={item.text}>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => onToggle(interview.id, index)}
                  className="h-4 w-4 accent-brand-600"
                />
                <span className={item.done ? 'text-slate-400 line-through' : ''}>{item.text}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default function Interviews() {
  const {
    applications, interviews, error,
    addInterview, deleteInterview, toggleChecklistItem,
  } = useApplications()

  const emptyForm = {
    company: '',
    round: 'Technical',
    date: '',
    time: '',
    mode: 'Online',
    meetingLink: '',
    notes: '',
  }

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const messageFrom = (err, fallback) =>
    err.response?.data?.message ||
    (err.response ? fallback : 'Cannot reach the server. Check that the backend is running.')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const newErrors = {}
    if (!form.company.trim()) newErrors.company = 'Enter the company name.'
    if (!form.date) newErrors.date = 'Choose the interview date.'
    if (!form.time) newErrors.time = 'Choose the interview time.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    try {
      await addInterview({
        ...form,
        company: form.company.trim(),
        checklist: defaultChecklist.map((text) => ({ text, done: false })),
      })
      setForm(emptyForm)
      setShowForm(false)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not save the interview. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, company) => {
    if (!window.confirm(`Delete the ${company} interview?`)) return
    setServerError('')
    try {
      await deleteInterview(id)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not delete the interview. Please try again.'))
    }
  }

  const handleToggle = async (id, index) => {
    setServerError('')
    try {
      await toggleChecklistItem(id, index)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not update the checklist. Please try again.'))
    }
  }

  const now = new Date()
  const byDate = (a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)
  const isUpcoming = (i) => new Date(`${i.date}T${i.time}`) >= now
  const upcoming = interviews.filter(isUpcoming).sort(byDate)
  const past = interviews.filter((i) => !isUpcoming(i)).sort((a, b) => byDate(b, a))

  const companies = [...new Set(applications.map((a) => a.company))]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy-900">Interviews</h1>
          <p className="mt-1 text-sm text-slate-500">
            {upcoming.length} upcoming, {past.length} past
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Close form' : 'Schedule interview'}
        </button>
      </div>

      {(error || serverError) && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error || serverError}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Company name" error={errors.company}>
              <input
                name="company"
                list="company-options"
                value={form.company}
                onChange={handleChange}
                placeholder="Choose or type a company"
                className={inputClass}
              />
              <datalist id="company-options">
                {companies.map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>
            <Field label="Interview round">
              <select name="round" value={form.round} onChange={handleChange} className={inputClass}>
                {rounds.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Interview date">
              <DateField name="date" range="future" value={form.date} onChange={handleChange} error={errors.date} />
            </Field>
            <Field label="Interview time" error={errors.time}>
              <input type="time" name="time" value={form.time} onChange={handleChange} className={inputClass} />
            </Field>
            <Field label="Interview mode">
              <select name="mode" value={form.mode} onChange={handleChange} className={inputClass}>
                <option>Online</option>
                <option>Offline</option>
              </select>
            </Field>
            {form.mode === 'Online' && (
              <Field label="Meeting link">
                <input type="url" name="meetingLink" value={form.meetingLink} onChange={handleChange} placeholder="https://meet.google.com/..." className={inputClass} />
              </Field>
            )}
          </div>
          <Field label="Interview notes">
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Topics to revise, interviewer name, address" className={inputClass} />
          </Field>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save interview'}
            </button>
          </div>
        </form>
      )}

      <section>
        <h2 className="mb-3 text-base font-semibold text-navy-900">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No upcoming interviews. Select "Schedule interview" to add one.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((i) => (
              <InterviewCard key={i.id} interview={i} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-base font-semibold text-navy-900">Past</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((i) => (
              <InterviewCard key={i.id} interview={i} onToggle={handleToggle} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}