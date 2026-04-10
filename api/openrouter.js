/**
 * Production proxy for OpenRouter (mirrors Vite dev server `server.proxy`).
 * Configure `OPENROUTER_API_KEY` in the Vercel project (server-only, not VITE_*).
 * Optional: `VITE_APP_URL` = your production site URL for the Referer header.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: { message: 'Method not allowed' } })
  }

  const key = process.env.OPENROUTER_API_KEY?.trim()
  if (!key) {
    return res.status(500).json({
      error: { message: 'OPENROUTER_API_KEY is not configured on the server.' },
    })
  }

  const referer =
    process.env.VITE_APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')

  const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      ...(referer ? { 'HTTP-Referer': referer } : {}),
      'X-Title': 'DriveEase',
    },
    body: JSON.stringify(req.body ?? {}),
  })

  const raw = await upstream.text()
  const ct = upstream.headers.get('content-type') || 'application/json'
  res.status(upstream.status).setHeader('Content-Type', ct)
  return res.send(raw)
}
