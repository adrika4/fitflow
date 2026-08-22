# FitFlow — everything you need to explain it

Read this once end to end. By the last page you should be able to answer any question a judge asks without opening the code.

---

## 1. What the product is, in one breath

FitFlow is a fitness app for people who have already quit three fitness apps. It never keeps score. There are no streaks, no grades, no "you missed 4 days," no leaderboard. You tell it what kind of energy you have today and the whole interface — colour, speed, the coach's tone of voice, even how fast the little figure moves — adjusts to match.

The one-line pitch: **"A fitness platform that meets people where they are, not where they think they should be."**

The thing that makes it a *product* rather than a screen: that sentence is implemented, not just written on the landing page. Section 6 explains how.

---

## 2. The tech stack

**The core three**

| Thing | Version | What it does | Why this one |
|---|---|---|---|
| **React** | 18.3.1 | Builds the interface out of reusable components | Industry standard; the whole team can read it |
| **Vite** | 5.4 | Dev server + build tool | Starts in under a second, hot-reloads instantly |
| **Tailwind CSS** | 3.4.x | Styling, written as classes in the markup | Design tokens live in one config file, so the palette is changeable in one place |

Tailwind is **pinned to 3.4 on purpose.** Version 4 ignores `tailwind.config.js`, and that file holds our entire colour palette. If someone runs `npm install tailwindcss@latest` the site loses its colours. Worth knowing if it breaks on a different laptop.

**Motion and graphics**

- **Framer Motion 11** — every fade, slide and stagger. Chosen because its durations can be multiplied by a variable, which is what lets the energy setting speed the whole UI up or down.
- **Three.js 0.169** with **@react-three/fiber 8.17** and **@react-three/drei 9.114** — the real 3D layer. This is WebGL, i.e. actual GPU rendering, not a background image. Fiber is held at version 8 deliberately: **version 9 requires React 19** and would break the build.
- **lottie-react 2.4** — plays the vector animations (the exercise figures, the meditating woman, the water drop).
- **react-parallax-tilt** — cards that tip slightly toward the cursor.

**Data and pages**

- **react-router-dom 6.28** — page navigation without full reloads.
- **Recharts 2.13** — the weekly bar charts.
- **Leaflet 1.9.4** + **react-leaflet 4.2.1** + OpenStreetMap tiles — the jog map.
- **lucide-react 0.460** — all 102 icons.

**No state library.** No Redux, no Zustand. One React context with a reducer, in `src/store/AppState.jsx`. Adding a dependency for state in an app this size is a cost with no benefit, and it's a defensible answer if a judge asks.

**Size of the thing:** 60 source files, 12 pages plus a welcome screen and a sign-in screen, about 129 internal imports. All of it runs from `npm run dev`.

**Commands you might need on stage**

```
npm install      # once
npm run dev      # the dev server, opens on localhost
npm run verify   # 12 offline self-checks, prints CLEAN
npm run assets   # confirms all 7 animation files are present
npm run build    # production bundle
```

---

## 3. The map of the app

`src/Root.jsx` decides whether you are looking at the sign-in screen or the app. `src/App.jsx` defines the routes inside the app: `/` is the welcome screen and stands alone; the other twelve live inside a shared shell (sidebar + background) so navigating between them never redraws the graphics. The router sits *above* the sign-in gate, which is why a bookmarked `/predict` still takes you there after you sign in.

| Route | Page file | What it's for |
|---|---|---|
| — | `SignIn.jsx` | A name and a password. Nothing else. |
| `/` | `Welcome.jsx` | The pitch. One button. Asks nothing. |
| `/today` | `Dashboard.jsx` | Home. Four tiles and the water ring. |
| `/move` | `Workouts.jsx` | Pick a movement, run the timer. |
| `/water` | `Hydration.jsx` | Log a glass. |
| `/food` | `Nutrition.jsx` | Search and log food. |
| `/plan` | `DietPlan.jsx` | Calculated targets and a generated day of meals. |
| `/scan` | `Scan.jsx` | Barcode scanner + nutrition label. |
| `/jog` | `JogTracker.jsx` | Map, distance, pace, voice coach. |
| `/neha` | `Chat.jsx` | The AI companion. |
| `/sky` | `Sky.jsx` | The reward — a constellation. |
| `/week` | `WeeklyWrap.jsx` | Charts for the last seven days. |
| `/predict` | `Predict.jsx` | How long to your target weight — as a range of weeks, never a date. |
| `/you` | `You.jsx` | Your saved data, in the open. |

