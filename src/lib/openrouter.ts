import { BRAND_NAME, BRAND_TAGLINE } from './branding'

export type ChatRole = 'system' | 'user' | 'assistant'

export type ChatMessage = {
  role: ChatRole
  content: string
}

const CHAT_PATH = '/openrouter-api/v1/chat/completions'

function defaultModel() {
  return import.meta.env.VITE_OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini'
}

export async function openRouterChat(messages: ChatMessage[]): Promise<string> {
  const res = await fetch(CHAT_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: defaultModel(),
      messages,
    }),
  })

  const raw = await res.text()
  if (!res.ok) {
    let detail = raw
    try {
      const j = JSON.parse(raw) as { error?: { message?: string } }
      if (j?.error?.message) detail = j.error.message
    } catch {
      /* keep raw */
    }
    throw new Error(detail || `Request failed (${res.status})`)
  }

  const data = JSON.parse(raw) as {
    choices?: { message?: { content?: string | null } }[]
  }
  const text = data.choices?.[0]?.message?.content
  return (text ?? '').trim()
}

export function driveEaseSystemPrompt(): string {
  return [
    `You are a concise, friendly assistant for ${BRAND_NAME} (${BRAND_TAGLINE}).`,
    'The app is a browser demo: bookings and users are stored locally (localStorage), not on a real server.',
    'Pricing is shown in Philippine pesos (PHP). Customers browse cars, pick future dates, and book with a GCash number; admins manage cars, users, bookings, and mark payments paid or unpaid after verification.',
    'Do not invent features. If unsure, say you are not sure and suggest using the app screens.',
    'Keep answers short unless the user asks for detail.',
  ].join(' ')
}

/** For visitors on the marketing home page (may not be signed in). */
export function driveEaseLandingPrompt(): string {
  return [
    `You are a warm, concise assistant helping visitors on the ${BRAND_NAME} (${BRAND_TAGLINE}) home page.`,
    `${BRAND_NAME} is a browser demo: data stays in localStorage on this device, not on a real backend. Prices are in Philippine pesos (PHP).`,
    'Explain that people can Register or Sign in to try customer or admin flows; the login page offers quick demo sign-in for trying the app.',
    'Answer questions about the product, the demo, signing up, and what customers vs admins can do (e.g. admins confirm GCash payments as paid).',
    'You may also answer general or off-topic questions briefly when helpful; stay accurate, safe, and concise.',
    'If something requires the full app, suggest they sign in and use the relevant screen.',
  ].join(' ')
}
