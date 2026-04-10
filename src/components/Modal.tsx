import type { ReactNode } from 'react'
import { ui } from '../lib/ui'

const sizes = {
  md: 'max-w-md',
  lg: 'max-w-lg',
} as const

type Props = {
  open: boolean
  onClose: () => void
  title: string
  titleId: string
  children: ReactNode
  size?: keyof typeof sizes
}

export function Modal({ open, onClose, title, titleId, children, size = 'md' }: Props) {
  if (!open) return null
  return (
    <div
      className={ui.dialogBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div className={`${ui.dialogPanel} ${sizes[size]}`}>
        <h2 id={titleId} className={ui.dialogTitle}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