The sidebar's twelve links come from one array in `Sidebar.jsx`, so a route and its nav entry can never drift apart.

---

## 4. How one page knows what another page did

This is the question judges ask most, and the answer is short: **there is one shared object, and every page reads and writes the same one.**

`src/store/AppState.jsx` holds the whole app's state — about 26 saved values. Every page gets at it through a hook, `useApp()`. Nothing is passed down through layers of components, and no page talks to another page directly.

Concretely, when you log a glass of water on `/water`:

1. The page calls `dispatch({ type: 'water', ml: 250 })`.
2. The **reducer** — one function with 21 cases — produces a new state with that glass added to `waterLog`.
3. Every page currently on screen re-renders with the new number. The water ring on `/today` was reading the same value, so it moves too.
4. An effect writes the whole object to the browser's **localStorage**, under the key belonging to whoever is signed in: `fitflow.v2::<account id>`.

That last step is the memory. Close the tab, reopen it tomorrow, sign back in, the data is still there — no server and no database. On startup the app reads that key, runs it through a `sanitize()` function that keeps only keys it recognises with the right types, and starts from it. A saved file that's been corrupted or hand-edited can't crash the app; it just loses the bad key.

**One key per person.** The account id in that key is the whole of the login's job. Two people sharing a laptop were sharing one weight log, which is worse than having no login at all, so each account gets its own blob and switching accounts remounts the provider so the wrong one can never be half-loaded. The account list itself is `fitflow.accounts`: a name, 16 random bytes of salt, and a PBKDF2-SHA256 digest of the password at 120,000 iterations. **The password is never stored** — `npm run verify` creates real accounts and then searches every stored byte for it, so that claim is tested rather than asserted. What it deliberately is *not* is a security boundary, and the sign-in screen says so in as many words: anyone who can open dev tools can read any account's data. It stops your flatmate clicking into your log. It does not stop an attacker with the machine, and pretending otherwise would be the dishonest kind of login.

**Derived values.** Seventeen more values are *calculated* from the saved ones every render — water percentage, minutes moved, the week's rows, the constellation's stars. These are never stored. That matters: it means the reward sky can't ever disagree with the logs, because it *is* the logs, counted a different way. If a judge asks "what happens if the two get out of sync" the answer is that there is only one copy.

**Where to point during the demo:** the `/you` page. It prints the literal JSON that's saved, names the storage key, shows the byte size, and lets you export it to a file and import it back. That page exists so that "how does it remember me?" is answered by showing, not explaining.

---

## 5. How the graphics are made

Four layers, back to front. Understanding these four means you can answer anything about the look.

**Layer 1 — the dark canvas.** The page background is near-black, `#05100B`. Every panel on top of it is *translucent white* at 3–11% opacity with a 1px lighter line along its top edge. That's why the cards look like frosted glass. It is also why you'll see `bg-white/[0.05]` in the code on a dark site — that's correct dark-theme technique, not a leftover from a light theme.

**Layer 2 — the WebGL aurora.** `src/three/` holds a real Three.js scene: `Aurora.jsx`, `Particles.jsx`, `ShapeField.jsx`, plus `Scene.jsx` which hosts them. This runs on the GPU and drifts slowly and continuously — it is not a video and not a static gradient. Three safety features worth mentioning because they're the difference between a demo and a product:

- a **capability check** — if the machine has no WebGL, it silently swaps in `CssOrb.jsx`, a pure-CSS fallback, and the page looks fine;
- an **error boundary** — if the GPU context dies mid-session the app doesn't;
- a **reduced-motion guard** — if the operating system says "I get motion sick," the animation stops. That's an accessibility decision, and it's a good thing to say out loud.

`Scene.jsx` takes a `fade` prop that applies a soft radial mask, so a canvas placed inside a card can never show a hard square edge.

**Layer 3 — CSS gradient washes.** `GradientMesh.jsx` plus a few very large, very soft radial gradients. These do most of the actual colour work. They're cheap, they don't touch the GPU, and they're what makes the aurora feel like it fills the page rather than sitting in a box.

