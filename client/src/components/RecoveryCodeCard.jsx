import { useEffect, useState } from 'react'
import api from '../services/api'
import PasswordField from './PasswordField'
import RecoveryCodeBox from './RecoveryCodeBox'
import { useAuth } from '../context/AuthContext'

export default function RecoveryCodeCard() {
  const { user } = useAuth()
  const [hasCode, setHasCode] = useState(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [newCode, setNewCode] = useState('')

  // Does this account already have a recovery code?
  useEffect(() => {
    let cancelled = false
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (!cancelled) setHasCode(Boolean(data.hasRecoveryCode))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!currentPassword) {
      setError('Enter your current password.')
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post('/auth/recovery-code', { currentPassword })
      setNewCode(data.recoveryCode)
      setHasCode(true)
      setCurrentPassword('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Cannot reach the server. Check that the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-semibold text-navy-900">Recovery code</h2>
      <p className="mt-1 mb-5 text-sm text-slate-500">
        If you forget your password, this code is the only way to get back into your account.
      </p>

      {hasCode === false && !newCode && (
        <p className="mb-5 rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm text-amber-700">
          Your account does not have a recovery code yet. Create one now, so you can reset your
          password if you forget it.
        </p>
      )}

      {hasCode === true && !newCode && (
        <p className="mb-5 text-sm text-slate-600">
          Your account has a recovery code. If you lost it, create a new one. The old code will stop working.
        </p>
      )}

      {newCode ? (
        <div className="space-y-5">
          <RecoveryCodeBox code={newCode} email={user.email} />
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Save it in your Notes app or a password manager, or take a screenshot.</li>
            <li>It is shown only once. Any older code no longer works.</li>
          </ul>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setNewCode('')}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              I have saved it
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}
          <PasswordField
            label="Current password"
            name="recoveryCurrentPassword"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading ? 'Creating...' : hasCode ? 'Create new recovery code' : 'Create recovery code'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}