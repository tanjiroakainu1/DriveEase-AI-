import type { ReactNode } from 'react'
import { ui } from '../lib/ui'

type Props = {
  title: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, eyebrow, actions }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 sm:items-start">
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            {eyebrow}
          </p>
        ) : null}
        <h1 className={eyebrow ? `mt-1.5 ${ui.pageTitle}` : ui.pageTitle}>{title}</h1>
        {description ? <p className={ui.pageDescription}>{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}