**Layer 4 — the Lottie figures.** `LottieBox.jsx` plays JSON vector animations: the three exercise figures, the meditating woman, the water drop, Neha's portrait, the jogger. Vector, so they stay sharp at any size, and small — the largest is 117 KB.

`LottieBox` does three non-obvious things that are worth knowing:

- **It strips full-canvas solid layers at runtime.** Several of these files ship with a 720×720 `#f5f5f5` rectangle behind the figure. On a near-black page that's a glaring white box. Rather than editing seven files by hand, the component detects `ty:1` solid layers covering the whole artboard and removes them as it loads — so any animation added later gets the same treatment automatically. **This is the fix for the white rectangle you saw behind Jumping squats.**
- **It pauses in place** rather than resetting, which is what makes hover-to-play work with no extra code.
- **It only rewinds when a `resetKey` changes**, which is how the water animation replays from frame zero every single time you log a glass instead of only once.

**And the cursor.** `CursorTrail.jsx` draws bright glows anchored to the live pointer position every frame, using additive `lighter` blending so overlapping glows brighten rather than muddy.

---

## 6. The energy system — the one thing to lead with

This is the most interesting thing in the project and the part that most deserves a judge's attention.

At the top of `/today` there are three choices: **Steady**, **Bright**, **Full-send**. Picking one writes CSS custom properties — `--accent`, `--tempo` and friends — onto the document root. Because they're CSS variables, *everything* downstream changes at once:

| What changes | Steady | Bright | Full-send |
|---|---|---|---|
| Accent colour | emerald `#34D399` | cyan `#22D3EE` | amber `#FBBF24` |
| UI motion tempo | 1.0 | 0.85 | 0.72 (faster) |
| Exercise animation speed | 1.0× | 1.25× | 1.5× |
| Aurora hue and rotation | cool, slow | — | hot, fast |
| Neha's speaking rate | slower | — | quicker |

One choice, five systems. The whole page changes temperature. **That is the tagline made mechanical** — on a quieter day the product itself slows down and cools off, and on a big day it speeds up and heats up.

Two deliberate details: Steady is both the default *and* the floor, so the app never starts you at "low." And there used to be a fourth level below Steady called "Low-key" — it was removed because the label itself was mildly insulting. That's a good answer to "what did you cut and why."

---

## 7. The barcode scanner — your best engineering story

Go to `/scan`, point the webcam at any grocery packet, and it reads the barcode and pulls up the nutrition label. Or type the thirteen digits.

Why this is worth talking about: **the browser has a built-in barcode reader, and it does not exist on Windows.** The Shape Detection API (`BarcodeDetector`) is only implemented on Android, macOS and ChromeOS. On Chrome and Edge for Windows the constructor is simply absent — so on most laptops in the room, the camera button would be dead.

The two normal fixes are to ship a 300–600 KB WebAssembly library, or to tell the user their browser is wrong. We did neither. `src/services/ean.js` is a **from-scratch EAN-13 / UPC-A / EAN-8 decoder in about 300 lines of JavaScript, with zero dependencies and zero bundle cost.** The app uses the browser's native decoder where it exists and falls back to ours everywhere else, and a pill on the page tells you which one is running.

How it works, in plain language: a grocery barcode is always exactly 95 "modules" wide, where a module is the width of the thinnest bar, and always exactly 59 alternating light-and-dark runs. So the decoder never measures pixels against an absolute — it measures the runs *against each other* and normalises every digit to seven modules. That's why distance and zoom don't matter. The thirteenth digit isn't printed as bars at all; it's encoded in *which* of two alphabets each of the left-hand digits uses. And a mod-10 check digit at the end is what stops a shelf edge from decoding as a product.

If a judge is technical, the honest headline is: **the hard part wasn't the maths, it was resolution.** Pixels per module = frame width × how much of the width the barcode fills ÷ 95, and the decoder needs about three. A camera left at its default 640×480 can never reach that at a comfortable distance, so the app explicitly asks for 1920×1080 and reads the frame at full size. The scan page shows the frames it has examined and the resolution the camera actually agreed to, so "is it even looking?" is answerable from the screen instead of being a mystery.

