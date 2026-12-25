import { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import TextField from '../components/TextField'
import PasswordField from '../components/PasswordField'
import RecoveryCodeCard from '../components/RecoveryCodeCard'
import { isStrongPassword, isValidPersonName } from '../utils/validation'

function Message({ message }) {
  if (!message) return null
  const style =
    message.type === 'success'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-rose-50 text-rose-700'
  return (
    <p role="alert" className={`rounded-lg px-3.5 py-2.5 text-sm ${style}`}>
      {message.text}
    </p>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-semibold text-navy-900">{title}</h2>
      <p className="mt-1 mb-5 text-sm text-slate-500">{subtitle}</p>
      {children}
    </section>
  )
}

const submitClass =
  'rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60'

function errorText(err, fallback) {
  return (
    err.response?.data?.message ||
    (err.response ? fallback : 'Cannot reach the server. Check that the backend is running.')
  )
}

export default function Settings() {
  const { user, updateUser } = useAuth()

  const [profile, setProfile] = useState({
    name: user.name || '',
    preferredLocation: user.preferredLocation || '',
    preferredRoles: user.preferredRoles || '',
  })
  const [profileErrors, setProfileErrors] = useState({})
  const [profileMessage, setProfileMessage] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordMessage, setPasswordMessage] = useState(null)
  const [savingPassword, setSavingPassword] = useState(false)

  // Load the latest profile details (preferred location and roles)
  useEffect(() => {
    let cancelled = false
    api
      .get('/auth/me')
      .then(({ data }) => {
        if (cancelled) return
        setProfile({
          name: data.name || '',
          preferredLocation: data.preferredLocation || '',
          preferredRoles: data.preferredRoles || '',
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const handleProfileChange = (e) =>
    setProfile({ ...profile, [e.target.name]: e.target.value })

  const handlePasswordChange = (e) =>
    setPasswords({ ...passwords, [e.target.name]: e.target.value })

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileMessage(null)

    const newErrors = {}
    if (profile.name.trim().length < 2) newErrors.name = 'Enter your full name.'
    else if (!isValidPersonName(profile.name)) newErrors.name = 'Name can contain only letters and spaces.'
    setProfileErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSavingProfile(true)
    try {
      const { data } = await api.put('/auth/profile', profile)
      updateUser(data.user)
      setProfileMessage({ type: 'success', text: 'Profile saved.' })
    } catch (err) {
      setProfileMessage({ type: 'error', text: errorText(err, 'Could not save your profile. Please try again.') })
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage(null)

    const newErrors = {}
    if (!passwords.currentPassword) newErrors.currentPassword = 'Enter your current password.'
    if (!isStrongPassword(passwords.newPassword)) {
      newErrors.newPassword = 'Make your password stronger. Check every rule below.'
    } else if (passwords.newPassword === passwords.currentPassword) {
      newErrors.newPassword = 'New password must be different from your current password.'
    }
    if (passwords.confirmPassword !== passwords.newPassword) newErrors.confirmPassword = 'Passwords do not match.'
    setPasswordErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSavingPassword(true)
    try {
      await api.put('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordMessage({ type: 'success', text: 'Password changed successfully.' })
    } catch (err) {
      setPasswordMessage({ type: 'error', text: errorText(err, 'Could not change your password. Please try again.') })
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">Profile & Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your account details and password.</p>
      </div>

      <Card title="Profile" subtitle="Your details and the jobs you are looking for.">
        <form onSubmit={saveProfile} noValidate className="space-y-5">
          <Message message={profileMessage} />
          <TextField
            label="Full name"
            name="name"
            value={profile.name}
            onChange={handleProfileChange}
            error={profileErrors.name}
          />
          <div>
            <TextField label="Email" name="email" value={user.email} disabled readOnly />
            <p className="mt-1 text-xs text-slate-500">Your email cannot be changed.</p>
          </div>
          <TextField
            label="Preferred job locations"
            name="preferredLocation"
            placeholder="Coimbatore, Chennai, Bangalore, Remote"
            value={profile.preferredLocation}
            onChange={handleProfileChange}
          />
          <TextField
            label="Preferred job roles"
            name="preferredRoles"
            placeholder="Frontend Developer, Full Stack Developer"
            value={profile.preferredRoles}
            onChange={handleProfileChange}
          />
          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className={submitClass}>
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </Card>

      <Card title="Change password" subtitle="Use a strong password that you do not use anywhere else.">
        <form onSubmit={savePassword} noValidate className="space-y-5">
          <Message message={passwordMessage} />
          <PasswordField
            label="Current password"
            name="currentPassword"
            autoComplete="current-password"
            value={passwords.currentPassword}
            onChange={handlePasswordChange}
            error={passwordErrors.currentPassword}
          />
          <PasswordField
            label="New password"
            name="newPassword"
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={handlePasswordChange}
            error={passwordErrors.newPassword}
            showRules
          />
          <PasswordField
            label="Confirm new password"
            name="confirmPassword"
            autoComplete="new-password"
            value={passwords.confirmPassword}
            onChange={handlePasswordChange}
            error={passwordErrors.confirmPassword}
          />
          <div className="flex justify-end">
            <button type="submit" disabled={savingPassword} className={submitClass}>
              {savingPassword ? 'Changing...' : 'Change password'}
            </button>
          </div>
        </form>
      </Card>

      <RecoveryCodeCard />
    </div>
  )
}