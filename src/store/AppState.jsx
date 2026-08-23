import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { getEnergy, isEnergy } from '../data/energy.js'

const STORAGE_KEY = 'fitflow.v2'

/**
 * THE ONE SOURCE OF TRUTH for the whole app.
 *
 * There is no server. Every page reads and writes this single object
 * through the useApp() hook, and the whole object is mirrored into
 * localStorage on every change - so a refresh mid-demo loses nothing.
 *
 * HOW MEMORY WORKS, in one paragraph, because it is the question everyone
 * asks: this object is JSON.stringify'd into localStorage every single time it
 * changes, under a key belonging to whoever is signed in — `fitflow.v2::<id>`,
 * where the id comes from services/accounts.js. localStorage is per-browser and
 * per-machine, it survives closing the tab, quitting the browser and rebooting,
 * and it has no expiry. It is *not* synced anywhere, so a different browser or
 * a different laptop is a different person as far as the app is concerned, and
 * "clear browsing data" erases it.
 *
 * There IS an account now, and it is worth being precise about what it does and
 * does not buy, because the honest version is a better answer than the flattering
 * one: it separates two people sharing a laptop, and it keeps their passwords out
 * of storage in plain text. It is not a security boundary — anybody at the
 * keyboard with dev tools can read any account's blob. Nothing is transmitted,
 * there is no server holding anybody's weight, and /you can export the whole
 * object to a file, which is the escape hatch that makes the trade honest.
 *
 * `scope` is the signed-in account's id, handed down by src/Root.jsx. Passing
 * null gives the original un-namespaced key, which is what a save made before
 * accounts existed still lives under.
 */

/**
 * Bumped whenever the SHAPE of freshState changes incompatibly, or when saved
 * data would otherwise be actively wrong. A mismatch throws the save away and
 * starts clean, which replays onboarding once.
 *
 * 4 dropped the seeded fake week. Versions up to 3 shipped seven days of
 * invented history and six invented weigh-ins so the charts had something to
 * draw on first load. That was the wrong call: it put logs on the constellation
 * that the person never earned, which quietly makes every other number on the
 * page suspect. Everything is now empty until it is real.
 *
 * Note what does NOT need a bump: *adding* a key. sanitize() walks the keys of
 * freshState and skips any the save does not have, so goalWeightKg arrived in an
 * older save as its default without throwing anybody's history away. Bumping for
 * that would replay onboarding and wipe a real week for no reason.
 */
const VERSION = 4

const todayKey = () => new Date().toISOString().slice(0, 10)

const dayLabel = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })

/** Minutes of movement in a day, from the two things that produce them. */
const minutesFrom = (completed, jogs) =>
  (completed || []).length * 6 +
  Math.round((jogs || []).reduce((s, j) => s + (j.seconds || 0), 0) / 60)

const freshState = () => ({
  version: VERSION,
  day: todayKey(),
  onboarded: false,
  name: '',
  tone: 'warm', // warm | grounding | playful
  goalLiters: 2.5,
  waterLog: [], // today only: [{ ml, at }]
  energy: 'steady',
  foods: [], // today only
  kcalTarget: 1900,
  completed: [], // exercise ids finished today
  jogs: [],

  // Both start empty and are only ever added to by the person using the app.
  // weights fills up one entry per check-in; history gains one archived row
  // per calendar day, written by load() at the overnight rollover.
  weights: [],
  history: [],

  voiceOn: true,
  messages: [], // Neha chat thread

  // Body inputs for the BMI-driven diet plan. Weight is NOT stored here -
  // it is read from the weights log, so there is only ever one source for it.
  heightCm: 170,
  age: 24,
  body: 'unspecified', // female | male | unspecified
  activity: 'light',
  goal: 'hold',
  planSeed: 0, // rotates the generated meals; the Shuffle button moves this

  // The one number /predict needs, and 0 means "not set" rather than "0 kg".
  //
  // Deliberately opt-in: everything else in the app works without it, and a
  // person who does not want a target weight anywhere near them should not have
  // to look at one. /predict says so on the page.
  goalWeightKg: 0,

  // Movement context.
  //
  // equipment filters WHICH movements are offered - never how hard they are,
  // and there is no longer any "how hard" to filter by: the three effort plans
  // are gone. This only stops the app from suggesting a dumbbell row to
  // somebody standing in a bedroom with no dumbbells. Editable on /move.
  //
  // moveGoal only feeds one line of encouragement on /move. Nothing sets it
  // since the welcome screen stopped asking, so it stays on 'feel-better';
  // wire a picker to it if it should ever vary again.
  equipment: 'none', // none | some | gym
  moveGoal: 'feel-better', // feel-better | stronger | calmer | moving-more

  // Neha reading her replies aloud. Defaults off: audio that starts without
  // being asked for is startling, and on a shared screen it is worse.
  nehaVoice: false,
})

