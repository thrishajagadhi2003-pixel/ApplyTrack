const styles = {
  Applied: 'bg-blue-50 text-blue-700',
  Shortlisted: 'bg-amber-50 text-amber-700',
  Interview: 'bg-brand-50 text-brand-600',
  Selected: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  )
}
