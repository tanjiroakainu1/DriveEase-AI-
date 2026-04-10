import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { ui } from '../lib/ui'

export function ChangePasswordForm() {
  const { changePassword } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'err', text: 'New password and confirmation do not match.' })
      return
    }
    const result = changePassword(currentPassword, newPassword)
    if (!result.ok) {
      setMessage({ type: 'err', text: result.message })
      return
    }
    setMessage({ type: 'ok', text: 'Password updated. Use it the next time you sign in.' })
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message ? (
        <p
          role={message.type === 'err' ? 'alert' : 'status'}
          className={message.type === 'ok' ? ui.alertSuccess : ui.alertError}
        >
          {message.text}
        </p>
      ) : null}
      <div>
        <label htmlFor="pw-current" className={ui.formLabel}>
          Current password
        </label>
        <input
          id="pw-current"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
          className={ui.formInput}
        />
      </div>
      <div>
        <label htmlFor="pw-new" className={ui.formLabel}>
          New password
        </label>
        <input
          id="pw-new"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={6}
          className={ui.formInput}
        />
        <p className="mt-1 text-xs text-zinc-500">At least 6 characters.</p>
      </div>
      <div>
        <label htmlFor="pw-confirm" className={ui.formLabel}>
          Confirm new password
        </label>
        <input
          id="pw-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={6}
          className={ui.formInput}
        />
      </div>
      <button type="submit" className={ui.btnPrimary}>
        Update password
      </button>
    </form>
  )
}
