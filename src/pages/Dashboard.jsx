import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Plus,
  Apple,
  Salad,
  Telescope,
  CloudSun,
  Droplets,
  RefreshCw,
} from 'lucide-react'
import Page, { riseIn, stagger } from '../components/Page.jsx'
import TiltCard from '../components/TiltCard.jsx'
import ProgressRing from '../components/ProgressRing.jsx'
import EnergyPicker from '../components/EnergyPicker.jsx'
import LottieBox from '../components/LottieBox.jsx'
import { useApp } from '../store/AppState.jsx'
import { SESSION } from '../data/session.js'
import { getExercise } from '../data/exercises.js'
import { QUOTES } from '../data/quotes.js'
import { greeting } from '../services/neha.js'
import { useWeather, useQuote, refreshQuote } from '../hooks/useLive.js'

/**
 * TODAY — one big thing, three small ones, and nothing else.
 *
 * This page used to hold nine elements: a focus card, an energy picker, a
 * rotating quote panel, a water ring, a food bar with a target, a meal-plan
 * link, a weather pill and a marquee of the week. Every one of them was
 * defensible on its own and together they were a control panel — which is the
 * Strava problem exactly. Strava's home screen is not badly made, it is made
 * for somebody who already knows what they want. A person who has not
 * exercised in two weeks opens that and closes it.
 *
 * So the page answers one question — "what do I do right now?" — with a visual
 * hierarchy steep enough that you cannot get it wrong. The left column is one
 * enormous tile with the movement itself animating dead centre of it. The right
 * column is three small things you might also want, and the water ring, which
 * is the only thing on the page you can finish without leaving it.
 *
 * Two deliberate restraints in the art:
 *
 *   The figure is the first movement of your own session, so the picture is
 *   literally what the button does. Nothing decorative stands in for it.
 *
 *   The meditating woman behind the page is heavily blurred and parked on her
 *   first frame. She was recognisable and moving here, and a person doing yoga
 *   behind your buttons pulls the eye off the buttons. Blurred she is coloured
 *   atmosphere, which is all a background should be — and frozen she costs
 *   nothing to render, because CSS blur on a live SVG repaints every frame.
 */

