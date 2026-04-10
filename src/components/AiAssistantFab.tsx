import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import {
  driveEaseLandingPrompt,
  driveEaseSystemPrompt,
  openRouterChat,
  type ChatMessage,
} from '../lib/openrouter'
import { BRAND_NAME } from '../lib/branding'
import { ui } from '../lib/ui'

export type AiAssistantFabVariant = 'app' | 'landing'

type AiAssistantFabProps = {
  /** `landing`: home page for guests (styling + broader prompt). `app`: dashboards. */
  variant?: AiAssistantFabVariant
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M9.937 15.5A2 2 0 008 18a2 2 0 01-1.937 2.5 2 2 0 01-1.937-2.5 2 2 0 011.937-2.5 2 2 0 011.937 2.5zM15.5 9.937A2.5 2.5 0 0018 8a2.5 2.5 0 002.5 1.937A2.5 2.5 0 0018 12a2.5 2.5 0 01-2.5-2.063zM12 6a1 1 0 01-1-1V3a1 1 0 012 0v2a1 1 0 01-1 1zm0 16a1 1 0 01-1-1v-2a1 1 0 112 0v2a1 1 0 01-1 1zM5.64 7.05a1 1 0 010-1.41L6.7 4.58a1 1 0 111.41 1.41l-1.06 1.06a1 1 0 01-1.41 0zM18.3 19.42a1 1 0 01-1.41 0l-1.06-1.06a1 1 0 111.41-1.41l1.06 1.06a1 1 0 010 1.41zM4.58 17.3a1 1 0 01-.71-.29 1 1 0 010-1.41l1.06-1.06a1 1 0 111.41 1.41l-1.06 1.06a1 1 0 01-.7.29zM19.42 6.7a1 1 0 010 1.41l-1.06 1.06a1 1 0 11-1.41-1.41l1.06-1.06a1 1 0 011.41 0zM12 10a2 2 0 100 4 2 2 0 000-4z" />
    </svg>
  )
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1" role="status" aria-live="polite">
      <span className="sr-only">Assistant is thinking</span>
      <span className="ai-thinking-dots flex gap-1.5" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-brand-500" />
        <span className="h-2 w-2 rounded-full bg-brand-500" />
        <span className="h-2 w-2 rounded-full bg-brand-500" />
      </span>
    </div>
  )
}

