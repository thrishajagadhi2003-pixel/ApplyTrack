import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

const ApplicationsContext = createContext(null)

export function ApplicationsProvider({ children }) {
  const { user, logout } = useAuth()

  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const userId = user?.id

  // Load this user's data from the backend after login
  useEffect(() => {
    if (!userId) {
      setApplications([])
      setInterviews([])
      setReminders([])
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      api.get('/applications'),
      api.get('/interviews'),
      api.get('/reminders'),
    ])
      .then(([applicationsResponse, interviewsResponse, remindersResponse]) => {
        if (cancelled) return
        setApplications(applicationsResponse.data)
        setInterviews(interviewsResponse.data)
        setReminders(remindersResponse.data)
      })
      .catch((err) => {
        if (cancelled) return
        if (err.response?.status === 401) {
          logout()
          return
        }
        setError('Could not load your data. Check that the backend is running.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  // Applications
  const addApplication = async (application) => {
    const { data } = await api.post('/applications', application)
    setApplications((current) => [data, ...current])
  }

  const updateApplicationStatus = async (id, status) => {
    const { data } = await api.put(`/applications/${id}`, { status })
    setApplications((current) => current.map((a) => (a.id === id ? data : a)))
  }

  const removeApplication = async (id) => {
    await api.delete(`/applications/${id}`)
    setApplications((current) => current.filter((a) => a.id !== id))
  }

  // Interviews
  const addInterview = async (interview) => {
    const { data } = await api.post('/interviews', interview)
    setInterviews((current) => [data, ...current])
  }

  const deleteInterview = async (id) => {
    await api.delete(`/interviews/${id}`)
    setInterviews((current) => current.filter((i) => i.id !== id))
  }

  const toggleChecklistItem = async (interviewId, index) => {
    const interview = interviews.find((i) => i.id === interviewId)
    if (!interview) return

    const checklist = interview.checklist.map((item, idx) =>
      idx === index ? { ...item, done: !item.done } : item
    )
    const { data } = await api.put(`/interviews/${interviewId}`, { checklist })
    setInterviews((current) => current.map((i) => (i.id === interviewId ? data : i)))
  }

  // Reminders
  const addReminder = async (reminder) => {
    const { data } = await api.post('/reminders', reminder)
    setReminders((current) => [data, ...current])
  }

  const toggleReminder = async (id) => {
    const reminder = reminders.find((r) => r.id === id)
    if (!reminder) return

    const { data } = await api.put(`/reminders/${id}`, { isCompleted: !reminder.isCompleted })
    setReminders((current) => current.map((r) => (r.id === id ? data : r)))
  }

  const deleteReminder = async (id) => {
    await api.delete(`/reminders/${id}`)
    setReminders((current) => current.filter((r) => r.id !== id))
  }

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        loading,
        error,
        addApplication,
        updateApplicationStatus,
        removeApplication,
        interviews,
        addInterview,
        deleteInterview,
        toggleChecklistItem,
        reminders,
        addReminder,
        toggleReminder,
        deleteReminder,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  )
}

export function useApplications() {
  return useContext(ApplicationsContext)
}