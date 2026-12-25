import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'
import RecoveryCodeBox from '../components/RecoveryCodeBox'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { isStrongPassword } from '../utils/validation'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [form, setForm] = useState({
    email: '', recoveryCode: '', newPassword: '', confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState(false)

  if (user) return <Navigate to="/" replace />

  // Step 2: the password is changed. Show the new recovery code.
  if (result) {
    return (
      <AuthLayout
        title="Password reset"
        subtitle="Your password is changed. Save your new recovery code."
      >
        <div className="space-y-5">
          <p className="text-sm text-slate-600">
            Your old recovery code no longer works. Use this new code if you forget your password again.
          </p>

          <RecoveryCodeBox code={result.recoveryCode} email={form.email.trim()} />

          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>Save it in your Notes app or a password manager, or take a screenshot.</li>
            <li>It is shown only once. We cannot show it again.</li>
          </ul>

          <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={saved}
              onChange={(e) => setSaved(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-600"
            />
            I have saved my new recovery code
          </label>

          <button
            type="button"
            disabled={!saved}
            onClick={() => navigate('/login')}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Go to log in
          </button>
        </div>
      </AuthLayout>
    )
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: name === 'recoveryCode' ? value.toUpperCase() : value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const newErrors = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) newErrors.email = 'Enter a valid email address.'
    if (form.recoveryCode.replace(/[^A-Z0-9]/gi, '').length !== 16) {
      newErrors.recoveryCode = 'Enter the 16-character recovery code you saved.'
    }
    if (!isStrongPassword(form.newPassword)) newErrors.newPassword = 'Make your password stronger. Check every rule below.'
    if (form.confirmPassword !== form.newPassword) newErrors.confirmPassword = 'Passwords do not match.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setLoading(true)
    try {
      const { data } = await api.post('/auth/reset-with-code', {
        email: form.email.trim(),
        recoveryCode: form.recoveryCode,
        newPassword: form.newPassword,
      })
      setResult(data)
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          'Cannot reach the server. Check that the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the recovery code you saved when you created your account."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {serverError}
          </p>
        )}
        <TextField
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <div>
          <TextField
            label="Recovery code"
            name="recoveryCode"
            placeholder="XXXX-XXXX-XXXX-XXXX"
            autoComplete="off"
            value={form.recoveryCode}
            onChange={handleChange}
            error={errors.recoveryCode}
          />
          <p className="mt-1 text-xs text-slate-500">
            Without this code the password cannot be reset. If you are still logged in on another
            device, you can create a new code in Settings.
          </p>
        </div>
        <PasswordField
          label="New password"
          name="newPassword"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          showRules
        />
        <PasswordField
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {loading ? 'Resetting...' : 'Reset password'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Remembered it?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:underline">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  )
}