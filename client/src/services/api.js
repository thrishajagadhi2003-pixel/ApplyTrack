import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

// Attach the login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// The free backend sleeps when nobody uses it. This keeps asking until it answers
// (about a minute at most) and returns true once the server is awake.
export async function pingServer(attempts = 12) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      await api.get('/health', { timeout: 20000 })
      return true
    } catch {
      await wait(5000)
    }
  }
  return false
}

export default api