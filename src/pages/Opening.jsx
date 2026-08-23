import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import GradientMesh from '../components/GradientMesh.jsx'
import { useApp } from '../store/AppState.jsx'

/**
 * OPENING — the animated mark, and nothing else.
 *
 * This replaced the welcome page, which was the fourth and last version of a
 * screen that started life as a four-step questionnaire. The pitch that used to
 * live here is now something you say out loud rather than something a person has
 * to read and dismiss; the app's own argument is that it does not make you do
 * paperwork before you have seen anything, and a screen of copy with a button on
 * it was the last piece of paperwork left.
 *
 * So: a mark that draws itself, and then the app. Nothing to read, nothing to
 * agree to, no decision. It advances on its own.
 *
 * One note on where it sits: the sign-in gate in Root.jsx is above the router,
 * so a brand-new visitor meets the sign-in screen first and this second. On the
 * demo machine — signed in already, as DEPLOY.md tells you to be — this really
 * is the first thing on screen.
 *
 * WHAT THE MARK IS
 * A ring and a pulse, both drawn rather than faded in, because a line arriving
 * one point at a time reads as *alive* in a way an opacity ramp never does. The
 * ring is the closing-loop shape every fitness product reaches for, and it is
 * used here deliberately for that recognition — a person knows what kind of app
 * this is before a single word appears. The pulse inside it is the "flow" half of
 * the name, and it is drawn in a gradient across two of the aurora hues so the
 * mark is lit by the same palette as every page behind it.
 *
 * THREE RULES THIS SCREEN FOLLOWS
 *
 * 1. It is never in anybody's way. Click anywhere, press any key, and it goes
 *    immediately. The bar along the bottom edge exists so a person can see it
 *    is going somewhere on its own — an animation with no visible end looks
 *    like a hang, and a judge watching a hang is a judge you have lost.
 *
 * 2. It is honest about time. Total is about two seconds, and under
 *    prefers-reduced-motion it is half of one, static, with nothing drawing.
 *    Nobody's accessibility setting should cost them a wait.
 *
 * 3. It never strands you. `navigate(..., { replace: true })` keeps it out of
 *    the history stack, so pressing Back from Today goes wherever you actually
 *    came from instead of replaying the animation forever. And if the shell sent
 *    you here because you loaded a deep link before finishing this screen, the
 *    path you asked for comes along in location.state and you land there rather
 *    than on Today.
 */

/** Total seconds on screen, before the tempo multiplier. */
const RUN = 2.15
const RUN_REDUCED = 0.55
/** How long the mark spends dissolving at the end of that. */
const FADE = 0.34

/**
 * Where to go when it finishes.
 *
 * Shell.jsx bounces an un-onboarded visitor here and hands over the path it
 * bounced them off. It is checked rather than trusted: a value of "/" would
 * bring them straight back to this screen and animate forever, and anything
 * without a leading slash is not one of our routes at all.
 */
function destination(from) {
  if (typeof from !== 'string') return '/today'
  if (!from.startsWith('/') || from === '/' || from.startsWith('//')) return '/today'
  return from
}