export function AiAssistantFab({ variant = 'app' }: AiAssistantFabProps) {
  const { user } = useAuth()
  const isLandingGuest = variant === 'landing' && !user

  function systemPromptForMessage(): string {
    return isLandingGuest ? driveEaseLandingPrompt() : driveEaseSystemPrompt()
  }
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>('textarea')?.focus()
    }, 100)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (open && messages.length > 0) requestAnimationFrame(scrollToBottom)
  }, [open, messages.length, loading, scrollToBottom])

  const suggestionChips = isLandingGuest
    ? [
        'What is DriveEase?',
        'How does the demo work?',
        'Suggest a fun weekend plan',
      ]
    : [
        'How do I book a car?',
        'What does PHP mean here?',
        'Explain localStorage in simple terms',
      ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setError(null)
    setInput('')
    const userMsg: ChatMessage = { role: 'user', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setLoading(true)

    try {
      const payload: ChatMessage[] = [
        { role: 'system', content: systemPromptForMessage() },
        ...next,
      ]
      const reply = await openRouterChat(payload)
      setMessages((m) => [...m, { role: 'assistant', content: reply || '(No response.)' }])
      requestAnimationFrame(scrollToBottom)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.'
      setError(msg)
      setMessages((m) => m.slice(0, -1))
      setInput(text)
    } finally {
      setLoading(false)
    }
  }

  function onTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Enter' || e.shiftKey) return
    e.preventDefault()
    if (!loading && input.trim()) formRef.current?.requestSubmit()
  }

  const fabClass =
    variant === 'landing' && isLandingGuest
      ? 'fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-900/35 ring-2 ring-white/30 transition hover:from-brand-400 hover:to-brand-600 hover:shadow-xl active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300 sm:bottom-6 sm:right-6'
      : 'fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-lg shadow-brand-700/40 ring-2 ring-white/90 transition hover:from-brand-500 hover:to-brand-700 hover:shadow-xl active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:bottom-6 sm:right-6'

  const panelClass =
    'fixed z-[55] flex max-h-[min(90dvh,calc(100dvh-env(safe-area-inset-bottom,0px)-0.5rem))] flex-col overflow-hidden border-zinc-200/90 bg-white/98 shadow-2xl ring-1 ring-zinc-900/[0.06] ' +
    /* Mobile: edge-to-edge bottom sheet */
    'inset-x-0 bottom-0 w-full rounded-t-[1.75rem] border-x border-t sm:inset-x-auto sm:bottom-5 sm:right-5 sm:left-auto sm:top-auto sm:max-h-[min(580px,calc(100dvh-2.5rem))] sm:w-[min(420px,calc(100vw-1.25rem))] sm:rounded-2xl sm:border sm:shadow-2xl'

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={fabClass}
          aria-label="Open AI assistant"
          aria-haspopup="dialog"
        >
          <svg
            className="h-7 w-7 drop-shadow-sm"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </button>
      ) : null}

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-50 cursor-default bg-zinc-900/50 backdrop-blur-[3px] transition-opacity motion-reduce:backdrop-blur-none"
            aria-label="Close AI assistant"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-assistant-title"
            className={panelClass}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-1.5 h-1 w-10 shrink-0 rounded-full bg-zinc-200/90 sm:hidden" aria-hidden />

            <header className="flex shrink-0 items-center gap-3 border-b border-zinc-100/90 bg-gradient-to-r from-brand-50/90 via-white to-rose-50/60 px-4 py-3.5 sm:px-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-600/30">
                <SparklesIcon className="h-5 w-5 opacity-95" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="ai-assistant-title" className="truncate text-base font-semibold tracking-tight text-zinc-900">
                  {BRAND_NAME} AI
                </h2>
                <p className="text-xs text-zinc-500">
                  {isLandingGuest
                    ? 'Demo help & general chat'
                    : 'App help, bookings, or anything else'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 active:bg-zinc-200"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-4 sm:px-5">
              <div className="flex min-h-[min(200px,35dvh)] flex-col gap-3">
                {messages.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-zinc-200/90 bg-zinc-50/60 px-4 py-4 text-sm text-zinc-600">
                    <p className="leading-relaxed">
                      {isLandingGuest
                        ? 'Ask about the demo, signing in, or anything else you’re curious about—general questions are welcome too.'
                        : 'Ask about cars, bookings, payments, or chat about anything else: study tips, ideas, explanations—no need to stay on topic.'}
                    </p>
                    <p className="mt-3 text-xs text-zinc-500">
                      <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
                        Enter
                      </kbd>{' '}
                      to send ·{' '}
                      <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
                        Shift+Enter
                      </kbd>{' '}
                      for a new line
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {suggestionChips.map((t) => (
                        <button
                          key={t}
                          type="button"
                          disabled={loading}
                          onClick={() => setInput(t)}
                          className="rounded-full border border-brand-200/80 bg-white px-3 py-1.5 text-left text-xs font-medium text-brand-800 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-50"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m, i) =>
                    m.role === 'user' ? (
                      <div
                        key={`${i}-user`}
                        className="flex max-w-[min(100%,20rem)] flex-row-reverse items-end gap-2 self-end"
                      >
                        <div
                          className="min-w-0 rounded-2xl rounded-br-md bg-gradient-to-br from-brand-600 to-brand-700 px-3.5 py-2.5 text-sm text-white shadow-md shadow-brand-900/20"
                          style={{ wordBreak: 'break-word' }}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80">You</p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed">{m.content}</p>
                        </div>
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow-sm ring-2 ring-white"
                          aria-hidden
                        >
                          U
                        </div>
                      </div>
                    ) : (
                      <div key={`${i}-asst`} className="flex max-w-[min(100%,24rem)] items-end gap-2 self-start">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-sm ring-2 ring-white"
                          aria-hidden
                        >
                          <SparklesIcon className="h-4 w-4" />
                        </div>
                        <div
                          className="min-w-0 rounded-2xl rounded-bl-md border border-zinc-200/80 bg-gradient-to-b from-white to-zinc-50/95 px-3.5 py-2.5 text-sm text-zinc-800 shadow-sm"
                          style={{ wordBreak: 'break-word' }}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700/90">
                            Assistant
                          </p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed text-zinc-800">{m.content}</p>
                        </div>
                      </div>
                    ),
                  )
                )}
                {loading ? (
                  <div className="flex max-w-[min(100%,24rem)] items-center gap-2 self-start pl-10 sm:pl-11">
                    <ThinkingDots />
                  </div>
                ) : null}
                {error ? (
                  <p role="alert" className={`${ui.alertError} text-sm`}>
                    The assistant could not complete that request. Please try again in a moment.
                  </p>
                ) : null}
                <div ref={bottomRef} />
              </div>
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="shrink-0 space-y-2 border-t border-zinc-100 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:flex sm:items-end sm:gap-3 sm:space-y-0 sm:p-4"
            >
              <div className="min-w-0 flex-1">
                <label htmlFor="ai-fab-input" className="sr-only">
                  Message
                </label>
                <textarea
                  id="ai-fab-input"
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onTextareaKeyDown}
                  placeholder={
                    isLandingGuest
                      ? 'Ask about DriveEase or anything else…'
                      : 'Message about the app or anything on your mind…'
                  }
                  className={`${ui.formTextarea} mt-0 min-h-[52px] max-h-[8rem] resize-y text-sm sm:min-h-[64px]`}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className={`${ui.btnPrimary} flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 sm:min-h-[44px] sm:w-auto sm:px-5`}
              >
                <span>Send</span>
                <svg className="h-4 w-4 opacity-90 sm:inline" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </form>
          </div>
        </>
      ) : null}
    </>
  )
}
