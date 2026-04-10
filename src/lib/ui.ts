/** Shared Tailwind class strings for a consistent app shell. */

export const ui = {
  pageTitle: 'text-2xl font-semibold tracking-tight text-zinc-900',
  pageDescription: 'mt-2 max-w-2xl text-zinc-600 leading-relaxed',
  section: 'mt-8 sm:mt-10',

  formLabel: 'block text-sm font-medium text-zinc-700',
  formInput:
    'mt-1.5 w-full rounded-lg border border-zinc-200/90 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20',
  formTextarea:
    'mt-1.5 w-full resize-y rounded-lg border border-zinc-200/90 bg-white px-3 py-2.5 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 min-h-[100px]',

  btnPrimary:
    'inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:pointer-events-none disabled:opacity-50',
  btnPrimaryBlock: 'w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
  btnSecondary:
    'inline-flex items-center justify-center rounded-lg border border-zinc-200/90 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50',
  btnGhost:
    'rounded-lg border border-zinc-200/90 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50',

  /** Mobile shell: paired actions in header row. */
  headerProfileBtn:
    'inline-flex shrink-0 items-center justify-center rounded-lg border border-brand-200/90 bg-brand-50/90 px-3 py-2 text-xs font-semibold text-brand-800 shadow-sm transition hover:border-brand-300 hover:bg-brand-100 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-brand-500',
  headerSignOutBtn:
    'inline-flex shrink-0 items-center justify-center rounded-lg border border-zinc-200/90 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-zinc-400',

  /** Compact row actions (e.g. admin bookings table). */
  tableActionPaid:
    'inline-flex w-full min-w-[8.5rem] items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:pointer-events-none disabled:opacity-45',
  tableActionUnpaid:
    'inline-flex w-full min-w-[8.5rem] items-center justify-center gap-1.5 rounded-lg border border-amber-200/90 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 shadow-sm transition hover:border-amber-300 hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:pointer-events-none disabled:opacity-45',
  tableActionCancel:
    'inline-flex w-full min-w-[8.5rem] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 shadow-sm transition hover:border-red-300 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500',

  linkBrand: 'text-sm font-medium text-brand-600 transition hover:text-brand-700',
  linkDanger: 'text-xs font-medium text-red-600 transition hover:text-red-700',

  tableWrap:
    'overflow-x-auto rounded-2xl border border-zinc-200/90 bg-white/95 shadow-sm ring-1 ring-zinc-900/[0.04]',
  table: 'min-w-full text-left text-sm',
  tableHead: 'border-b border-zinc-200 bg-zinc-50/90 text-zinc-600',
  tableTh: 'px-4 py-3.5 font-medium first:pl-5 last:pr-5',
  tableBody: 'divide-y divide-zinc-100',
  tableTd: 'px-4 py-3.5 text-zinc-800 first:pl-5 last:pr-5',
  tableEmpty: 'px-4 py-14 text-center text-zinc-500',

  cardStat:
    'group block rounded-2xl border border-zinc-200/90 bg-white/95 p-6 shadow-sm ring-1 ring-zinc-900/[0.04] transition hover:border-brand-200/80 hover:shadow-md',

  emptyState:
    'rounded-2xl border border-dashed border-zinc-200/90 bg-white/90 px-6 py-14 text-center text-zinc-500 shadow-sm ring-1 ring-zinc-900/[0.03]',

  alertError: 'rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800 ring-1 ring-red-100',
  /** For sign-in / register (dark landing-style shell). */
  alertErrorOnDark:
    'rounded-lg bg-red-950/50 px-3 py-2.5 text-sm text-red-100 ring-1 ring-red-400/35',

  alertSuccess:
    'rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 ring-1 ring-emerald-100',

  /** Form fields on dark glass (login / register). */
  authFormLabel: 'block text-sm font-medium text-zinc-300',
  authFormInput:
    'mt-1.5 w-full rounded-lg border border-white/15 bg-white/[0.07] px-3 py-2.5 text-sm text-zinc-50 shadow-sm outline-none transition placeholder:text-zinc-500 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/25',
  authFormHint: 'mt-1 text-xs text-zinc-500',

  authBtnSecondary:
    'inline-flex items-center justify-center rounded-lg border border-white/18 bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-zinc-100 shadow-sm transition hover:border-white/25 hover:bg-white/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400',

  dialogBackdrop:
    'fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/45 p-4 backdrop-blur-[2px] sm:items-center',
  dialogPanel:
    'relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xl shadow-zinc-900/10',
  dialogTitle: 'text-lg font-semibold tracking-tight text-zinc-900',
}

export function sidebarNavClass(isActive: boolean): string {
  return [
    'block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium transition',
    isActive
      ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
      : 'text-zinc-600 hover:bg-zinc-100/90 hover:text-zinc-900',
  ].join(' ')
}

/** Sign out: same width and rhythm as nav links, visually secondary. */
export const sidebarSignOut =
  'mt-4 flex w-full items-center justify-center rounded-xl border border-zinc-200/90 bg-zinc-50/90 px-3 py-2.5 text-center text-sm font-semibold text-zinc-800 shadow-sm ring-1 ring-zinc-900/[0.04] transition hover:border-zinc-300 hover:bg-white hover:shadow-md'

export function bookingStatusClass(status: string): string {
  const base =
    'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1'
  if (status === 'confirmed') return `${base} bg-emerald-50 text-emerald-800 ring-emerald-100`
  if (status === 'pending') return `${base} bg-amber-50 text-amber-800 ring-amber-100`
  if (status === 'cancelled') return `${base} bg-zinc-100 text-zinc-600 ring-zinc-200/80`
  if (status === 'paid') return `${base} bg-emerald-50 text-emerald-900 ring-emerald-200`
  if (status === 'unpaid') return `${base} bg-amber-50 text-amber-900 ring-amber-200`
  return `${base} bg-zinc-100 text-zinc-600 ring-zinc-200/80`
}
