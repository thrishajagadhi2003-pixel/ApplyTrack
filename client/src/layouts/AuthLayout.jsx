import { Target } from 'lucide-react'
import ServerWakeNotice from '../components/ServerWakeNotice'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <Target size={20} />
          </span>
          <span className="text-lg font-semibold">ApplyTrack</span>
        </div>
        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-snug">
            Every application, interview and follow-up in one place.
          </h2>
          <p className="mt-4 max-w-md text-slate-300">
            Stop losing track of where you applied. See your whole job search at a glance.
          </p>
        </div>
        <p className="text-sm text-slate-400">Built for students and freshers</p>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <ServerWakeNotice />
          <h1 className="text-2xl font-semibold text-navy-900">{title}</h1>
          <p className="mt-1 mb-8 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}