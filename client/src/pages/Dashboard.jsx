import { Link } from 'react-router-dom'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts'
import StatCard from '../components/StatCard'
import { RiskSummary } from '../components/ShieldBadges'
import StatusBadge from '../components/StatusBadge'
import { useApplications } from '../context/ApplicationsContext'
import { useAuth } from '../context/AuthContext'

const statusColors = {
  Applied: '#3b82f6',
  Shortlisted: '#f59e0b',
  Interview: '#6f63f0',
  Selected: '#10b981',
  Rejected: '#f43f5e',
}

const statCardTones = {
  Total: 'bg-brand-50 text-brand-600',
  Applied: 'bg-blue-50 text-blue-600',
  Shortlisted: 'bg-amber-50 text-amber-600',
  Interview: 'bg-sky-50 text-sky-600',
  Selected: 'bg-emerald-50 text-emerald-600',
  Rejected: 'bg-rose-50 text-rose-600',
}

function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function daysFromToday(iso) {
  return Math.round((new Date(iso) - new Date(todayISO())) / 86400000)
}

function formatShortDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
}

function formatWhen(date, time) {
  return new Date(`${date}T${time}`).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function Panel({ title, linkTo, linkLabel, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-navy-900">{title}</h2>
        {linkTo && (
          <Link to={linkTo} className="text-sm font-medium text-brand-600 hover:underline">
            {linkLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function EmptyText({ children }) {
  return <p className="py-4 text-center text-sm text-slate-500">{children}</p>
}

export default function Dashboard() {
  const { applications, interviews, reminders } = useApplications()
  const { user } = useAuth()

  // Stat cards
  const countByStatus = (status) => applications.filter((a) => a.status === status).length
  const stats = [
    { label: 'Total applications', value: applications.length, tone: statCardTones.Total },
    { label: 'Applied', value: countByStatus('Applied'), tone: statCardTones.Applied },
    { label: 'Shortlisted', value: countByStatus('Shortlisted'), tone: statCardTones.Shortlisted },
    { label: 'Interviews', value: countByStatus('Interview'), tone: statCardTones.Interview },
    { label: 'Selected', value: countByStatus('Selected'), tone: statCardTones.Selected },
    { label: 'Rejected', value: countByStatus('Rejected'), tone: statCardTones.Rejected },
  ]

  // Bar chart: applications in the last 6 months
  const now = new Date()
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    return {
      month: d.toLocaleString('en-IN', { month: 'short' }),
      applications: applications.filter((a) => a.appliedDate.slice(0, 7) === key).length,
    }
  })

  // Pie chart: status split
  const statusBreakdown = Object.keys(statusColors)
    .map((name) => ({ name, value: countByStatus(name), color: statusColors[name] }))
    .filter((s) => s.value > 0)

  // Lists
  const recent = [...applications]
    .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
    .slice(0, 4)

  const upcomingInterviews = interviews
    .filter((i) => new Date(`${i.date}T${i.time}`) >= now)
    .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
    .slice(0, 3)

  const pendingFollowUps = reminders
    .filter((r) => !r.isCompleted)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">Welcome back, {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-500">Here is where your job search stands today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
            <RiskSummary />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Applications per month">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: '#f0eefe' }} />
                  <Bar dataKey="applications" fill="#5b4fe0" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel title="Status split">
          {statusBreakdown.length === 0 ? (
            <EmptyText>Add an application to see your status split.</EmptyText>
          ) : (
            <>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={2}>
                      {statusBreakdown.map((s) => <Cell key={s.name} fill={s.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {statusBreakdown.map((s) => (
                  <li key={s.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-medium text-navy-900">{s.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Recent applications" linkTo="/applications" linkLabel="View all">
            {recent.length === 0 ? (
              <EmptyText>No applications yet. Select "New application" to add your first one.</EmptyText>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="pb-2 font-medium">Company</th>
                      <th className="pb-2 font-medium">Role</th>
                      <th className="pb-2 font-medium">Status</th>
                      <th className="pb-2 font-medium">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recent.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 font-medium text-navy-900">{r.company}</td>
                        <td className="py-3 text-slate-600">{r.role}</td>
                        <td className="py-3"><StatusBadge status={r.status} /></td>
                        <td className="py-3 text-slate-500">{formatShortDate(r.appliedDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Upcoming interviews" linkTo="/interviews" linkLabel="View all">
            {upcomingInterviews.length === 0 ? (
              <EmptyText>No upcoming interviews.</EmptyText>
            ) : (
              <ul className="space-y-3">
                {upcomingInterviews.map((i) => (
                  <li key={i.id} className="rounded-lg bg-brand-50 p-3">
                    <p className="font-medium text-navy-900">{i.company} · {i.round}</p>
                    <p className="text-sm text-slate-600">{formatWhen(i.date, i.time)} · {i.mode}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Pending follow-ups" linkTo="/reminders" linkLabel="View all">
            {pendingFollowUps.length === 0 ? (
              <EmptyText>No pending follow-ups.</EmptyText>
            ) : (
              <ul className="space-y-3">
                {pendingFollowUps.map((f) => {
                  const diff = daysFromToday(f.dueDate)
                  const overdue = diff < 0
                  const label = overdue
                    ? `Overdue · ${formatShortDate(f.dueDate)}`
                    : diff === 0
                      ? 'Due today'
                      : formatShortDate(f.dueDate)
                  return (
                    <li key={f.id} className="flex items-start justify-between gap-3 text-sm">
                      <span className="text-slate-700">{f.title}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                          overdue ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {label}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}