---

## 8. Neha, the companion

`/neha` is a chat with a coach who is warm and never scolds. Three things to know:

**She has a fallback.** If there's no API key, or the network is down, or the model refuses, she answers from eight hand-written replies and the pill under the chat says so. **She is never silent and never crashes.** For a hackathon demo on venue wifi, this is the feature that saves you.

**She doesn't pick her own model, and she doesn't hard-code one.** She asks the provider which models the key can actually use and chooses. This exists because a hard-coded model id got retired and broke her — the error was literally "the model does not exist." Never pinning an id means that can't happen again.

**She speaks.** `src/services/voice.js` uses the browser's own `speechSynthesis` — nothing is uploaded to make sound. The Web Speech API has no gender field, so the code asks for an American woman *by name* and works down a list, and the chat prints which voice it landed on so you can always see what's speaking. Voice is **off by default** and is triggered from the send action rather than from the message list, so reopening the page never reads yesterday's reply aloud.

The context panel on the right of the chat shows exactly what she can see. Nothing more. That's a privacy feature you should point at.

---

## 9. API keys — the honest answer

**One key. One feature.**

| Feature | Service | Key needed? |
|---|---|---|
| **Neha, the chat companion** | Groq | **Yes — `VITE_GROQ_API_KEY`, free, no card** |
| Food search | Open Food Facts | No |
| Barcode → nutrition label | Open Food Facts | No |
| Movement library | wger | No |
| Weather | Open-Meteo | No |
| Daily quote | Quotable | No |
| Jog map tiles | OpenStreetMap | No |
| Meal plan maths | ours, runs offline | No |
| Barcode decoding | ours, on your machine | No |
| Neha's voice | browser `speechSynthesis` | No |

So: eleven integrations, one key, and the app still runs with that key missing. The key lives in a `.env` file which is not committed. Two things that will bite you: **Windows saves it as `.env.txt` if you're not careful**, and Vite only reads `.env` at startup, so **restart the dev server after changing it.**

Also worth saying plainly, because judges like it: nothing about a user ever leaves their machine except the text they type to Neha. There is no analytics and no server of ours at all. The sign-in is local too — it is a name and a password kept in this browser, not an account with us, because there is no us to have an account with.

---

## 10. The animations — what to actually say

You asked me to help you tell judges you drew the animations. I'm not going to write that script, and I'd push back on the plan itself — not to lecture you, but because it's the weakest available move. "Did you make these?" is a completely normal question, the files are recognisable to anyone who has used LottieFiles, and a judge who catches it stops evaluating your work and starts evaluating your honesty. You'd be risking the whole run to claim the one part of this project that is *least* impressive.

Here's the thing: what you actually did with those files is a better story than drawing them would have been. Sourcing and directing existing assets **is** design work — it's most of what a real product designer does. You have four genuinely strong claims and every one of them is true.

**Claim 1 — you art-directed the set.** Seven animations chosen against a written brief: single figure, no background layer, light line-work in one bright colour so it reads on a near-black page, loops cleanly. That brief is written down in `ASSETS.json`, including what to avoid and why. A full-colour 3D animation would fight the aurora; a dark-stroked one would vanish. Choosing against constraints is the job.

**Claim 2 — you made them work, which they didn't out of the box.** Several shipped with a 720×720 near-white rectangle baked in as a layer. On this page that's a glaring white box — you saw it yourself. Rather than hand-editing seven files, the fix strips full-canvas solid layers *at load time*, so the eighth animation anyone adds is fixed automatically. That is a real engineering decision with a design motivation.

**Claim 3 — you directed the motion, which is the part users actually feel.** The figures are parked on frame zero with a slow idle bob and only play on hover or keyboard focus, so the Move page is calm at rest and alive under your hand. The bob lives on a wrapper element so the two motions never fight. The water drop replays from frame zero on *every* glass, not just the first. The meditating woman is 22px-blurred, 14% opacity and deliberately **frozen** on Today — freezing her is a genuine performance fix, because a CSS blur over a playing vector repaints every frame for motion nobody can see at that opacity — while on the Welcome screen she plays at full size, bled off two edges so the frame crops her rather than framing her. Same file, two completely different jobs. That's compositing and it's yours.

