import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'
import RecoveryCodeBox from '../components/RecoveryCodeBox'
import { useAuth } from '../context/AuthContext'
import { isStrongPassword, isValidPersonName } from '../utils/validation'

export default function Register() {
  const { user, register, startSession } = useAuth()
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState(null)
  const [saved, setSaved] = useState(false)

  if (user) return <Navigate to="/" replace />

  // Step 2: the account exists. Show the recovery code before logging in.
  if (created) {
    return (
      <AuthLayout
        title="Save your recovery code"
        subtitle="Your account is ready. One last step before you continue."
      >
        <div className="space-y-5">
          <p className="text-sm text-slate-600">
            If you ever forget your password, this code is the only way to get back into your
            account. We cannot send you a reset email.
          </p>

          <RecoveryCodeBox code={created.recoveryCode} email={created.user.email} />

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
            I have saved my recovery code
          </label>

          <button
            type="button"
            disabled={!saved}
            onClick={() => startSession(created)}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue to dashboard
          </button>
        </div>
      </AuthLayout>
    )
  }

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const newErrors = {}
    if (form.name.trim().length < 2) newErrors.name = 'Enter your full name.'
    else if (!isValidPersonName(form.name)) newErrors.name = 'Name can contain only letters and spaces.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email address.'
    if (!isStrongPassword(form.password)) newErrors.password = 'Make your password stronger. Check every rule below.'
    if (form.confirmPassword !== form.password) newErrors.confirmPassword = 'Passwords do not match.'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setLoading(true)
    try {
      const data = await register(form.name.trim(), form.email, form.password)
      setCreated(data)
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
    <AuthLayout title="Create your account" subtitle="Start tracking your job search in minutes.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {serverError}
          </p>
        )}
        <TextField
          label="Full name"
          name="name"
          placeholder="Your name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          placeholder="Create a strong password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          showRules
        />
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          placeholder="Re-enter your password"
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
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}