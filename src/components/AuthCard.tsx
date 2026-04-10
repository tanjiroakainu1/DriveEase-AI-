import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AiAssistantFab } from './AiAssistantFab'
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE } from '../lib/branding'

type Props = {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

/** Matches `LandingPage` dark ash + candy shell for guests (login / register). */
export function AuthCard({ title, subtitle, children, footer }: Props) {
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-b from-zinc-950 via-stone-900 to-zinc-950 text-zinc-50">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 20%, rgba(167,139,200,0.28), transparent 44%), radial-gradient(circle at 82% 55%, rgba(240,184,208,0.16), transparent 40%), radial-gradient(ellipse at 50% 100%, rgba(120,113,108,0.25), transparent 50%)',
        }}
        aria-hidden
      />

      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            <span aria-hidden className="text-base leading-none text-zinc-500">
              ←
            </span>
            Back to home
          </Link>

          <header className="mb-6 rounded-2xl border border-white/[0.1] bg-white/[0.06] p-5 shadow-lg shadow-black/20 backdrop-blur-sm transition hover:border-brand-300/20 hover:bg-white/[0.08] sm:flex sm:items-center sm:gap-5 sm:py-6">
            <div className="mx-auto flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold tracking-tight text-white shadow-lg shadow-brand-900/40 sm:mx-0">
              DE
            </div>
            <div className="mt-4 text-center sm:mt-0 sm:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">
                {BRAND_TAGLINE}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {BRAND_NAME}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{BRAND_DESCRIPTION}</p>
            </div>
          </header>

          <div className="rounded-2xl border border-white/[0.1] bg-white/[0.06] p-7 shadow-lg shadow-black/25 backdrop-blur-sm ring-1 ring-white/[0.04] sm:p-8">
            <h1 className="text-xl font-semibold tracking-tight text-white">{title}</h1>
            {subtitle ? (
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{subtitle}</p>
            ) : null}
            <div className="mt-8">{children}</div>
            {footer ? (
              <div className="mt-8 border-t border-white/[0.08] pt-6">{footer}</div>
            ) : null}
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            © {new Date().getFullYear()} {BRAND_NAME}. Demo app — data stays in your browser.
          </p>
        </div>
      </div>

      <AiAssistantFab variant="landing" />
    </div>
  )
}