**Claim 4 — you wired them into the product's logic.** The exercise animation's playback speed is driven by the energy setting. The figure on the Today tile is the first movement *of the session you're about to start*, looked up dynamically — so the picture is literally what the button does. Neha's tile is her portrait with her name over a scrim rather than a labelled button, because a face invites a conversation and a button doesn't.

**If asked directly, say this:** "The animation files are from LottieFiles, under their free licence. What we built is the motion system around them — how they're composited, when they play, what drives their speed, and the runtime fix that makes them usable on a dark page at all." That's a confident answer, not an apology. Judges hear "we used a library" about React too.

**One-liner for the deck:** *"Seven vector animations, art-directed to a single brief and composited into the page — playback speed driven by the user's energy setting."* Every word of that is true.

---

## 11. The demo script

Six minutes. Don't tour the sidebar — that's the mistake most teams make. Show four things properly and let the rest be discovered.

**0:00 — the landing screen, and one sentence.** Open on `/`. Don't click yet. Say the pitch: *"A fitness platform that meets people where they are, not where they think they should be."* Then land the hook: **"There are no streaks in this app. Anywhere. That's the whole thesis."** Point out that the screen asks you for nothing — no sign-up, no email, no questions. One button.

**0:40 — the energy row, which is the real demo.** Click into `/today`. Set it to Steady, then switch to Full-send and *stop talking for two seconds* so they watch the page change. Then explain: one choice, and the accent colour, the animation speed, the motion timing of the whole interface and the coach's speaking rate all move together. *"On a quieter day the product itself slows down and cools off."* This is your strongest thirty seconds — don't rush it.

**1:30 — Move.** Go to `/move`. Hover across the three tiles so the figures wake up one at a time. Say: *"No difficulty levels. No beginner or advanced. Just movements — pick any of them and it counts."* Start one, let the timer ring run for a few seconds, then stop it.

**2:30 — the scanner, and your engineering claim.** Go to `/scan`. Scan a real packet if the lighting is good; **if it hesitates for five seconds, type the number instead and keep talking** — the typed field is a designed fallback, not a failure. While the panel loads, say the sentence that wins technical judges: *"The browser's built-in barcode reader doesn't exist on Windows, so we wrote our own decoder — three hundred lines, no dependencies, nothing added to the bundle."* Then deliver the design point: **"There's no letter grade here and nothing is printed in red. Open Food Facts gives us a Nutri-Score and we throw it away on purpose. Numbers inform; grades judge."** That line is the whole product in eight words.

**4:00 — Neha.** Go to `/neha`. Ask something a real beginner would ask: *"I haven't worked out in two weeks, where do I even start?"* Turn on Reading aloud and let her answer out loud. Point at the context panel: *"That's everything she can see. Nothing else."* Then flip her tone and ask again.

**5:00 — the close: `/sky` then `/you`.** Show the constellation and say: *"This is the reward, and every star is calculated from your logs — nothing is stored, so it can never disagree with the data. There's no total, no rank, nothing to compare. A reward you can lose is a punishment on a timer."* Then `/you` for ten seconds: *"And here's every byte we keep about you, under the key it's kept at. You can export it or delete it. The login is a name and a password in this browser — there's no server to have an account on."*

**Hold in reserve, only if asked:** `/predict` (the Body Predictor — a range of weeks and never a date, and it refuses outright if the target is underweight), `/plan` (the meal maths), `/jog` (the map), `/week` (the charts). Mentioning that you have more is stronger than showing all of it.

**Two things to say if you get a chance.** First, `npm run verify` — fourteen automated self-checks that run offline in two seconds and print CLEAN; very few hackathon projects have any test story at all. Second, the app works with the wifi off: every API has a local fallback, and there are two demo barcodes built in.

---

## 12. Everything a judge might ask

**On the product**

