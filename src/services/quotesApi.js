import { QUOTES, quoteOfNow } from '../data/quotes.js'

/**
 * Live rotating quote, with a filter that protects the product's voice.
 *
 * Two things worth knowing here:
 *
 * 1. ZenQuotes does not send CORS headers, so a browser fetch to it fails
 *    regardless of what you do. Quotable does send them, so that is the
 *    primary. If either is down we fall back to the eight hand-written
 *    lines in data/quotes.js, which is not a downgrade - those were written
 *    deliberately in FitFlow's voice.
 *
 * 2. Generic motivational quotes are mostly about discipline, pain and not
 *    making excuses. That is the exact tone this product exists to avoid,
 *    so anything matching BLOCKED is rejected and we try the next one. A
 *    live quote that guilt-trips the user would undo the whole premise.
 */

const ENDPOINT = 'https://api.quotable.io/quotes/random?limit=6&maxLength=120'

const BLOCKED = [
  'no excuse', 'excuses', 'pain', 'sweat', 'harder', 'discipline',
  'weak', 'lazy', 'suffer', 'sacrifice', 'grind', 'beast', 'crush',
  'quit', 'failure', 'punish', 'earn it', 'deserve',
]

const clean = (text) => {
  const t = String(text || '').toLowerCase()
  return t.length > 12 && !BLOCKED.some((b) => t.includes(b))
}

export async function getQuote() {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 6000)

  try {
    const res = await fetch(ENDPOINT, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`quotable ${res.status}`)
    const json = await res.json()
    const list = Array.isArray(json) ? json : json?.results || []
    const hit = list.find((q) => clean(q?.content))
    if (!hit) throw new Error('nothing passed the tone filter')
    return { text: hit.content, by: hit.author || 'Unknown', source: 'quotable' }
  } catch (err) {
    return { ...quoteOfNow(), source: 'local', reason: err?.message || 'failed' }
  } finally {
    clearTimeout(timer)
  }
}

/** Every local line, for the offline carousel on the weekly wrap. */
export const localQuotes = QUOTES
