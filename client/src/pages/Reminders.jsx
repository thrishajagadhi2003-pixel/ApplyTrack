import { useState } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { useApplications } from '../context/ApplicationsContext'
import DateField from '../components/DateField'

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

// Today's date as YYYY-MM-DD in local time
function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function daysFromToday(iso) {
  return Math.round((new Date(iso) - new Date(todayISO())) / 86400000)
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function dueLabel(reminder) {
  if (reminder.isCompleted) return formatDate(reminder.dueDate)
  const diff = daysFromToday(reminder.dueDate)
  if (diff < 0) return `Overdue by ${-diff} ${diff === -1 ? 'day' : 'days'}`
  if (diff === 0) return 'Due today'
  return formatDate(reminder.dueDate)
}

function ReminderRow({ reminder, onToggle, onDelete }) {
  const overdue = !reminder.isCompleted && daysFromToday(reminder.dueDate) < 0
  const today = !reminder.isCompleted && daysFromToday(reminder.dueDate) === 0

  return (
    <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <input
        type="checkbox"
        checked={reminder.isCompleted}
        onChange={() => onToggle(reminder.id)}
        className="h-4 w-4 shrink-0 accent-brand-600"
        aria-label={`Mark "${reminder.title}" as done`}
      />
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${reminder.isCompleted ? 'text-slate-400 line-through' : 'text-navy-900'}`}>
          {reminder.title}
        </p>
        {reminder.company && <p className="text-xs text-slate-500">{reminder.company}</p>}
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
          overdue
            ? 'bg-rose-50 text-rose-700'
            : today
              ? 'bg-amber-50 text-amber-700'
              : 'bg-slate-100 text-slate-600'
        }`}
      >
        {dueLabel(reminder)}
      </span>
      <button
        onClick={() => onDelete(reminder.id, reminder.title)}
        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        aria-label={`Delete reminder: ${reminder.title}`}
      >
        <Trash2 size={16} />
      </button>
    </li>
  )
}

function Section({ title, count, children }) {
  return (
    <section>
      <h2 className="mb-3 text-base font-semibold text-navy-900">
        {title} ({count})
      </h2>
      <ul className="space-y-2">{children}</ul>
    </section>
  )
}

export default function Reminders() {
  const {
    applications, reminders, error,
    addReminder, toggleReminder, deleteReminder,
  } = useApplications()

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', company: '', dueDate: '' })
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
    if (!form.title.trim()) newErrors.title = 'Enter what you need to do.'
    if (!form.dueDate) newErrors.dueDate = 'Choose the due date.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    try {
      await addReminder({ ...form, title: form.title.trim(), company: form.company.trim() })
      setForm({ title: '', company: '', dueDate: '' })
      setShowForm(false)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not save the reminder. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (id) => {
    setServerError('')
    try {
      await toggleReminder(id)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not update the reminder. Please try again.'))
    }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete the reminder "${title}"?`)) return
    setServerError('')
    try {
      await deleteReminder(id)
    } catch (err) {
      setServerError(messageFrom(err, 'Could not delete the reminder. Please try again.'))
    }
  }

  const byDate = (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
  const pending = reminders.filter((r) => !r.isCompleted)
  const overdue = pending.filter((r) => daysFromToday(r.dueDate) < 0).sort(byDate)
  const upcoming = pending.filter((r) => daysFromToday(r.dueDate) >= 0).sort(byDate)
  const completed = reminders.filter((r) => r.isCompleted).sort((a, b) => byDate(b, a))

  const companies = [...new Set(applications.map((a) => a.company))]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy-900">Follow-ups</h1>
          <p className="mt-1 text-sm text-slate-500">
            {overdue.length} overdue, {upcoming.length} upcoming
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Close form' : 'Add reminder'}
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
          <Field label="What do you need to do?" error={errors.title}>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Follow up with HR"
              className={inputClass}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Company">
              <input
                name="company"
                list="reminder-companies"
                value={form.company}
                onChange={handleChange}
                placeholder="Choose or type a company"
                className={inputClass}
              />
              <datalist id="reminder-companies">
                {companies.map((c) => <option key={c} value={c} />)}
              </datalist>
            </Field>
             <Field label="Due date">
              <DateField name="dueDate" range="future" value={form.dueDate} onChange={handleChange} error={errors.dueDate} />
            </Field>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save reminder'}
            </button>
          </div>
        </form>
      )}

      {overdue.length > 0 && (
        <Section title="Overdue" count={overdue.length}>
          {overdue.map((r) => (
            <ReminderRow key={r.id} reminder={r} onToggle={handleToggle} onDelete={handleDelete} />
          ))}
        </Section>
      )}

      <Section title="Upcoming" count={upcoming.length}>
        {upcoming.length === 0 ? (
          <li className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No upcoming follow-ups. Select "Add reminder" to create one.
          </li>
        ) : (
          upcoming.map((r) => (
            <ReminderRow key={r.id} reminder={r} onToggle={handleToggle} onDelete={handleDelete} />
          ))
        )}
      </Section>

      {completed.length > 0 && (
        <Section title="Completed" count={completed.length}>
          {completed.map((r) => (
            <ReminderRow key={r.id} reminder={r} onToggle={handleToggle} onDelete={handleDelete} />
          ))}
        </Section>
      )}
    </div>
  )
}