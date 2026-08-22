import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import GradientMesh from '../components/GradientMesh.jsx'
import LottieBox from '../components/LottieBox.jsx'
import { useApp } from '../store/AppState.jsx'

/**
 * WELCOME — the pitch, and one button.
 *
 * There are no questions here any more. This screen has been through three
 * versions and each one asked less: a four-step wizard, then a single card with
 * four questions, and now nothing at all. The reason for going all the way to
 * zero is the same reason the app has no streaks — the product claims to meet
 * people where they are, and a form is not where anybody is. Asking a person
 * who has not exercised in three weeks to fill in four fields before they have
 * seen a single screen is the exact friction that made them quit the last app.
 *
 * Everything the questions used to collect now has a sane default and lives
 * next to the thing it affects, which is where it always should have been:
 *
 *   name       → /you, on the same page that shows you your saved data
 *   equipment  → /move, directly above the movements it filters
 *   energy     → the top of /today, and again mid-workout on /move
 *   water goal → /water     ·     Neha's tone → /neha
 *
 * The effort question does not live anywhere any more, because there is no
 * longer an effort to pick: one session for everybody, and how much you have
 * got today is the energy row instead. See src/data/session.js.
 *
 * So the app now opens with a claim rather than a questionnaire, and the only
 * thing to do is agree to look at it. One click, no typing, no account.
 *
 * The button still dispatches finishOnboarding, because the flag it sets is
 * what stops this screen appearing on every visit. "Forget everything" on the
 * You page clears it, which is also how you get this screen back for a demo.
 */

const PROMISES = [
  'No streaks. Anywhere. By design.',
  'One focus a day, not a wall of numbers.',
  'A companion that adapts to your mood.',
  'Nothing leaves your browser.',
]

export default function Welcome() {
  const { dispatch, dur } = useApp()
  const navigate = useNavigate()

  const open = () => {
    // Nothing to seed. This used to infer a starting plan from a goal the
    // person had just picked; there is one session for everybody now, so the
    // dispatch exists purely to set the flag that keeps this screen from
    // coming back on every visit.
    dispatch({ type: 'finishOnboarding', patch: {} })
    navigate('/today')
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <GradientMesh tone="/today" />

      {/* She is the hero, not an ornament: more than half the viewport wide,
          bled off the right and bottom edges so nothing about her reads as a
          picture pasted into a box. Sits at -z-10, so the text column below —
          which is in normal flow — paints over her without needing a z-index
          of its own. */}
      <div className="pointer-events-none absolute inset-y-0 right-[-6%] -z-10 hidden w-[56vw] max-w-[880px] items-center lg:flex">
        <div
          className="absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(var(--accent-rgb),.30) 0%, rgba(var(--accent-rgb),.09) 52%, transparent 76%)',
          }}
        />
        <LottieBox
          src="/lottie/meditate.json"
          playing
          loop
          className="relative h-auto w-full opacity-[0.92]"
          fallback={
            <div className="animate-bob relative grid aspect-square w-full place-items-center">
              <div
                className="h-2/3 w-2/3 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 34% 28%, rgba(var(--accent-rgb),.5), rgba(var(--accent-rgb),.12))',
                }}
              />
            </div>
          }
        />
      </div>

      {/* Below lg the text needs the full width, so she drops behind it and
          turns into atmosphere at low opacity rather than disappearing. */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[92vw] -translate-x-1/2 -translate-y-1/2 lg:hidden">
        <LottieBox
          src="/lottie/meditate.json"
          playing
          loop
          className="h-auto w-full opacity-[0.16]"
          fallback={<div className="animate-breathe aspect-square w-full opacity-25" />}
        />
      </div>

      {/* Scrim last, so it sits over her and under the words. Guarantees the
          headline stays readable on a narrow laptop where the column and the
          figure start to overlap. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(96deg, rgba(5,16,11,.94) 0%, rgba(5,16,11,.82) 34%, rgba(5,16,11,.3) 62%, transparent 82%)',
        }}
      />

      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] items-center px-10 py-14 xl:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: dur(0.7), ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[640px]"
        >
          <span className="pill">Team Solfinders</span>

          <h1 className="mt-7 font-display text-[clamp(2.7rem,5.2vw,4.5rem)] font-semibold leading-[0.98]">
            Fitness that meets you
            <br />
            <span className="accent-text">where you are</span>,
            <br />
            not where you think
            <br />
            you should be.
          </h1>

          <p className="mt-7 max-w-[47ch] text-[16.5px] leading-relaxed text-muted">
            Most fitness apps are built for people who already work out. This one
            is built for the rest of us: no streaks to break, no guilt for a
            missed day, one thing to focus on at a time.
          </p>

          <ul className="mt-8 grid max-w-[560px] gap-x-8 gap-y-3 sm:grid-cols-2">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: 'var(--accent)' }}
                />
                <span className="text-[14.5px] leading-snug text-ink/75">{p}</span>
              </li>
            ))}
          </ul>

          {/* The button is the last thing on the screen, deliberately. There
              used to be a paragraph under it explaining what the app was not
              asking for — which was a paragraph about the absence of a form,
              directly under the absence of a form. The four promises above
              already make the point, and the shortest way to say "no
              questions" turns out to be to not write anything else. */}
          <button onClick={open} className="btn-primary mt-10 px-7 py-3.5 text-[15px]">
            Open FitFlow
            <ArrowRight size={17} />
          </button>
        </motion.div>
      </div>
    </div>
  )
}