export default function Opening() {
  const { dispatch, dur } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  /* Decided once, on the first render, and then left alone. Reading the media
     query and the tempo on every render would let a timeout that is already
     counting down disagree with the animation that is already playing. */
  const [timing] = useState(() => {
    const reduce =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return {
      reduce,
      total: reduce ? RUN_REDUCED : dur(RUN),
      fade: reduce ? 0 : dur(FADE),
    }
  })

  const done = useRef(false)
  const [exiting, setExiting] = useState(false)
  const target = destination(location.state?.from)

  /* `/?hold` freezes this screen so it can be captured — for Figma imports, or
     for a screenshot in the deck. Everything still draws itself exactly once and
     then simply stays there: no timer, no dismiss-on-click. The Skip button goes
     on working, so holding it is never a trap. See FIGMA-IMPORT.md. */
  const hold = new URLSearchParams(location.search).has('hold')

  /* One exit, shared by the timer, the keyboard, a click anywhere, and the Skip
     button, guarded so four routes to the same door cannot open it twice. */
  const leave = useCallback(() => {
    if (done.current) return
    done.current = true
    // The flag is what stops the shell bouncing straight back here. It has to be
    // set before the navigation, not after, or the two race and the app
    // ping-pongs between this screen and the one you asked for.
    dispatch({ type: 'finishOnboarding', patch: {} })
    navigate(target, { replace: true })
  }, [dispatch, navigate, target])

  useEffect(() => {
    if (hold) return
    const timer = setTimeout(leave, timing.total * 1000)
    /* The mark dissolves into the page underneath rather than being cut away.
       There is no AnimatePresence above the router — it lives inside Shell, so
       pages cross-fade but this screen is outside it — which means the exit has
       to be run from here, on a timer that lands just before the navigation.
       Skipping does not get the fade: someone who clicked wants it gone now. */
    const fade = timing.fade
      ? setTimeout(() => setExiting(true), (timing.total - timing.fade) * 1000)
      : null

    window.addEventListener('keydown', leave)
    window.addEventListener('pointerdown', leave)
    return () => {
      clearTimeout(timer)
      if (fade) clearTimeout(fade)
      window.removeEventListener('keydown', leave)
      window.removeEventListener('pointerdown', leave)
    }
  }, [leave, timing.total, timing.fade, hold])

  // Everything below is scaled off `t`, so the whole sequence keeps its shape
  // at any tempo and collapses to nothing at all under reduced motion.
  const t = (seconds) => (timing.reduce ? 0 : dur(seconds))
  const draw = timing.reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.9 }

  return (
    <motion.div
      className="relative grid min-h-screen place-items-center overflow-hidden"
      animate={{ opacity: exiting ? 0 : 1, scale: exiting ? 1.05 : 1 }}
      transition={{ duration: exiting ? timing.fade : 0, ease: 'easeIn' }}
    >
      <GradientMesh tone="/today" />

      {/* The mark's own light, sitting behind it and far wider than it, so the
          glow belongs to the page rather than to the shape. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[92vmin] w-[92vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(var(--accent-rgb),.26) 0%, rgba(var(--accent-rgb),.08) 46%, transparent 72%)',
        }}
      />

      <div className="relative flex flex-col items-center px-8">
        <motion.svg
          viewBox="0 0 200 200"
          role="img"
          aria-label="FitFlow"
          className="h-auto w-[min(58vmin,440px)] overflow-visible"
          initial={{ opacity: 0, scale: timing.reduce ? 1 : 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: t(0.6), ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Every paint goes through `style` rather than a fill/stroke
              attribute. Both routes end up as the same CSS property, but only
              the style object is guaranteed to resolve a var() on older Safari —
              and a mark that silently paints itself black on somebody's laptop
              is the one bug on this screen nobody would catch in time. */}
          <defs>
            <linearGradient id="ff-pulse" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: 'rgb(var(--a-aqua))' }} />
              <stop offset="52%" style={{ stopColor: 'var(--accent)' }} />
              <stop offset="100%" style={{ stopColor: 'rgb(var(--a-iris))' }} />
            </linearGradient>
          </defs>

          {/* The track. Dim, complete from the first frame, so the ring that
              draws over it has something to be measured against. */}
          <circle
            cx="100"
            cy="100"
            r="78"
            strokeWidth="5"
            style={{ fill: 'none', stroke: 'rgba(233,247,239,.09)' }}
          />

          {/* The ring, drawn from twelve o'clock. */}
          <motion.circle
            cx="100"
            cy="100"
            r="78"
            strokeWidth="5"
            strokeLinecap="round"
            transform="rotate(-90 100 100)"
            style={{
              fill: 'none',
              stroke: 'var(--accent)',
              filter: 'drop-shadow(0 0 14px rgba(var(--accent-rgb),.55))',
            }}
            initial={draw}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: t(0.95), delay: t(0.1), ease: [0.32, 0, 0.2, 1] },
              opacity: { duration: t(0.3) },
            }}
          />

          {/* The pulse. Starts before the ring has closed, so the two overlap
              and the mark never looks like two separate animations queued up. */}
          <motion.path
            d="M 34 100 H 70 L 81 76 L 93 126 L 106 88 L 116 100 H 166"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              fill: 'none',
              stroke: 'url(#ff-pulse)',
              filter: 'drop-shadow(0 0 10px rgba(var(--accent-rgb),.45))',
            }}
            initial={draw}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: t(0.7), delay: t(0.45), ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: t(0.2), delay: t(0.45) },
            }}
          />

          {/* One beat where the pulse lands: a dot, and a ring going out from it.
              The ripple animates `r` rather than `scale` on purpose — a scaled
              SVG shape needs a transform-origin, and transform-box is exactly
              the sort of property that resolves differently across browsers. An
              animated radius has one meaning everywhere. */}
          <motion.circle
            cx="166"
            cy="100"
            r="5"
            style={{ fill: 'var(--accent)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: t(0.3), delay: t(1.02) }}
          />
          <motion.circle
            cx="166"
            cy="100"
            strokeWidth="2"
            style={{ fill: 'none', stroke: 'var(--accent)' }}
            initial={{ r: 5, opacity: 0 }}
            animate={{ r: timing.reduce ? 5 : 19, opacity: timing.reduce ? 0 : [0, 0.75, 0] }}
            transition={{ duration: t(0.7), delay: t(1.05), ease: 'easeOut' }}
          />
        </motion.svg>

        <motion.h1
          className="mt-9 font-display text-[clamp(2.3rem,5.6vw,4.2rem)] font-semibold leading-none tracking-tight"
          initial={{ opacity: 0, y: timing.reduce ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: t(0.6), delay: t(0.85), ease: [0.22, 1, 0.36, 1] }}
        >
          Fit<span className="accent-text">Flow</span>
        </motion.h1>

        <motion.p
          className="mt-4 text-[13px] uppercase tracking-[0.28em] text-muted"
          initial={{ opacity: 0, y: timing.reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: t(0.5), delay: t(1.15), ease: [0.22, 1, 0.36, 1] }}
        >
          Team Solfinders
        </motion.p>
      </div>

      {/* The bottom edge, full width: a line that empties as the clock runs
          down, and a real button so this is reachable from a keyboard by
          something other than "press any key and hope". */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <motion.div
          aria-hidden="true"
          className="h-[2px] origin-left"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(var(--accent-rgb),.85), transparent)',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: timing.total, ease: 'linear' }}
        />
      </div>

      <motion.button
        type="button"
        onClick={leave}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-[12px] tracking-wide text-muted transition-colors hover:text-ink"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: t(0.4), delay: t(0.7) }}
      >
        Skip
      </motion.button>
    </motion.div>
  )
}
