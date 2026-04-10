import { PageHeader } from '../../components/PageHeader'
import { ChangePasswordForm } from '../../components/ChangePasswordForm'
import { ADMIN_EMAIL } from '../../auth/constants'
import { useAuth } from '../../auth/AuthContext'
import { ui } from '../../lib/ui'

export function AdminProfilePage() {
  const { user } = useAuth()

  if (!user || user.role !== 'admin') return null

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Admin profile"
        description="Operations account for this browser session. Email is fixed; you can change your password below."
      />

      <div className={`max-w-xl space-y-8 ${ui.section}`}>
        <div className="rounded-2xl border border-zinc-200/90 bg-white/95 p-6 shadow-sm ring-1 ring-zinc-900/[0.04]">
          <h2 className="text-sm font-semibold text-zinc-900">Account details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Name</dt>
              <dd className="mt-0.5 text-zinc-900">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Email</dt>
              <dd className="mt-0.5 font-mono text-sm text-zinc-800">{ADMIN_EMAIL}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Role</dt>
              <dd className="mt-0.5 text-zinc-900">Administrator</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-zinc-500">
            The admin email is shared with the demo quick sign-in. Password is stored only in this
            browser (localStorage).
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/90 bg-white/95 p-6 shadow-sm ring-1 ring-zinc-900/[0.04]">
          <h2 className="text-sm font-semibold text-zinc-900">Change password</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Enter your current password, then choose a new one (minimum 6 characters).
          </p>
          <div className="mt-6">
            <ChangePasswordForm />
          </div>
        </div>
      </div>
    </div>
  )
}
