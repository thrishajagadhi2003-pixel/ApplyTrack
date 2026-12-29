import { createContext, useContext, useState } from 'react'
import api, { pingServer } from '../services/api'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    if (!localStorage.getItem('token')) return null
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const startSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const login = async (email, password) => {
    await pingServer() // wait here if the free server is still waking up
    const { data } = await api.post('/auth/login', { email, password })
    startSession(data)
  }

  // Creates the account but does not log in yet. The page shows the recovery code first,
  // then calls startSession.
  const register = async (name, email, password) => {
    await pingServer()
    const { data } = await api.post('/auth/register', { name, email, password })
    return data
  }

  // Used by the Settings page after the profile is saved
  const updateUser = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, startSession, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}