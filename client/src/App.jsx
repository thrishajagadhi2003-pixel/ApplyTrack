import { Routes, Route } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import Applications from './pages/Applications'
import AddApplication from './pages/AddApplication'
import Interviews from './pages/Interviews'
import Reminders from './pages/Reminders'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import ShieldCheck from './pages/ShieldCheck'
import Alerts from './pages/Alerts'
import ShieldVerify from './pages/ShieldVerify'
import { ShieldLayout, CallLog, Timeline, SafetyCentre } from './pages/ShieldPages'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/applications/new" element={<AddApplication />} />
          <Route path="/interviews" element={<Interviews />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/shield" element={<ShieldLayout />}>
            <Route index element={<ShieldCheck />} />
            <Route path="calls" element={<CallLog />} />
            <Route path="timeline" element={<Timeline />} />
            <Route path="verify" element={<ShieldVerify />} />
            <Route path="safety" element={<SafetyCentre />} />
          </Route>
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  )
}