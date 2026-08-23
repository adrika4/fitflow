/**
 * SEED A DEMO ACCOUNT — paste this into the browser console.
 *
 * Why this exists: FitFlow starts genuinely empty. Nothing is invented for you,
 * which is the right call for a real user and a problem for anyone trying to
 * capture the UI — half the screens would import into Figma showing "Not yet"
 * and an empty chart. /predict in particular refuses to answer until it has
 * enough weigh-ins spread over enough days, by design.
 *
 * So this fills one account with three weeks of plausible history: a downward
 * weight trend the predictor will actually answer, seven archived days, a logged
 * plate, a jog, and a short conversation with Neha. Every screen then has
 * something real to draw.
 *
 * ── HOW TO USE ────────────────────────────────────────────────────────────
 *   1. Start the app (npm run dev) and sign in — make an account through the
 *      form as normal. This script does not create accounts, on purpose: the
 *      password hashing belongs in the app, not in a fixture.
 *   2. Open the browser console on the running app (F12 → Console).
 *   3. Paste this whole file. Press Enter.
 *   4. The page reloads itself with the data in place.
 *
 * ── TO UNDO ───────────────────────────────────────────────────────────────
 *   "Forget everything" on the You page, or run: __fitflowSeed.clear()
 *
 * Nothing here touches the account list, so your sign-in still works and no
 * other account is affected. It writes to exactly one key: the active account's
 * own data key.
 */
;(() => {
  const BOOK_KEY = 'fitflow.accounts'
  const DATA_BASE = 'fitflow.v2'
  const VERSION = 4 // must match VERSION in src/store/AppState.jsx

  const DAY = 86400000
  const iso = (d) => new Date(d).toISOString().slice(0, 10)
  const today = iso(Date.now())
  const back = (n) => iso(Date.now() - n * DAY)
  const label = (d) =>
    new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })

  /** Which account is signed in right now. */
  function activeKey() {
    let book
    try {
      book = JSON.parse(localStorage.getItem(BOOK_KEY) || 'null')
    } catch {
      book = null
    }
    const id = book && book.activeId
    if (!id) {
      throw new Error(
        'No account is signed in. Sign in through the app first, then run this again.'
      )
    }
    return `${DATA_BASE}::${id}`
  }

  /**
   * Twenty-two weigh-ins over three weeks, drifting down about 0.45 kg a week
   * with a little scale noise on top.
   *
   * The noise matters: a mathematically perfect line makes the predictor's
   * confidence band collapse to almost nothing, which looks impressive and is a
   * lie. Real scales wobble, and the range on /predict should show that.
   */
  const weights = Array.from({ length: 22 }, (_, i) => {
    const ago = 21 - i
    const trend = 79.4 - (0.45 * (21 - ago)) / 7
    const wobble = Math.sin(i * 2.3) * 0.28
    return { date: back(ago), kg: Math.round((trend + wobble) * 10) / 10 }
  })

  /** Seven archived days. Two of them quiet, because quiet days are the point. */
  const history = [6, 5, 4, 3, 2, 1].map((ago, i) => {
    const quiet = i === 1 || i === 4
    const minutes = quiet ? 0 : [18, 0, 24, 30, 12, 0][i] || 20
    return {
      date: back(ago),
      label: label(back(ago)),
      waterMl: quiet ? 900 : [2100, 900, 2400, 2600, 1800, 1200][i] || 2000,
      kcal: quiet ? 1450 : [1820, 1450, 1910, 1760, 1680, 1520][i] || 1800,
      minutes,
      moved: minutes > 0,
    }
  })

  const state = {
    version: VERSION,
    day: today,
    onboarded: true,
    name: 'Adrika',
    tone: 'warm',

    goalLiters: 2.5,
    waterLog: [
      { ml: 250, at: Date.now() - 5 * 3600000 },
      { ml: 500, at: Date.now() - 3 * 3600000 },
      { ml: 250, at: Date.now() - 90 * 60000 },
      { ml: 500, at: Date.now() - 20 * 60000 },
    ],

    energy: 'steady',
    kcalTarget: 1900,
    foods: [
      {
        uid: 'seed-oats',
        name: 'Rolled oats',
        brand: '',
        grams: 60,
        kcal: 227,
        protein: 10,
        carbs: 40,
        fat: 4,
      },
      {
        uid: 'seed-curd',
        name: 'Curd, plain',
        brand: '',
        grams: 200,
        kcal: 122,
        protein: 7,
        carbs: 9,
        fat: 6,
      },
      {
        uid: 'seed-dal',
        name: 'Dal, cooked',
        brand: '',
        grams: 250,
        kcal: 290,
        protein: 18,
        carbs: 42,
        fat: 4,
      },
    ],

    // Two of the three movements in the session, so /move shows real progress
    // without looking finished. Ids must exist in src/data/exercises.js.
    completed: ['jumpingjacks', 'pushups'],
    jogs: [{ km: 2.4, seconds: 1080, at: Date.now() - 26 * 3600000 }],

    weights,
    history,

    voiceOn: true,
    nehaVoice: false,
    messages: [
      { id: 1, role: 'user', text: "I skipped the whole week and I feel awful about it" },
      {
        id: 2,
        role: 'neha',
        text: "A skipped week isn't a debt — there's nothing here keeping score of it. What sounds manageable today, even if the answer is a ten minute walk?",
        source: 'seeded',
      },
      { id: 3, role: 'user', text: 'ten minutes I can do' },
      {
        id: 4,
        role: 'neha',
        text: "Then that's the whole plan. Come back and tell me how it went if you feel like it.",
        source: 'seeded',
      },
    ],

    heightCm: 168,
    age: 21,
    body: 'unspecified',
    activity: 'light',
    goal: 'hold',
    planSeed: 2,

    // Reachable, and above the healthy floor for 168 cm — so /predict answers
    // with a range instead of refusing. Set this to 45 to capture the refusal.
    goalWeightKg: 72,

    equipment: 'some',
    moveGoal: 'feel-better',
  }

  const key = activeKey()
  localStorage.setItem(key, JSON.stringify(state))

  window.__fitflowSeed = {
    key,
    state,
    clear() {
      localStorage.removeItem(key)
      location.reload()
    },
  }

  console.log(
    `%cFitFlow seeded%c  →  ${key}\n` +
      `${weights.length} weigh-ins over 21 days · ${history.length} archived days · ` +
      `${state.foods.length} foods · 1 jog · ${state.messages.length} messages\n` +
      `Undo with __fitflowSeed.clear()`,
    'background:#34d399;color:#04150e;padding:2px 6px;border-radius:4px;font-weight:600',
    'color:#8CA89A'
  )

  setTimeout(() => location.reload(), 400)
})()
