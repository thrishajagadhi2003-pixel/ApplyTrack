import { useState } from 'react'
import { Copy, Download, Check } from 'lucide-react'

export default function RecoveryCodeBox({ code, email }) {
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard can be blocked. The code can still be selected and copied by hand.
    }
  }

  const downloadCode = () => {
    const lines = [
      'ApplyTrack recovery code',
      '',
      email ? `Account: ${email}` : null,
      `Recovery code: ${code}`,
      '',
      'Keep this file somewhere safe. Anyone with this code and your email can reset your password.',
    ].filter((line) => line !== null)

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'applytrack-recovery-code.txt'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const buttonClass =
    'inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'

  return (
    <div className="rounded-xl border border-brand-500/30 bg-brand-50 p-4">
      <p className="text-center font-mono text-xl font-semibold tracking-wider break-all text-navy-900 select-all sm:text-2xl">
        {code}
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={copyCode} className={buttonClass}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <button type="button" onClick={downloadCode} className={buttonClass}>
          <Download size={16} />
          Download
        </button>
      </div>
    </div>
  )
}