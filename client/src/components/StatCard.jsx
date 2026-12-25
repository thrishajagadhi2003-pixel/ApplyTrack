export default function StatCard({ label, value, tone }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <span className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${tone}`}>{label}</span>
      <p className="mt-3 text-3xl font-semibold text-navy-900">{value}</p>
    </div>
  )
}
