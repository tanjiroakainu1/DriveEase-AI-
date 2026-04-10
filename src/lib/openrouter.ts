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
    `You are a warm, capable assistant. You appear inside the ${BRAND_NAME} (${BRAND_TAGLINE}) web app, but you are NOT limited to only ${BRAND_NAME} topics.`,
    'You may answer general questions freely: everyday advice, explanations, creativity, small talk, coding basics, travel ideas, study tips, etc. Be helpful and natural.',
    `When the user asks about ${BRAND_NAME} or this app: it is a browser demo—bookings and users live in localStorage, not a real server. Prices are in Philippine pesos (PHP). Customers browse cars, book with future dates and a GCash number; admins manage cars, users, bookings, and mark payments paid or unpaid after verification.`,
    `For app-specific questions: do not invent screens or features. If unsure, say so and suggest they use the relevant page in the app.`,
    'Refuse only clearly harmful, illegal, or unsafe requests; otherwise be inclusive and concise unless the user wants more depth.',
  ].join(' ')
}

/** For visitors on the marketing home page (may not be signed in). */
export function driveEaseLandingPrompt(): string {
  return [
    `You are a warm, helpful assistant on the ${BRAND_NAME} (${BRAND_TAGLINE}) home page. You can chat about anything reasonable—not only the product.`,
    'Feel free to answer general questions (life tips, explanations, creativity, casual chat, etc.) as well as questions about the demo.',
    `${BRAND_NAME} is a browser demo: data stays in localStorage on this device, not on a real backend. Prices are in Philippine pesos (PHP).`,
    'Visitors can Register or Sign in to try customer or admin flows; the login page may offer quick demo sign-in.',
    'For product questions: explain signing up, customer vs admin roles, and that admins can mark GCash payments as paid after verification. Do not invent features.',
    'If something needs the full app, suggest they sign in and use the right screen. Refuse harmful or illegal requests only.',
  ].join(' ')
}
