import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2, Plus } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { SafetyBadges } from '../components/ShieldBadges'
import { useApplications } from '../context/ApplicationsContext'

const statuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export default function Applications() {
  const {
    applications: items,
    loading,
    error,
    updateApplicationStatus,
    removeApplication,
  } = useApplications()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  const [actionError, setActionError] = useState('')

  // 1. search, 2. filter, 3. sort
  const visible = items
    .filter((a) => a.company.toLowerCase().includes(search.toLowerCase()))
    .filter((a) => statusFilter === 'All' || a.status === statusFilter)
    .sort((a, b) =>
      sortOrder === 'newest'
        ? new Date(b.appliedDate) - new Date(a.appliedDate)
        : new Date(a.appliedDate) - new Date(b.appliedDate)
    )

  const updateStatus = async (id, newStatus) => {
    setActionError('')
    try {
      await updateApplicationStatus(id, newStatus)
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not update the status. Please try again.')
    }
  }

  const deleteApplication = async (id, company) => {
    if (!window.confirm(`Delete your application to ${company}?`)) return
    setActionError('')
    try {
      await removeApplication(id)
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not delete the application. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy-900">My Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            {visible.length} of {items.length} applications
          </p>
        </div>
        <Link
          to="/applications/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500"
        >
          <Plus size={16} /> Add application
        </Link>
      </div>

      {(error || actionError) && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error || actionError}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={16} className="absolute top-3 left-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="All">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
            <div>
        <SafetyBadges applications={visible} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Applied</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Update</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-medium text-navy-900">{a.company}</td>
                <td className="px-4 py-3 text-slate-600">{a.role}</td>
                <td className="px-4 py-3 text-slate-600">{a.location}</td>
                <td className="px-4 py-3 text-slate-600">{a.source}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500">{formatDate(a.appliedDate)}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3">
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a.id, e.target.value)}
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => deleteApplication(a.id, a.company)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${a.company}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading && (
          <p className="px-4 py-10 text-center text-sm text-slate-500">Loading your applications...</p>
        )}

        {!loading && items.length === 0 && !error && (
          <p className="px-4 py-10 text-center text-sm text-slate-500">
            No applications yet. Select "Add application" to save your first one.
          </p>
        )}

        {!loading && items.length > 0 && visible.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-slate-500">
            No applications match your search. Try a different name or status.
          </p>
        )}
      </div>
    </div>
  )
}