import { useEffect, useState } from 'react'
import { pingServer } from '../services/api'

// Wakes the sleeping free server as soon as the page opens.
// The message appears only if the server takes more than a moment to answer.
export default function ServerWakeNotice() {
  const [waking, setWaking] = useState(false)

  useEffect(() => {
    let active = true
    const showTimer = setTimeout(() => {
      if (active) setWaking(true)
    }, 2500)

    pingServer().finally(() => {
      clearTimeout(showTimer)
      if (active) setWaking(false)
    })

    return () => {
      active = false
      clearTimeout(showTimer)
    }
  }, [])

  if (!waking) return null

  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-lg bg-amber-50 px-3.5 py-3 text-sm text-amber-800"
    >
      <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      <p>
        The server is waking up. It runs on a free plan and sleeps when nobody uses it, so this can
        take up to a minute. If you click Log in now, it will wait for the server.
      </p>
    </div>
  )
}