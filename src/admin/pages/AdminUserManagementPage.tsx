import { useCallback, useState } from 'react'
import { Modal } from '../../components/Modal'
import { PageHeader } from '../../components/PageHeader'
import { useAuth } from '../../auth/AuthContext'
import {
  deleteCustomer,
  insertCustomer,
  readCustomers,
  updateCustomer,
} from '../../auth/storage'
import type { RegisteredCustomer } from '../../auth/types'
import { ui } from '../../lib/ui'

type DialogState =
  | { mode: 'closed' }
  | { mode: 'add' }
  | { mode: 'edit'; customer: RegisteredCustomer }

const emptyAddForm = { name: '', email: '', password: '' }

function formatAddedAt(iso?: string): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return '—'
  }
}

export function AdminUserManagementPage() {
  const { refreshCustomerSessionAfterAdminEdit, forceLogoutIfCustomerEmail } = useAuth()
  const [, bumpList] = useState(0)
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' })
  const [addForm, setAddForm] = useState(emptyAddForm)
  const [editForm, setEditForm] = useState({ name: '', email: '', newPassword: '' })
  const [formError, setFormError] = useState<string | null>(null)

  const refresh = useCallback(() => bumpList((n) => n + 1), [])
  const customers = readCustomers().sort((a, b) => a.name.localeCompare(b.name))

  const modalOpen = dialog.mode !== 'closed'
  const isAdd = dialog.mode === 'add'
  const modalTitle = isAdd ? 'Add user' : 'Edit customer'
  const modalTitleId = isAdd ? 'um-add-dialog-title' : 'um-edit-dialog-title'

  function openAdd() {
    setAddForm(emptyAddForm)
    setFormError(null)
    setDialog({ mode: 'add' })
  }

  function openEdit(c: RegisteredCustomer) {
    setEditForm({ name: c.name, email: c.email, newPassword: '' })
    setFormError(null)
    setDialog({ mode: 'edit', customer: c })
  }

  function closeDialog() {
    setDialog({ mode: 'closed' })
    setFormError(null)
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const result = insertCustomer({
      name: addForm.name,
      email: addForm.email,
      password: addForm.password,
    })
    if (!result.ok) {
      setFormError(result.message)
      return
    }
    refresh()
    closeDialog()
  }

  function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (dialog.mode !== 'edit') return
    setFormError(null)
    const result = updateCustomer(dialog.customer.email, {
      name: editForm.name,
      email: editForm.email,
      newPassword: editForm.newPassword.trim() || undefined,
    })
    if (!result.ok) {
      setFormError(result.message)
      return
    }
    refreshCustomerSessionAfterAdminEdit(dialog.customer.email, {
      name: editForm.name.trim(),
      email: editForm.email.trim(),
    })
    refresh()
    closeDialog()
  }

  function handleDelete(c: RegisteredCustomer) {
    const ok = window.confirm(`Delete customer account for ${c.email}? This cannot be undone.`)
    if (!ok) return
    deleteCustomer(c.email)
    forceLogoutIfCustomerEmail(c.email)
    refresh()
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="User management"
        description="Insert users into the system, or edit and remove registered customers on this device. Passwords are stored for demo only; leave new password blank when editing to keep the current one."
        actions={
          <button type="button" onClick={openAdd} className={ui.btnPrimary}>
            Add user
          </button>
        }
      />

      <div className={ui.section}>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead className={ui.tableHead}>
              <tr>
                <th className={ui.tableTh}>Name</th>
                <th className={ui.tableTh}>Email</th>
                <th className={ui.tableTh}>Added</th>
                <th className={ui.tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody className={ui.tableBody}>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className={ui.tableEmpty}>
                    No users in the system yet. Use <strong>Add user</strong> or customer registration
                    to insert accounts.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.email} className="transition hover:bg-slate-50/80">
                    <td className={`${ui.tableTd} font-medium text-slate-900`}>{c.name}</td>
                    <td className={`${ui.tableTd} text-slate-600`}>{c.email}</td>
                    <td className={`${ui.tableTd} text-slate-600 tabular-nums`}>
                      {formatAddedAt(c.createdAt)}
                    </td>
                    <td className={ui.tableTd}>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className={`${ui.linkBrand} text-xs`}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(c)} className={ui.linkDanger}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={closeDialog} title={modalTitle} titleId={modalTitleId}>
        {isAdd ? (
          <form onSubmit={handleAddSubmit} className="mt-6 space-y-4">
            {formError ? <p className={ui.alertError}>{formError}</p> : null}
            <div>
              <label htmlFor="um-add-name" className={ui.formLabel}>
                Full name
              </label>
              <input
                id="um-add-name"
                value={addForm.name}
                onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                className={ui.formInput}
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="um-add-email" className={ui.formLabel}>
                Email
              </label>
              <input
                id="um-add-email"
                type="email"
                value={addForm.email}
                onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                className={ui.formInput}
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label htmlFor="um-add-password" className={ui.formLabel}>
                Password
              </label>
              <input
                id="um-add-password"
                type="password"
                value={addForm.password}
                onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))}
                className={ui.formInput}
                autoComplete="new-password"
                required
                minLength={6}
              />
              <p className="mt-1 text-xs text-slate-500">At least 6 characters. User can sign in with this password.</p>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button type="button" onClick={closeDialog} className={ui.btnGhost}>
                Cancel
              </button>
              <button type="submit" className={ui.btnPrimary}>
                Insert user
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleEditSubmit} className="mt-6 space-y-4">
            {formError ? <p className={ui.alertError}>{formError}</p> : null}
            <div>
              <label htmlFor="um-edit-name" className={ui.formLabel}>
                Name
              </label>
              <input
                id="um-edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                className={ui.formInput}
                required
              />
            </div>
            <div>
              <label htmlFor="um-edit-email" className={ui.formLabel}>
                Email
              </label>
              <input
                id="um-edit-email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                className={ui.formInput}
                required
              />
            </div>
            <div>
              <label htmlFor="um-edit-password" className={ui.formLabel}>
                New password (optional)
              </label>
              <input
                id="um-edit-password"
                type="password"
                autoComplete="new-password"
                value={editForm.newPassword}
                onChange={(e) => setEditForm((f) => ({ ...f, newPassword: e.target.value }))}
                className={ui.formInput}
                placeholder="Leave blank to keep current"
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button type="button" onClick={closeDialog} className={ui.btnGhost}>
                Cancel
              </button>
              <button type="submit" className={ui.btnPrimary}>
                Save
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