const partOfDay = () => {
  const h = new Date().getHours()
  if (h < 5) return 'Late night'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const longDate = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

/**
 * One of the two small tiles. Icon first, name under it, one line of context.
 *
 * Icon-led rather than a wide row with a chip on the left, because a row that
 * spans the column is mostly empty space and reads as a list item — something
 * to scan past. A tile with a 52px symbol in it reads as a thing to press.
 * The label stays: an unlabelled apple is a guessing game, and this app is
 * supposed to be the easy one.
 */
function IconTile({ to, icon: Icon, label, hint }) {
  return (
    <Link
      to={to}
      className="card-flat group flex flex-col gap-4 px-5 py-5 transition hover:border-white/[0.14] hover:bg-white/[0.07]"
    >
      <span
        className="grid h-[52px] w-[52px] place-items-center rounded-2xl transition-transform group-hover:scale-105"
        style={{
          background: 'rgba(var(--accent-rgb),.15)',
          color: 'var(--accent-ink)',
        }}
      >
        <Icon size={26} strokeWidth={1.9} />
      </span>
      <span className="block">
        <span className="block font-display text-[17.5px] leading-tight">
          {label}
        </span>
        <span className="mt-1 block text-[12.5px] leading-snug text-muted">
          {hint}
        </span>
      </span>
    </Link>
  )
}

export default function Dashboard() {
  const {
    name,
    energy,
    foods,
    kcal,
    goalWeightKg,
    waterMl,
    goalMl,
    waterPct,
    missedDays,
    energyMeta,
    dispatch,
    dur,
  } = useApp()

  const weather = useWeather()
  const live = useQuote()
  const [pulled, setPulled] = useState(null)
  const line = pulled || live || QUOTES[0]

  /* There is one session for everybody — no beginner, no advanced, nothing to
     pick before you are allowed to start. session.js still holds its real
     shape (how many rounds, how long the rests are, which movements are in
     it), because the numbers on the button have to be true. The figure is the
     first movement of that session, so the picture is literally what the
     button does. */
  const first = useMemo(() => getExercise(SESSION.exercises[0]), [])

  return (
    <Page>
      {/* Atmosphere, not illustration. See the note at the top of the file for
          why she is blurred and why she is not playing. */}
      <div
        className="pointer-events-none absolute right-[-8%] top-[16%] -z-10 hidden w-[46vw] max-w-[680px] lg:block"
        style={{ filter: 'blur(22px)' }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(var(--accent-rgb),.18) 0%, rgba(var(--accent-rgb),.05) 52%, transparent 74%)',
          }}
        />
        <LottieBox
          src="/lottie/meditate.json"
          playing={false}
          loop
          className="relative h-auto w-full opacity-[0.14]"
          fallback={<div className="aspect-square w-full opacity-20" />}
        />
      </div>

      {/* ── Who and when ─────────────────────────────────────────── */}
      <motion.div variants={stagger} initial="hidden" animate="show">
        <motion.p variants={riseIn} className="eyebrow">
          {longDate()}
        </motion.p>
        <motion.h1
          variants={riseIn}
          className="mt-3 font-display text-[clamp(2.4rem,4.2vw,3.4rem)] font-semibold leading-[1.02]"
        >
          {partOfDay()}
          {name ? `, ${name}` : ''}.
        </motion.h1>
        <motion.p
          variants={riseIn}
          className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-muted"
        >
          {greeting({ name, energy, missedDays })}
        </motion.p>
      </motion.div>

      {/* ── The one control, kept above the tiles ─────────────────── */}
      <section className="mt-8">
        <p className="eyebrow">How is today going?</p>
        <div className="mt-3 max-w-[640px]">
          <EnergyPicker showHint={false} />
        </div>
      </section>

      {/* ── One big thing, three small ones ──────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: dur(0.5), delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 grid gap-5 lg:grid-cols-[1.28fr_1fr]"
      >
        {/* THE BIG ONE. Twice the area of anything else, twice the type size,
            and the only filled button in view. */}
        <TiltCard angle={3}>
          <div className="glass relative flex min-h-[544px] flex-col overflow-hidden p-9">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(120% 100% at 84% 14%, rgba(var(--accent-rgb),.26) 0%, rgba(var(--accent-rgb),.08) 46%, transparent 76%)',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg, rgba(5,16,11,.9) 0%, rgba(5,16,11,.55) 46%, rgba(5,16,11,.04) 80%, transparent 100%)',
              }}
            />

            <div className="relative">
              <p className="eyebrow">Start here</p>
              <h2 className="mt-2.5 font-display text-[clamp(2rem,3vw,2.7rem)] font-semibold leading-[1.04]">
                Today’s movement
              </h2>
              <p className="mt-3.5 max-w-[30ch] text-[15.5px] leading-relaxed text-muted">
                {SESSION.blurb}
              </p>
            </div>

            {/* Dead centre of the card, and big. `my-auto` makes the leftover
                space split evenly above and below it, so the figure is
                genuinely centred between the words and the button rather than
                just sitting somewhere in the middle. */}
            <div className="pointer-events-none relative mx-auto my-auto w-[64%] max-w-[300px] py-5">
              <div
                className="absolute left-1/2 top-1/2 h-[128%] w-[128%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(var(--accent-rgb),.28) 0%, rgba(var(--accent-rgb),.08) 54%, transparent 76%)',
                }}
              />
              <LottieBox
                src={first.lottie}
                playing
                loop
                speed={energyMeta.lottieSpeed}
                className="relative h-auto w-full"
                fallback={<div className="animate-breathe aspect-square w-full" />}
              />
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <Link to="/move" className="btn-primary">
                Start moving
                <ArrowRight size={17} />
              </Link>
              <span className="pill">
                {SESSION.rounds} rounds · about {SESSION.minutes} min
              </span>
              {weather && (
                <span className="pill" title={`${weather.place} · ${weather.source}`}>
                  <CloudSun size={13} />
                  {weather.tempC === null
                    ? weather.line
                    : `${Math.round(weather.tempC)}° · ${weather.label}`}
                </span>
              )}
            </div>
          </div>
        </TiltCard>

        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-3.5">
            <IconTile
              to="/food"
              icon={Apple}
              label="Food"
              hint={foods.length ? `${foods.length} today · ${kcal} kcal` : 'Log what you ate'}
            />
            <IconTile
              to="/plan"
              icon={Salad}
              label="Meal plan"
              hint="A day built around you"
            />
            {/* Third tile rather than a fourth row: the right column's height is
                set by the big card on the left, so widening this grid to three
                keeps the two columns level. */}
            <IconTile
              to="/predict"
              icon={Telescope}
              label="Looking ahead"
              hint={
                goalWeightKg
                  ? `Toward ${goalWeightKg} kg`
                  : 'How long to your target'
              }
            />
          </div>

          {/* NEHA — a face, not a button.
              No icon chip, no CTA, no border doing the talking: the card is her
              portrait with her name written over the bottom of it. Held at just
              over half opacity so she is a presence in the corner of the page
              rather than the loudest thing on it, and she brightens when you
              point at her, which is the whole idea of her. */}
          <Link
            to="/neha"
            className="group relative h-[212px] overflow-hidden rounded-card border border-white/[0.07] bg-white/[0.035] transition hover:border-white/[0.14]"
            aria-label="Talk to Neha"
          >
            <div
              className="pointer-events-none absolute left-1/2 top-[38%] h-[210px] w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(var(--accent-rgb),.24) 0%, rgba(var(--accent-rgb),.08) 56%, transparent 76%)',
              }}
            />
            <LottieBox
              src="/lottie/neha.json"
              playing
              loop
              speed={energyMeta.lottieSpeed}
              className="absolute inset-x-0 top-1 h-[72%] w-full opacity-[0.55] transition duration-500 group-hover:scale-[1.03] group-hover:opacity-90"
              fallback={
                <div className="animate-breathe absolute inset-x-16 top-5 aspect-square rounded-full opacity-50" />
              }
            />
            {/* Scrim, so her name is readable over whatever she is doing. */}
            <div
              className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-10"
              style={{
                background:
                  'linear-gradient(to top, rgba(5,16,11,.94) 0%, rgba(5,16,11,.68) 48%, transparent 100%)',
              }}
            >
              <p className="font-display text-[19px] leading-tight">Talk to Neha</p>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">
                Ask her anything. She keeps no score.
              </p>
            </div>
          </Link>

          {/* Water is here rather than behind a tile because it is the one
              thing you can finish without leaving the page. One tap, ring
              moves. */}
          <div className="card flex flex-1 items-center gap-6">
            <ProgressRing value={waterPct} size={100} stroke={10}>
              <div>
                <p className="num font-display text-[19px] leading-none">
                  {waterPct}%
                </p>
              </div>
            </ProgressRing>
            <div className="flex-1">
              <p className="eyebrow">Water</p>
              <p className="num mt-1.5 font-display text-[22px] leading-none">
                {(waterMl / 1000).toFixed(2)}
                <span className="text-[13px] text-muted">
                  {' '}
                  / {(goalMl / 1000).toFixed(1)} L
                </span>
              </p>
              <div className="mt-3.5 flex gap-2">
                <button
                  onClick={() => dispatch({ type: 'logWater', ml: 250 })}
                  className="btn-ghost px-4 py-2 text-[13.5px]"
                >
                  <Plus size={14} />
                  250 ml
                </button>
                <Link to="/water" className="btn-ghost px-4 py-2 text-[13.5px]">
                  <Droplets size={14} />
                  Open
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* One quiet line, no card, no icon. This is all that is left of the
          quote panel — it keeps the live Quotable call in the demo without
          spending a whole card on it. Delete these ten lines if you want the
          page barer still. */}
      {line?.text && (
        <div className="mt-8 flex flex-wrap items-baseline gap-3">
          <p className="text-[13.5px] italic leading-relaxed text-muted">
            “{line.text}”{line.by ? ` — ${line.by}` : ''}
          </p>
          <button
            onClick={async () => setPulled(await refreshQuote())}
            className="inline-flex items-center gap-1.5 text-[12.5px] text-muted/70 transition hover:text-ink"
          >
            <RefreshCw size={11} />
            Another
          </button>
        </div>
      )}
    </Page>
  )
}
