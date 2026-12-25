import { useApplications } from '../context/ApplicationsContext'

function Metric({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-navy-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

function percent(part, whole) {
  if (whole === 0) return 0
  return Math.round((part / whole) * 100)
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export default function Analytics() {
  const { applications, interviews } = useApplications()
  const total = applications.length

  if (total === 0) {
    return (
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold text-navy-900">Analytics</h1>
        <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No data yet. Add your first application to see your job search insights.
        </p>
      </div>
    )
  }

  // Which applications reached the interview stage
  const interviewCompanies = new Set(interviews.map((i) => i.company.trim().toLowerCase()))
  const reachedInterview = (a) =>
    a.status === 'Interview' ||
    a.status === 'Selected' ||
    interviewCompanies.has(a.company.trim().toLowerCase())

  const interviewCount = applications.filter(reachedInterview).length
  const selectedCount = applications.filter((a) => a.status === 'Selected').length

  // Monthly growth: this month vs last month
  const now = new Date()
  const thisKey = monthKey(now)
  const lastKey = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1))
  const thisMonth = applications.filter((a) => a.appliedDate.slice(0, 7) === thisKey).length
  const lastMonth = applications.filter((a) => a.appliedDate.slice(0, 7) === lastKey).length

  let growthValue
  if (lastMonth === 0) {
    growthValue = thisMonth === 0 ? '0%' : 'New'
  } else {
    const change = Math.round(((thisMonth - lastMonth) / lastMonth) * 100)
    growthValue = `${change > 0 ? '+' : ''}${change}%`
  }

  // Most applied role
  const roleCounts = {}
  applications.forEach((a) => {
    const key = a.role.trim().toLowerCase()
    if (!roleCounts[key]) roleCounts[key] = { name: a.role.trim(), count: 0 }
    roleCounts[key].count += 1
  })
  const topRole = Object.values(roleCounts).sort((a, b) => b.count - a.count)[0]

  // Source performance
  const sourceMap = {}
  applications.forEach((a) => {
    const source = a.source || 'Other'
    if (!sourceMap[source]) sourceMap[source] = { source, applied: 0, interviews: 0, selected: 0 }
    sourceMap[source].applied += 1
    if (reachedInterview(a)) sourceMap[source].interviews += 1
    if (a.status === 'Selected') sourceMap[source].selected += 1
  })
  const sources = Object.values(sourceMap).sort((a, b) => b.applied - a.applied)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">See what is working in your job search.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Metric label="Total applications" value={total} />
        <Metric
          label="Monthly growth"
          value={growthValue}
          hint={`${thisMonth} this month, ${lastMonth} last month`}
        />
        <Metric
          label="Interview conversion rate"
          value={`${percent(interviewCount, total)}%`}
          hint={`${interviewCount} of ${total} applications reached an interview`}
        />
        <Metric
          label="Selection rate"
          value={`${percent(selectedCount, total)}%`}
          hint={`${selectedCount} of ${total} applications selected`}
        />
        <Metric
          label="Most applied role"
          value={topRole.name}
          hint={`${topRole.count} ${topRole.count === 1 ? 'application' : 'applications'}`}
        />
        <Metric
          label="Best source"
          value={
            [...sources].sort(
              (a, b) => percent(b.interviews, b.applied) - percent(a.interviews, a.applied)
            )[0].source
          }
          hint="Highest interview conversion"
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-base font-semibold text-navy-900">Source performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Source</th>
                <th className="pb-2 font-medium">Applied</th>
                <th className="pb-2 font-medium">Interviews</th>
                <th className="pb-2 font-medium">Selected</th>
                <th className="pb-2 font-medium">Interview rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sources.map((s) => {
                const rate = percent(s.interviews, s.applied)
                return (
                  <tr key={s.source}>
                    <td className="py-3 font-medium text-navy-900">{s.source}</td>
                    <td className="py-3 text-slate-600">{s.applied}</td>
                    <td className="py-3 text-slate-600">{s.interviews}</td>
                    <td className="py-3 text-slate-600">{s.selected}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-32 rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-brand-600" style={{ width: `${rate}%` }} />
                        </div>
                        <span className="text-slate-600">{rate}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}