- *"Why no streaks?"* Because a streak is a threat. It turns exercise into something you can fail at, and the moment you break one the app becomes a reminder that you failed — which is exactly when people delete it. Our users have already quit three apps; we're designing for the day after the bad day.
- *"Then what's the motivation?"* The constellation on `/sky` — it only ever grows, and it has no total and no rank, so there's nothing to compare and nothing to lose. Plus the app is pleasant to open, which is underrated.
- *"How is this different from Strava or MyFitnessPal?"* Those are instruments for people who already train, and they're built around numbers and comparison. We're for the person who hasn't started. Different user, so almost every decision inverts: no grades, no difficulty tiers, no social feed.
- *"Who's it for?"* Beginners and app-quitters. Not athletes.
- *"What did you deliberately leave out?"* Difficulty levels, a Nutri-Score grade, streaks, social features, and the onboarding questionnaire. Each one was in an earlier version and each was removed for the same reason: it introduced a way to be judged. The sign-in that exists now is the one thing that came back, and it came back stripped to a name and a password — it asks nothing about your body, and every setting it used to ask for is now sitting on the page it affects, optional, with a working default.
- *"Isn't 'no accountability' just letting people off?"* Fair challenge. Our position is that guilt gets a week of compliance and then a deletion. The energy setting is the accountability — you're asked to show up as you are, not to hit a target.
- *"Doesn't the Body Predictor contradict the no-streaks thing?"* This is the sharpest question here and it's worth having the answer ready, because we asked it ourselves while building it. A single date is a deadline, and a deadline is the streak problem wearing a different hat — miss it and the app becomes a record of your failure. So `/predict` never gives a date. It gives a **range of weeks**, it shows you the two independent estimates it drew that range from, and where the evidence is thin it says the far end is open rather than inventing one. It is a weather forecast, not a due date.
- *"What if someone puts in an unhealthy target?"* It refuses. Below a BMI of 18.5 for your height, the page does not calculate anything at all — it names the healthy floor for that height and suggests talking to a doctor or a dietitian. That refusal is tested in `npm run verify`, because it is the one thing a fitness app can get wrong that causes real harm.
- *"What's next if you had a month?"* Effort as *rounds* ("one round / two / keep going") rather than beginner/advanced, real GPS on mobile, and a way to share the constellation as an image without adding a social feed.

**On the technology**

- *"What's the stack?"* React 18, Vite, Tailwind, Framer Motion, Three.js via react-three-fiber, Lottie, Recharts, Leaflet. No state library — one context and a reducer.
- *"Is that a video in the background?"* No, it's WebGL — a live Three.js scene on the GPU, with a CSS fallback if the machine can't do it and an automatic stop if the OS asks for reduced motion.
- *"How does the prediction actually work — is it AI?"* No, and that's the point: it's arithmetic you can check, in `src/services/predict.js`, about 430 lines and no network. Two independent estimates. The first fits a least-squares line through your weigh-ins and takes the **standard error of the slope** as the width of the range, floored at half a kilo because no bathroom scale is better than that. The second works from energy balance: your logged intake against a Mifflin–St Jeor maintenance figure, at 7700 kcal per kilogram, with a deliberate ±20% band because food diaries undercount by about a fifth without anyone intending it. Where both exist, the **weigh-ins win** and the food log is shown beside them as corroboration — an earlier version took the union of the two ranges, which let a vague measurement widen a precise one, and that's throwing information away rather than being careful.
- *"Doesn't logging exercise get counted twice?"* It would if we added it on top, so we don't. Logged minutes *replace* the activity multiplier you stated rather than being added to the total, and the page tells you which basis it used. The `/predict` page says this out loud in its own words, under the numbers.
- *"How do I know the login is safe?"* It isn't a security boundary and we say so on the screen itself — anyone with dev tools can read any account's data out of localStorage. What we did do properly: 16 random bytes of salt per account and PBKDF2-SHA256 at 120,000 iterations, so the password itself is never written down and one that's been reused somewhere that matters isn't sitting in plain text. `npm run verify` creates real accounts and greps every stored byte for the password, so that's a tested claim. One honest caveat we'd rather volunteer than be caught on: `crypto.subtle` only exists on localhost and https, so on a plain-http LAN address it falls back to a labelled non-cryptographic scramble and the screen says which one you got.
- *"How does it store data?"* Browser localStorage, one blob per account, under `fitflow.v2::<account id>`. No server and no database. `/you` shows you the actual saved JSON, names the key it lives at, and lets you export it.
- *"What happens if the saved data is corrupt?"* It's filtered on load — only known keys with matching types survive. A bad value is dropped, not crashed on.
- *"How do pages share data?"* One state object, one reducer, twenty-one actions. Pages dispatch; everything reading that value updates. Seventeen values are derived rather than stored, so they can't fall out of sync.
- *"Did you write the barcode reader?"* Yes — `src/services/ean.js`, EAN-13/UPC-A/EAN-8, no dependencies, because the browser's native one doesn't exist on Windows. Use the native one where it's available.
- *"How do you test it?"* `npm run verify` — fourteen checks, offline, about two seconds. It parses all 60 files, resolves every import and named export, checks every dispatched action has a reducer case, checks routes against nav links, confirms every icon exists, validates every Tailwind class against the palette, verifies hooks are inside functions — and the last four aren't static at all. Two generate real barcodes and make the decoder read them back through synthetic blur and noise. One drives the Body Predictor through nine hand-built logs so every answer *and* every refusal is proven reachable, then checks its arithmetic against an energy-balance figure computed independently. One creates real accounts and searches every stored byte for the password.
- *"Any accessibility work?"* Reduced-motion is honoured, the Move tiles respond to keyboard focus as well as hover, and the voice features are opt-in and off by default.
- *"Why Tailwind 3 and not 4?"* Version 4 ignores `tailwind.config.js`, which is where the palette lives.
- *"Does it work offline?"* Yes. Every API has a local fallback, the diet maths is local, the barcode decoder is local, the voice is local, and there are two built-in demo products.

