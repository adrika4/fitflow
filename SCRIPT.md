# FitFlow — the presentation script

Team Solfinders · Adrika Gaur · Shivansh · Siddartha Swain

Read the **bold** lines out loud. The `[bracketed]` lines are what your hands
should be doing. _Italics_ are notes to you, not to the room.

**Timing, honestly:** read in full it's about **four and a half minutes** with
the clicking. Twelve screens plus the whole tech stack doesn't compress into
three without dropping something, so the lines you can lose are marked
_(optional)_ — skipping those gets you to roughly **3:50**, and the note at the
bottom says what else to cut for a hard 3:00. Time it out loud once before you
decide.

Before you start: be signed in already, with the browser sitting on the site's
**root URL** — nothing after the slash — so the opening animation is ready to
play. Have a terminal on a second tab if Siddartha is doing the verify bit.

---

## ADRIKA — the idea (45 seconds)

**"FitFlow is a fitness app for people who are not already fit."**

_Pause. That line is the whole pitch._

**"Every fitness app we tried is built for someone who already works out, and it
punishes you when you don't show up. Usually with a streak — that number
counting your perfect days.**

**A streak is a number that can be destroyed. The day it breaks is the day most
people quit, because now the app is a record of failing.**

**So FitFlow has no streaks. Anywhere. Not as points, not as badges, not as a
ring you have to close. It meets people where they are, not where they think
they should be."**

`[Reload the root URL. The opening mark draws itself — a ring closing, a pulse
running through it — then moves on to Today by itself. Don't touch anything;
a click skips it.]`

**"No sign-up wall, no quiz about your goals. It opens, and you're in."**

---

## SHIVANSH — the tour (1 min 45)

_Fast. One line per screen. Don't linger anywhere._

**"Today. One thing to focus on, big — not a wall of numbers."**

`[Point at the energy row.]`

**"First it asks how much you've got: Steady, Bright, or Full-send. That one
choice retunes the whole app — colour, glow, animation speed. Low energy day,
calmer app."**

`[Move.]`

**"Move. Tell it your equipment — nothing, some, or a gym — and it only offers
what you can actually do. There's a timer, and a voice coaching you through
it."**

`[Water, then Food.]`

**"Water and Food — tap to log, tap to undo."** _(optional)_

`[Scan a label.]`

**"Scan a label. Hold a barcode to the webcam and it looks the product up in
Open Food Facts. Or type the number, because cameras fail."**

`[Meal plan.]`

**"Meal plan, built from your height, age and weight. Shuffle it if you like."**
_(optional)_

`[Jog.]`

**"Jog, on a real map."**

**"This route is scripted, and here's why — a laptop has no GPS chip, so live
tracking on stage is a dot that teleports. Honest beats fake."** _(optional —
but keep it if anyone looks suspicious about the map)_

`[Neha.]`

**"Neha, the companion. Real AI, in the tone you picked. She reads her replies
out loud."**

`[Your sky. Slow down here — this is the good one.]`

**"Your sky, our reward system. Every glass of water, every workout puts a star
up. This screen can only add. Skip a month and it's exactly as bright as you
left it — and there's no total anywhere, because a count is a score even when it
only goes up."**

`[This week, then Looking ahead.]`

**"This week is your wrap: what you did, never what you missed. And Looking
ahead predicts when you'll reach a goal weight — a range, never a deadline. If
the target is unhealthy it refuses, and points you to a dietitian."**

`[You.]`

**"And You — export everything to a file, or delete all of it."**

---

## SIDDARTHA — how it's built (1 min 15)

**"React 18, Vite, Tailwind, React Router, Framer Motion."**

**"Charts are Recharts, the aurora behind every page is real 3D in Three.js with
a CSS fallback, and the map is Leaflet."** _(optional)_

**"There's no backend. No server, no database, no account on our side. The whole
app is one object in a reducer, mirrored into your browser's own storage.
Nothing you log leaves your laptop."**

**"There is a sign-in, so two people can share a machine. We never store the
password — only a salted hash, a hundred and twenty thousand rounds. Slow on
purpose, so guessing is expensive."**

**"Four of our five data sources are free and need no key: Open Food Facts,
wger, Open-Meteo, Quotable. Only Neha needs one, and that's Groq."**

**"Two things we wrote ourselves rather than installing. The barcode reader is
our own EAN-13 decoder, reading pixels straight off the video. And the voice is
the browser's own speech engine — no key, works offline."** _(optional)_

`[Run `npm run verify`.]`

**"And one command checks all of it. Fourteen tests — imports, routes, styling.
Four of them run real code: nine fake logs through the predictor, real barcodes
decoded, and proof that no password is sitting in storage. Two seconds, and we
don't ship on a red one."**

---

## ADRIKA — the close (25 seconds)

**"So, what makes it different, in three lines.**

**Nothing to break — no streak, no score, no total, anywhere in the app.**

**Nothing to judge you — it shows what you did, never what you missed.**

**Nothing to send — no server, no account, no data leaving your browser.**

**Every other fitness app is a scoreboard. This one is a companion. Thank you."**

---

## Cutting it down

**For about 3:50** — skip every line tagged _(optional)_ and click through
Water, Food and Meal plan without narrating them. Five paragraphs and three
fewer stops, and it loses no feature a judge would ask about.

**For a hard 3:00** — do the above, then take Adrika's close down to its last
two lines and drop Siddartha's stack list to just the first sentence. If you
still need a few seconds, the jog explanation goes next. Keep `npm run verify` if
you possibly can; it's the strongest technical moment you have.

**If you get cut off mid-tour**, the four screens that carry the whole argument
are **Today, Your sky, Neha, and Looking ahead**: one focus, a reward that can't
break, a companion, and a prediction that won't lie to you.

## One-sentence answers, if a judge interrupts

- **What is it?** A fitness app for people who aren't already fit.
- **What's the twist?** No streaks, no scores, nothing you can fail at.
- **Why does that matter?** The broken streak is the moment people quit.
- **Where's the data?** In your browser. There is no server.
- **Is the AI real?** Yes, Groq. The other four data sources are free open APIs.
- **How do you know it works?** `npm run verify` — fourteen checks, two seconds.
- **Who built what?** Say it plainly; don't oversell. `JUDGE-BRIEF.md` §10 has
  the honest wording for the illustrations and the animation library.
