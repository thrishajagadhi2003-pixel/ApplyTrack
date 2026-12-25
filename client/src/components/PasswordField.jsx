import { useState } from 'react'
import { Eye, EyeOff, Check, X } from 'lucide-react'
import { passwordRules } from '../utils/validation'

export default function PasswordField({ label, error, showRules = false, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const value = inputProps.value || ''

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <input
          {...inputProps}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-lg border bg-white py-2.5 pr-11 pl-3.5 text-sm text-slate-800 outline-none transition focus:ring-2 focus:ring-brand-500 ${
            error ? 'border-rose-400' : 'border-slate-300'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}

      {showRules && (
        <ul className="mt-2 space-y-1" aria-label="Password rules">
          {passwordRules.map((rule) => {
            const passed = rule.test(value)
            return (
              <li
                key={rule.id}
                className={`flex items-center gap-2 text-xs ${
                  passed ? 'text-emerald-600' : 'text-slate-500'
                }`}
              >
                {passed ? <Check size={14} /> : <X size={14} />}
                {rule.label}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}