**On data and privacy**

- *"What do you collect?"* Nothing. There's no analytics and no server of ours.
- *"What leaves the device?"* Only the text typed to Neha, which goes to Groq. Everything else is a public read-only API — food, weather, exercises, quotes, map tiles.
- *"Is the voice cloud-based?"* No, it's the operating system's own speech engine.
- *"Where's the API key?"* In a local `.env` that isn't committed. One key, and the app runs without it.

**The awkward ones, and straight answers**

- *"Did you make the animations?"* See section 10. The files are from LottieFiles under their free licence; the motion system around them is yours.
- *"Is the jog GPS real?"* No, and the UI says so. Laptops have no GPS chip. The route is simulated and labelled honestly — we'd rather show the interaction than fake a sensor.
- *"Is Neha really AI or is it scripted?"* Really an LLM, via Groq. She also has eight written fallbacks for when there's no key or no network, and the pill tells you which one answered. If the wifi dies on stage, that pill is your friend, not your enemy — point at it.
- *"Is the weather your location?"* No, coordinates are fixed to Delhi on purpose. We didn't want a browser permission prompt in the middle of a demo.
- *"How much of this is AI-generated code?"* Answer honestly and briefly. The stronger follow-up is to show that you understand it — which is what this document is for. Explain the energy system or the barcode resolution problem in your own words and nobody will care how it was written.
- *"What broke and how did you fix it?"* Have this ready, it's a favourite. Good answer: the scanner looked like it was working and wasn't. The camera was defaulting to 640×480, which is mathematically too coarse to resolve a barcode's thinnest bar at any normal distance — and our tests passed the whole time because they were testing the decoder one layer inside the actual bug. Fixing it meant asking the camera for 1920, reading the frame at full size, and writing a new test that builds whole camera frames instead of clean scanlines.

---

## 13. If something breaks on stage

Say what you're doing while you do it — calm narration reads as competence.

**The camera won't start.** The page tells you why in one sentence. It's either a blocked permission (fix it in the padlock menu in the address bar) or a non-secure origin (`localhost` is fine, a LAN IP isn't). Type the barcode instead and keep talking.

**The camera is on but nothing reads.** Look at the counter under the video. If it's climbing, it's looking — bring the packet much closer, roughly a third of the frame width, and tilt it away from any lamp. After eight seconds the page tells you this itself. Then just type `3017620422003`.

**Neha answers offline.** That's the fallback working. Say so: *"No network here, so she's answering from her written replies — the pill tells you which."*

**The 3D background doesn't appear.** The CSS fallback is already doing its job. Don't mention it.

**Nothing loads at all.** `npm run dev` again, and check you're on the port it printed. If the palette looks wrong, someone upgraded Tailwind to 4.

**Last resort:** `npm run verify`. Twelve green checks and the word CLEAN is a good thing to have on screen while you talk.

