import { useEffect, useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'

// "2026-12-15" -> "15/12/2026"
function isoToDisplay(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

// "15/12/2026" -> "2026-12-15" (empty text when it is not a real date)
function displayToIso(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return ''
  const [, day, month, year] = match
  const iso = `${year}-${month}-${day}`
  const date = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return ''
  return iso
}

// Add the slashes while typing: 15122026 -> 15/12/2026
function maskInput(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

function dayFromToday(offset) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// "past" = a date that already happened (applied date)
// "future" = today or later (interview date, follow-up due date)
function limitsFor(range) {
  if (range === 'past') return { min: dayFromToday(-365), max: dayFromToday(0) }
  if (range === 'future') return { min: dayFromToday(0), max: dayFromToday(365) }
  return {}
}

const rangeMessages = {
  past: { before: 'Date cannot be more than a year ago.', after: 'Date cannot be in the future.' },
  future: { before: 'Date cannot be in the past.', after: 'Date must be within the next year.' },
}

export default function DateField({ name, value, onChange, range, error }) {
  const [text, setText] = useState(() => isoToDisplay(value))
  const [localError, setLocalError] = useState('')
  const pickerRef = useRef(null)
  const lastEmitted = useRef(value)

  const { min, max } = limitsFor(range)

  // The form always receives a "yyyy-mm-dd" value, or '' when the date is not valid yet
  const emit = (next) => {
    lastEmitted.current = next
    onChange({ target: { name, value: next } })
  }

  // If the form changes the value from outside (for example a restored draft), show it
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value
      setText(isoToDisplay(value))
      setLocalError('')
    }
  }, [value])

  const handleType = (e) => {
    const masked = maskInput(e.target.value)
    setText(masked)

    if (masked.length < 10) {
      setLocalError('')
      emit('')
      return
    }

    const iso = displayToIso(masked)
    if (!iso) {
      setLocalError('Enter a real date as dd/mm/yyyy.')
      emit('')
      return
    }

    if (min && iso < min) {
      setLocalError(rangeMessages[range].before)
      emit('')
      return
    }
    if (max && iso > max) {
      setLocalError(rangeMessages[range].after)
      emit('')
      return
    }

    setLocalError('')
    emit(iso)
  }

  const handlePick = (e) => {
    const iso = e.target.value
    setText(isoToDisplay(iso))
    setLocalError('')
    emit(iso)
  }

  const openPicker = () => {
    const picker = pickerRef.current
    if (!picker) return
    try {
      if (typeof picker.showPicker === 'function') picker.showPicker()
      else picker.focus()
    } catch {
      picker.focus()
    }
  }

  const message = localError || error

  return (
    <div>
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          name={name}
          value={text}
          onChange={handleType}
          placeholder="dd/mm/yyyy"
          maxLength={10}
          aria-invalid={Boolean(message)}
          className={`w-full rounded-lg border bg-white py-2.5 pr-11 pl-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 ${
            message ? 'border-rose-400' : 'border-slate-300'
          }`}
        />
        <button
          type="button"
          onClick={openPicker}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
          aria-label="Open calendar"
        >
          <CalendarDays size={18} />
        </button>
        {/* Hidden calendar. The visible text box above is what the user sees. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={value || ''}
          min={min}
          max={max}
          onChange={handlePick}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      </div>
      {message && <p className="mt-1 text-xs text-rose-600">{message}</p>}
    </div>
  )
}