/**
 * WHAT AN ARRAY ELEMENT HAS TO LOOK LIKE TO SURVIVE A LOAD.
 *
 * sanitize() used to check only the top-level type of each key: an array stayed
 * an array, a number stayed a number. That is one layer too shallow, and the gap
 * was a real crash rather than a theoretical one. `weights: [{ date: "2026-05",
 * kg: "78" }]` — a truncated date and a string, which is exactly what you get
 * from a half-written export or a hand-edited file — passed straight through,
 * because it is still an array of objects. /predict then did date arithmetic on
 * it, got NaN, handed NaN to a chart axis, and threw RangeError from inside
 * render. The only error boundary in the app is around the WebGL canvas, so the
 * whole tree unmounted to a white page — and because the bad array had already
 * been mirrored back into localStorage, it did it again on every reload.
 *
 * So each array whose elements get read arithmetically gets a predicate, and a
 * row that fails is dropped. Two rules kept this from becoming its own bug:
 *
 *   1. Only require the fields the app actually reads. Anything else on the
 *      object rides along untouched, so adding a field later needs no change
 *      here and no version bump.
 *   2. When the shape is not certain, check less. `messages` only has to be an
 *      object, because dropping somebody's real chat thread over a guess about
 *      its field names would be worse than the crash this is preventing.
 *
 * Dropping rows silently is deliberate. A malformed row was never data; a blank
 * page is the alternative, and it is worse.
 */
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
/** A real calendar day, not just something shaped vaguely like one. */
const isDay = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00`))

const ELEMENT = {
  // The one that mattered. A weigh-in is a day and a plausible mass; the upper
  // bound is generous rather than judgemental, and only exists so that a typo'd
  // 780 cannot silently stretch every chart axis in the app.
  weights: (e) => isObj(e) && isDay(e.date) && isNum(e.kg) && e.kg > 0 && e.kg < 700,
  history: (e) => isObj(e) && isDay(e.date) && isNum(e.minutes) && isNum(e.kcal) && isNum(e.waterMl),
  waterLog: (e) => isObj(e) && isNum(e.ml) && e.ml >= 0,
  foods: (e) => isObj(e) && isNum(e.kcal),
  jogs: (e) => isObj(e),
  completed: (e) => typeof e === 'string',
  messages: (e) => isObj(e),
}

/**
 * Keep only keys freshState knows about, and only where the type matches.
 *
 * Used on every load and on every import. Without it, one hand-edited export
 * file could put a string where the app expects an array and take down a page
 * on mount, which is a miserable way to lose a demo.
 */
function sanitize(saved) {
  const base = freshState()
  if (!saved || typeof saved !== 'object') return base
  const out = { ...base }
  for (const k of Object.keys(base)) {
    const v = saved[k]
    if (v === undefined || v === null) continue
    if (Array.isArray(base[k]) !== Array.isArray(v)) continue
    if (!Array.isArray(base[k]) && typeof base[k] !== typeof v) continue
    out[k] = Array.isArray(v) && ELEMENT[k] ? v.filter(ELEMENT[k]) : v
  }
  // Sorted once, here, rather than defensively in every consumer. logWeight
  // already keeps the log in order, but an imported file has no such promise and
  // /predict reads weights[0] as "the first reading". Safe by this point because
  // every surviving row is guaranteed to have a string date.
  out.weights.sort((a, b) => a.date.localeCompare(b.date))
  // A level that no longer ships would leave the picker with nothing selected
  // and the accent stuck on the fallback. Migrate rather than wipe: losing a
  // whole profile over one stale string would be a rude trade.
  if (!isEnergy(out.energy)) out.energy = base.energy
  out.version = VERSION
  return out
}

/**
 * Read one account's save.
 *
 * @param {{ key: string, hintName?: string }} where - the storage key to read,
 *   and a name to seed a brand-new profile with (the account's own name), so a
 *   person who has just signed up is greeted by name instead of by nothing.
 */
function load({ key, hintName = '' }) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { ...freshState(), name: hintName }
    const saved = JSON.parse(raw)
    if (saved.version !== VERSION) return { ...freshState(), name: hintName }
    const clean = sanitize(saved)

    // New calendar day? Archive yesterday, then start clean.
    if (clean.day !== todayKey()) {
      const waterMl = clean.waterLog.reduce((s, w) => s + w.ml, 0)
      const kcal = clean.foods.reduce((s, f) => s + f.kcal, 0)
      const minutes = minutesFrom(clean.completed, clean.jogs)
      const archived = {
        date: clean.day,
        label: dayLabel(clean.day),
        waterMl,
        kcal,
        minutes,
        moved: minutes > 0,
      }
      // An untouched day is not archived at all. Writing a row of zeros for a
      // day nobody opened the app would put a flat line on the week chart and
      // a "quiet day" in the copy, which is scorekeeping by accident.
      const worth = waterMl > 0 || kcal > 0 || minutes > 0
      return {
        ...clean,
        day: todayKey(),
        waterLog: [],
        foods: [],
        completed: [],
        jogs: [],
        history: worth ? [...clean.history, archived].slice(-7) : clean.history,
      }
    }
    return clean
  } catch {
    return freshState()
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'profile':
      return { ...state, ...action.patch }
    case 'finishOnboarding':
      return { ...state, ...action.patch, onboarded: true }
    case 'energy':
      return { ...state, energy: action.id }
    case 'logWater':
      return { ...state, waterLog: [...state.waterLog, { ml: action.ml, at: Date.now() }] }
    case 'undoWater':
      return { ...state, waterLog: state.waterLog.slice(0, -1) }
    case 'goalLiters':
      return { ...state, goalLiters: action.liters }
    case 'addFood':
      return { ...state, foods: [...state.foods, action.food] }
    case 'removeFood':
      return { ...state, foods: state.foods.filter((f) => f.uid !== action.uid) }
    case 'kcalTarget':
      return { ...state, kcalTarget: action.kcal }
    case 'body':
      return { ...state, ...action.patch }
    case 'shufflePlan':
      return { ...state, planSeed: state.planSeed + 1 }
    case 'logWeight':
      return {
        ...state,
        weights: [
          ...state.weights.filter((w) => w.date !== todayKey()),
          { date: todayKey(), kg: action.kg },
        ].sort((a, b) => a.date.localeCompare(b.date)),
      }
    case 'goalWeight':
      // 0 clears it. /predict treats that as "no target" and says nothing about
      // dates at all, which is the point of letting it be cleared.
      return { ...state, goalWeightKg: action.kg }
    case 'completeExercise':
      return state.completed.includes(action.id)
        ? state
        : { ...state, completed: [...state.completed, action.id] }
    case 'addJog':
      return { ...state, jogs: [...state.jogs, action.jog] }
    case 'tone':
      return { ...state, tone: action.tone }
    case 'voice':
      return { ...state, voiceOn: action.on }
    case 'nehaVoice':
      return { ...state, nehaVoice: action.on }
    case 'messages':
      return { ...state, messages: action.messages }
    // Restore a profile from an exported file. Sanitised, and onboarding is
    // forced on so a file saved before the first run cannot strand somebody on
    // a dashboard with no name.
    case 'restore':
      return { ...sanitize(action.state), day: todayKey(), onboarded: true }
    case 'reset':
      // Pure on purpose. This used to removeItem() the key as well, which was
      // theatre: the mirror effect below writes the fresh object straight back
      // over it on the very next commit. Deleting an account's data for real is
      // forgetAccount() in services/accounts.js, which is a different question
      // with a different confirm dialog.
      //
      // The name survives, because the account it belongs to does. Blanking it
      // would drop somebody who is still signed in as "Adrika" onto a welcome
      // screen asking who they are, which is not a fresh start, just amnesia.
      return { ...freshState(), name: state.name }
    default:
      return state
  }
}

const Ctx = createContext(null)

/**
 * @param {{ children: any, scope?: string|null, hintName?: string }} props
 *   `scope` is the signed-in account's id; see the note at the top of the file
 *   for why the provider is remounted rather than re-keyed in place.
 */
export function AppProvider({ children, scope = null, hintName = '' }) {
  const storageKey = STORAGE_KEY
  const [state, dispatch] = useReducer(reducer, { key: storageKey, hintName }, load)

  // Mirror state to localStorage. This is the whole "persistence layer".
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      /* private browsing / quota - not worth breaking the app over */
    }
  }, [state, storageKey])

  // Push the chosen energy into CSS custom properties. Everything styled
  // with var(--accent) updates instantly, with no re-render needed.
  useEffect(() => {
    const e = getEnergy(state.energy)
    const root = document.documentElement.style
    root.setProperty('--accent', e.accent)
    root.setProperty('--accent-ink', e.accentInk)
    root.setProperty('--accent-fg', e.accentFg)
    root.setProperty('--accent-rgb', e.rgb)
    root.setProperty('--tempo', String(e.tempo))
  }, [state.energy])

  const value = useMemo(() => {
    const energy = getEnergy(state.energy)
    const waterMl = state.waterLog.reduce((s, w) => s + w.ml, 0)
    const goalMl = Math.round(state.goalLiters * 1000)
    const kcal = state.foods.reduce((s, f) => s + f.kcal, 0)
    const protein = state.foods.reduce((s, f) => s + (f.protein || 0), 0)
    const kg = state.weights.length ? state.weights[state.weights.length - 1].kg : null
    const lastMoved = [...state.history].reverse().find((d) => d.moved)
    const movedToday = state.completed.length > 0 || state.jogs.length > 0

    /**
     * Today, in the same shape as an archived day, appended to the week.
     *
     * This is what makes the charts and the ticker respond while you are
     * standing in front of them: log a glass of water and today's bar grows
     * immediately, instead of nothing moving until tomorrow. `today: true`
     * lets a page label it rather than pretending it is finished.
     */
    const todayRow = {
      date: state.day,
      label: 'Today',
      waterMl,
      kcal,
      minutes: minutesFrom(state.completed, state.jogs),
      moved: movedToday,
      today: true,
    }

    return {
      ...state,
      dispatch,
      /** The exact localStorage key this account's data is written under. */
      storageKey,
      energyMeta: energy,
      /** Scale any animation duration by the current energy tempo. */
      dur: (base) => Number((base * energy.tempo).toFixed(3)),
      waterMl,
      goalMl,
      waterPct: goalMl ? Math.min(100, Math.round((waterMl / goalMl) * 100)) : 0,
      kcal,
      protein,
      kcalPct: state.kcalTarget
        ? Math.min(100, Math.round((kcal / state.kcalTarget) * 100))
        : 0,
      // Archived days only. Today is deliberately NOT counted as missed: the
      // day is not over, and telling somebody at 9am that they have missed
      // today is precisely the nagging this product exists to not do.
      missedDays: state.history.filter((d) => !d.moved).length,
      kg,
      /** Something numeric for the diet maths before anyone has weighed in. */
      kgOrDefault: kg ?? 70,
      lastMovedLabel: lastMoved ? lastMoved.label : null,
      movedToday,
      week: [...state.history, todayRow],
      /** True once there is any logged thing at all, anywhere. */
      hasAnyData:
        state.history.length > 0 ||
        state.weights.length > 0 ||
        state.waterLog.length > 0 ||
        state.foods.length > 0 ||
        state.completed.length > 0 ||
        state.jogs.length > 0,
    }
  }, [state, storageKey])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}

/**
 * Exactly the keys that get written to localStorage. This exists so the /you
 * page can show and export the real saved object rather than a hand-maintained
 * description of it. The key it is written under is not a constant any more —
 * it depends on who is signed in — so it comes through the context as
 * `storageKey` instead.
 *
 * Note what this deliberately is NOT: a second read of localStorage. The /you
 * page rebuilds the saved object from live state using this list, because
 * React runs a child's effects before its parent's — a page that read the
 * storage key directly would render the state from one change ago and quietly
 * report the wrong size. Deriving it from `state` is always current.
 */
export const PERSISTED_KEYS = Object.keys(freshState())
