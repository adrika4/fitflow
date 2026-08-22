/**
 * Animated gradient mesh - the Stripe-homepage effect.
 *
 * Four oversized, heavily blurred radial gradients drifting on long,
 * offset loops (24s / 31s / 27s / 35s) so the background never visibly
 * repeats. One blob is always tinted with var(--accent-rgb), so the whole
 * atmosphere of the page shifts when the user changes their energy level.
 *
 * The `tone` prop varies which of the four aurora hues the other three blobs
 * use, keyed by route. Every page is lit by a different pair, so Today is
 * emerald-into-violet, Move runs warm on amber, Jog goes cold and electric.
 * Same four colours everywhere, but no two pages feel the same.
 *
 * Pure CSS - no canvas, no library, effectively free to render. This layer is
 * also the reason the app still looks designed with WebGL switched off.
 */

// [outer blob, lower blob, corner blob] as raw rgb triples.
const TONES = {
  '/today': ['var(--a-mint)', 'var(--a-iris)', 'var(--a-aqua)'],
  '/move': ['var(--a-amber)', 'var(--a-mint)', 'var(--a-aqua)'],
  '/water': ['var(--a-aqua)', 'var(--a-iris)', 'var(--a-mint)'],
  '/food': ['var(--a-mint)', 'var(--a-amber)', 'var(--a-aqua)'],
  '/plan': ['var(--a-aqua)', 'var(--a-mint)', 'var(--a-amber)'],
  '/scan': ['var(--a-aqua)', 'var(--a-mint)', 'var(--a-iris)'],
  '/jog': ['var(--a-iris)', 'var(--a-aqua)', 'var(--a-mint)'],
  '/neha': ['var(--a-iris)', 'var(--a-mint)', 'var(--a-aqua)'],
  '/week': ['var(--a-mint)', 'var(--a-iris)', 'var(--a-amber)'],
  '/predict': ['var(--a-iris)', 'var(--a-amber)', 'var(--a-aqua)'],
  '/sky': ['var(--a-iris)', 'var(--a-aqua)', 'var(--a-mint)'],
}

const DEFAULT_TONE = ['var(--a-mint)', 'var(--a-iris)', 'var(--a-aqua)']

export default function GradientMesh({ intensity = 1, tone, className = '' }) {
  const [a, b, c] = TONES[tone] || DEFAULT_TONE

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div
        className="animate-drift1 absolute -left-[14%] -top-[22%] h-[44rem] w-[44rem] rounded-full blur-[110px]"
        style={{
          background: `radial-gradient(circle at 32% 32%, rgba(${a},.5), rgba(${a},0) 68%)`,
          opacity: 0.95 * intensity,
        }}
      />
      <div
        className="animate-drift2 absolute -right-[10%] top-[6%] h-[38rem] w-[38rem] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(var(--accent-rgb),.42), rgba(var(--accent-rgb),0) 70%)',
          opacity: 0.9 * intensity,
        }}
      />
      <div
        className="animate-drift3 absolute -bottom-[26%] left-[22%] h-[42rem] w-[42rem] rounded-full blur-[130px]"
        style={{
          background: `radial-gradient(circle at 45% 55%, rgba(${b},.3), rgba(${b},0) 72%)`,
          opacity: 0.85 * intensity,
        }}
      />
      <div
        className="animate-drift4 absolute -right-[18%] bottom-[2%] h-[34rem] w-[34rem] rounded-full blur-[120px]"
        style={{
          background: `radial-gradient(circle at 55% 45%, rgba(${c},.28), rgba(${c},0) 70%)`,
          opacity: 0.8 * intensity,
        }}
      />
      {/* Faint grain so the gradients read as texture, not as banded CSS.
          Overlay rather than multiply — on a near-black canvas multiply has
          nothing left to darken and the grain simply disappears. */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  )
}
