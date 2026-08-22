# FitFlow

**Team Solfinders** — Adrika Gaur, Shivansh, Siddartha Swain

> A fitness platform that meets people where they are, not where they think they should be.

A desktop-first web prototype for people who are new to fitness and for the much larger group who have already quit three fitness apps. No streaks, no guilt, no calorie math homework. Fourteen screens, one voice, and a companion called Neha who never keeps score.

This README is the operations manual: every command, in order, with the things that go wrong and how to fix them. `ASSETS.json` is the companion manifest — every animation the app looks for and every external API it calls, each with the exact file it is wired into and what happens when it is missing.

---

## 1. Before you type anything

You need **Node.js 18 or newer**. Node 20 LTS is the safe choice. Check what you have:

```powershell
node -v
npm -v
```

If `node -v` prints nothing, or prints something starting with `v16`, install Node 20 LTS from nodejs.org first, then close and reopen VS Code so the terminal picks up the new PATH. This is the single most common reason the next steps fail.

You also want the VS Code extensions **ESLint** and **Tailwind CSS IntelliSense**. Neither is required to run the project, but Tailwind IntelliSense will autocomplete the custom colours (`bg-paper`, `text-muted`, `border-edge`, `text-mint`, `rounded-card`) and that makes live edits during the hackathon much faster.

## 2. Open the project

Every file is already written. You do not need to scaffold anything with `npm create vite`.

Open VS Code, then **File → Open Folder**, and pick the `fitflow` folder. Open the built-in terminal with **Ctrl + `** (backtick). Confirm you are in the right place:

```powershell
dir
```

You should see `package.json`, `index.html`, `vite.config.js`, `tailwind.config.js` and a `src` folder. If you only see the `fitflow` folder itself, you opened the parent directory — go one level deeper.

## 3. Install the dependencies

```powershell
npm install
```

This takes one to three minutes on a decent connection and downloads about 300 MB into a `node_modules` folder. It is the only step that needs internet. **Do this the night before the hackathon, not on the venue wifi.** Once `node_modules` exists, the app runs completely offline apart from the three external APIs, and all three have offline fallbacks.

Do not run `npm install tailwindcss@latest` or `npm update`. The versions in `package.json` are pinned deliberately. Tailwind v4 changed its configuration format completely and would silently ignore `tailwind.config.js`, which is where the entire colour palette lives — you would lose every custom colour in the app. Two more pins matter for the same reason: `@react-three/fiber` must stay on **8.x** (version 9 requires React 19, and this app is on React 18.3.1), and `@react-three/drei` must stay on **9.x** to match it. If the 3D layer ever throws on startup, check those two versions first.

Run `npm install` again any time `package.json` changes. If a page suddenly fails to import `@react-three/fiber` or `three`, that is what happened.

## 4. Add your Groq API key

**This is the only key in the entire project.** Everything else the app talks to is keyless: Open Food Facts for food and barcodes, wger for movements, Open-Meteo for weather, Quotable for the daily line, OpenStreetMap for jog tiles, and the browser's own `speechSynthesis` for Neha's voice. Barcodes are decoded on your own machine — by the browser's `BarcodeDetector` where it exists, otherwise by `src/services/ean.js`, which is ours. There is nothing else to sign up for.

Neha's chat talks to a real language model. Groq gives away generous free access with no credit card.

Go to **console.groq.com**, sign in with Google, open **API Keys**, click **Create API Key**, and copy the string that starts with `gsk_`. You only get to see it once, so paste it somewhere immediately.

Then, in the VS Code terminal:

```powershell
copy .env.example .env
```

Open the new `.env` file and paste the key after the equals sign, with no quotes and no spaces:

```
VITE_GROQ_API_KEY=gsk_your_actual_key_pasted_here
```

That is the whole file. There is a second variable, `VITE_GROQ_MODEL`, and you almost certainly want to leave it out — see the note below.

Save the file. **Vite only reads `.env` at startup**, so if the dev server is already running, stop it with Ctrl+C and start it again. This trips up everybody at least once.

The `VITE_` prefix is not decoration. Vite refuses to expose any variable without it to browser code, so `GROQ_API_KEY=...` would be read as `undefined` and Neha would quietly fall back to her written replies with no error anywhere.

One Windows-specific trap: File Explorer hides known extensions, so a file you saved as `.env` in Notepad can really be `.env.txt` and Vite will never see it. Save from VS Code, or check with `dir .env*` in the terminal.

`.env` is already listed in `.gitignore`, so your key will not end up on GitHub. `.env.example` is the one that is committed — it has the variable names and no values, which is exactly how it should stay.

**Do not name a model unless you have a reason to.** This project used to hard-code `llama-3.1-8b-instant`, and the day Groq retired that id every reply silently became a written fallback — the API answered `404 the model does not exist`, the app caught it exactly as designed, and because the fallbacks are kind and on-brand the only visible symptom was one grey line under the composer. It now asks Groq which models your key can use, ranks them for this job (small and fast beats large and thoughtful, since Neha writes three sentences), and crosses off any id that comes back retired. Setting `VITE_GROQ_MODEL=some-id` overrides all of that, which is useful for pinning a model you like and is otherwise a way to reintroduce the same bug. The pill at the top of the chat names whichever model actually answered.

If you skip this step entirely, the app still works. Neha falls back to a set of hand-written replies, the pill reads "No key — written replies", and a line under the composer says why. Nothing crashes and nothing looks broken.

## 5. Add the Lottie animations

Drop your downloaded LottieFiles `.json` files into `public/lottie/`. The filenames must match exactly — lowercase, no spaces:

| Filename | Where it appears | Wired into | Needed? |
| --- | --- | --- | --- |
| `pushup.json` | Move → one of the three movement tiles, and the exercise timer | `src/data/exercises.js` | Yes ✅ |
| `jumpingjacks.json` | Move → one of the three movement tiles, and the exercise timer. Also the figure in the centre of Today's big tile | `src/data/exercises.js` | Yes ✅ |
| `jumpingsquats.json` | Move → one of the three movement tiles, and the exercise timer | `src/data/exercises.js` | Yes ✅ |
| `water.json` | Water → replays on every glass logged | `src/pages/Hydration.jsx` | Yes ✅ |
| `meditate.json` | Welcome → the hero, over half the viewport wide. Today → atmosphere only: heavily blurred, 14% opacity and parked on frame one | `src/pages/Welcome.jsx`, `src/pages/Dashboard.jsx` | Yes ✅ |
| `neha.json` | Today → her portrait is the tile itself. Neha → her portrait. Your week → the milestone note | `src/pages/Dashboard.jsx`, `src/pages/Chat.jsx`, `src/pages/WeeklyWrap.jsx` | Yes ✅ |
| `jogging.json` | Jog → before you press Start | `src/pages/JogTracker.jsx` | Optional |

All seven are already in `public/lottie/`, so there is nothing to download unless you want to swap one out.

You never write a path by hand. Every one of those files already has its `/lottie/…` path referenced in the file named above, and they all render through the same `src/components/LottieBox.jsx`. Adding an animation means putting the correctly-named file in `public/lottie/` and nothing else. Run `npm run assets` to see, in one glance, which are present and which are still missing.

The files you downloaded are probably named something like `jumping jacks.json` with a space in the middle. **Rename them.** A space in the filename means the browser requests a URL that does not exist, and the animation will not load.

Because the page is near-black, prefer light line-art animations in a single bright colour. A dark-stroked animation vanishes into the canvas and a full-colour 3D one fights the aurora behind it.

`meditate.json` and `neha.json` carry more weight than the rest. The meditating woman is the largest graphic in the app and the whole of the welcome screen, where she is bled off two edges so the viewport crops her rather than framing her. On **Today** she is treated very differently: blurred by 22px, held at 14% opacity and parked on her first frame. That is not laziness, it is the fix for a real problem — a recognisable person doing yoga behind your buttons pulls the eye off the buttons, and a CSS blur over a *playing* SVG forces a filter repaint every frame for motion nobody can see at that opacity. Blurred and still, she is coloured atmosphere, which is all a background should be. `neha.json` gives the companion a face and sits behind a radial glow, so a transparent background matters more there than anywhere else. If you replace either one, keep it to a single figure on nothing.

Any missing file is handled gracefully — `LottieBox` draws a soft pulsing shape in the accent colour instead and carries on. Nothing here can crash the build, because the JSON is fetched at runtime rather than imported at compile time. `meditate.json` falls back to a breathing block of exactly its own size, so even then the layout does not jump.

## 6. Run it

```powershell
npm run dev
```

Vite prints a local address, normally `http://localhost:5173`. Ctrl-click it, or just open it in Chrome.

**Use Edge or Chrome for the demo.** Not for the scanner — that works everywhere now — but for the voice. Neha asks the operating system for an American woman by name, and Edge ships the best ones on Windows (Aria, Jenny, Michelle). Firefox's speech synthesis is patchy and Safari needs a user gesture before it will speak at all.

Leave the dev server running while you work. Every file you save hot-reloads in under a second without losing your place in the app.

To stop the server, click into the terminal and press **Ctrl+C**.

Two checks worth knowing about, both offline and both instant:

```powershell
npm run assets     # which animations are present, which are still missing
npm run verify     # static sanity check of the whole codebase
```

`verify` parses all 60 source files and checks the things that actually break a React app on stage: every local import resolves and every named export it asks for exists, every `dispatch({ type: … })` has a matching reducer case, every route matches a sidebar entry and every `<Link>` resolves, every key read off the store is one the store provides, every lucide icon imported is really in `lucide-react`, every Tailwind class maps to a real token, and no hook is called outside a function. The last four checks run real code rather than reading it. One encodes genuine EAN-13 and EAN-8 symbols from the published bit tables, roughs them up with synthetic blur, noise and uneven light, and makes the decoder read them back — then feeds it rubbish and insists it returns nothing. The next goes one layer further out and runs the whole camera pipeline against a stand-in for `<video>` and `<canvas>` that scales frames exactly the way the browser does, at the framings a person actually holds a packet at. That check exists because the first one passed happily for a week while the camera was broken: the fault was never in the decoding maths, it was that every frame was being scaled down to 640px before anybody looked at it. The third drives the Body Predictor through nine hand-built logs so that every one of its nine answers — including all five refusals — is proven reachable, and then asserts four things reading the code would not catch: that a vague food diary can never widen a tight answer from the scale, that eating less never predicts a longer wait, that the energy sums match a figure computed independently from 7700 kcal/kg, and that no message ever prints a raw float at the user. The fourth creates real accounts against a stand-in `localStorage` and then searches every byte written for the password, which is the claim the sign-in screen makes and the one a judge is most entitled to check. It needs no network and no build. Run it after any edit spree — a clean run takes about two seconds and it has caught real mistakes, including two of mine in the predictor.

**One note on first launch.** The store version is `4`, so any older `fitflow.v2` data in your browser is discarded. The first thing you see is the **sign-in screen**: a name and a password, four characters minimum, and nothing else — no email, no confirmation, no questions about your body. That is the only form in the app that you have to fill in, it exists so two people can share a laptop without sharing a weight log, and the screen says out loud what it is not. After that the **welcome screen shows once**: the pitch, the meditating figure, four promises and a single **Open FitFlow** button. Your name lives on **You**, your kit on **Move**, your water goal on **Water**, Neha's tone on **Neha**, your target weight on **Looking ahead**, and your energy at the top of **Today** — each one next to the thing it changes, each one optional, all of them with a working default. There is no difficulty setting at all: one session for everybody, and how much you have got today is the energy row. Version 4 also dropped the seeded fake week that older versions shipped, so every chart and every star starts empty and fills up only with things you actually did.

## 7. Build and deploy (optional, but worth doing)

A deployed URL is a good insurance policy. If your laptop misbehaves on stage, you open the link on any machine in the room.

```powershell
npm run build
npm run preview
```

`build` writes an optimised static site into a `dist` folder and takes about ten seconds. `preview` serves that folder at `http://localhost:4173` so you can confirm the production build works before you deploy it — worth doing once, because production builds are stricter than dev servers.

To put it online with Vercel:

```powershell
npm i -g vercel
vercel login
vercel
```

Accept the defaults; Vercel detects Vite automatically. Then add your key to the hosted environment, because `.env` is not uploaded:

```powershell
vercel env add VITE_GROQ_API_KEY
vercel --prod
```

Netlify works equally well if you prefer it: `npm i -g netlify-cli`, then `netlify deploy --prod --dir=dist`.

## 8. Every command, in one block

For when you just want to copy-paste the whole thing.

```powershell
node -v                     # must be 18 or newer
npm install                 # once, ideally the night before
copy .env.example .env      # then paste your gsk_ key into .env
npm run assets              # confirm the animations are in place
npm run verify              # static check, no network needed
npm run dev                 # start developing at localhost:5173
                            # Ctrl+C to stop
npm run build               # production build into dist/
npm run preview             # check the production build at localhost:4173
```

---

## Where everything lives

Fourteen screens. If you want to change what one of them says, this is the only table you need.

| Screen | Route | File |
| --- | --- | --- |
| Sign in | (before the router) | `src/pages/SignIn.jsx` |
| Welcome | `/` | `src/pages/Welcome.jsx` |
| Today | `/today` | `src/pages/Dashboard.jsx` |
| Move | `/move` | `src/pages/Workouts.jsx` |
| Water | `/water` | `src/pages/Hydration.jsx` |
| Food | `/food` | `src/pages/Nutrition.jsx` |
| Meal plan | `/plan` | `src/pages/DietPlan.jsx` |
| Scan a label | `/scan` | `src/pages/Scan.jsx` |
| Jog | `/jog` | `src/pages/JogTracker.jsx` |
| Neha | `/neha` | `src/pages/Chat.jsx` |
| Your sky | `/sky` | `src/pages/Sky.jsx` |
| This week | `/week` | `src/pages/WeeklyWrap.jsx` |
| Looking ahead | `/predict` | `src/pages/Predict.jsx` |
| You | `/you` | `src/pages/You.jsx` |

And the parts that are not screens:

`src/store/AppState.jsx` is the entire persistence layer — one reducer, one object, mirrored into `localStorage` on every change. The key is `fitflow.v2::<account id>`, one blob per person, computed inside the provider from the account that is signed in. There is still no server: signing in means "show me that person's blob", nothing else. Every page reads it through `useApp()`, and `/you` shows the saved object in full, names the exact key it lives under, exports it to a file and imports one back.

`src/services/accounts.js` and `src/store/Account.jsx` are the sign-in, and they are deliberately small. An account is a name, 16 bytes of salt and a PBKDF2-SHA256 digest of the password at 120,000 iterations, kept in `localStorage` under `fitflow.accounts`. The password itself is never written down. What that does and does not buy you is spelled out on the sign-in screen and again on `/you`: it keeps two people sharing a laptop out of each other's logs, and it is not a security boundary, because anyone with dev tools can read any account's data directly. There is no password reset, because there is nobody to ask. One wrinkle worth knowing before the demo: `crypto.subtle` only exists on localhost and https, so opening the dev server from a phone on the LAN falls back to a clearly labelled non-cryptographic scramble and says so on screen.

`src/services/predict.js` is the Body Predictor's arithmetic, and it is pure — no React, no network, ~430 lines, all of it exercised by `npm run verify`. It fits a least-squares line through your weigh-ins, computes the standard error of the slope, floors that error at half a kilo because no bathroom scale is better than that, and separately estimates a rate from your food log against a Mifflin–St Jeor maintenance figure at 7700 kcal per kilo. It returns a **range of weeks and never a date**, refuses outright when the target is below a healthy BMI for your height, and has five other refusals for when the evidence is too thin to say anything. `src/pages/Predict.jsx` draws it.

`src/data/energy.js` is the signature system, and it is the most important file in the project. The three energy levels each carry an accent colour, a light variant, a motion tempo and a Lottie speed, and that one choice drives the accent colour, the glow, every animation duration, the marquee speed, the aurora's hue and rotation, the exercise animation's playback rate and Neha's speaking rate. Change a hex here and the whole product changes temperature.

`tailwind.config.js` holds the palette, the radii, the shadows and every keyframe. `src/index.css` holds the component classes (`.card`, `.glass`, `.pill`, `.field`, `.btn-primary`) and the four bare-RGB aurora variables. Between those two files you can restyle everything without touching a page.

`src/three/` is the graphics layer. `Backdrop.jsx` is the full-bleed aurora, mounted once in `Shell.jsx` and fixed behind every page; `Scene.jsx` is the WebGL host every 3D object goes through, and it carries three independent guards — a capability check, an error boundary and a reduced-motion path — so a laptop with a bad GPU driver falls back to a CSS orb instead of white-screening on stage. `src/components/LottieBox.jsx` is the single place any animation is drawn, and the only thing that knows how to fail gracefully when a file is missing.

`src/services/` is every external call, one file per source, each with its own offline fallback: `neha.js`, `food.js`, `barcode.js`, `weather.js`, `wgerApi.js`, `quotesApi.js`, `dietPlan.js` (pure maths, no network) and `voice.js`. Two of those talk to nothing at all: `ean.js` is a self-contained EAN-13/UPC-A/EAN-8 decoder that `barcode.js` falls back to when the browser has none of its own — which on Windows is always — and `voice.js` drives the operating system's speech engine.

`src/data/constellation.js` builds the sky. Every star is *derived* from the logs rather than stored, which is why the sky can never disagree with your data and why there was no migration to write.

---

## What else is worth adding

Only if you have time left, and in this order. Each one strengthens the argument rather than adding surface.

The strongest addition is a **deployed URL** on Vercel. Fifteen minutes of work and it is your insurance policy if the laptop misbehaves on stage.

Second, **a favicon**. A rounded square, near-black, with a green F. It is twenty seconds in Figma and it stops the default Vite logo appearing in your screen recording, which is the sort of detail that quietly costs you polish marks.

If you still have time, two product ideas that fit the thesis rather than fighting it: a **"skip today" button** that logs the day as intentionally quiet, so the app records a choice rather than an absence; and **a printable one-page plan** so somebody can leave the app and still do the workout — the kind of thing a product confident in itself is willing to offer. Exporting your own data used to be on this list and is now built: it lives on **You**, and it is what turns "your logs stay on your machine" from a claim into a button.

What not to add: any kind of leaderboard, badge, level, or comparison with other users. It would take an afternoon and it would undo the entire pitch.

---

## The demo path

Five minutes, in this order. It builds an argument rather than touring a menu.

Open a **fresh browser profile or an incognito window** so you start from the sign-in screen — or click **Start fresh** at the bottom of the sidebar, which empties the logs without a second window. Sign in first, and make the point while you do it: a name and a password, four characters, and that is the entire form. No email, no confirmation, no questions about your body, and the screen tells you plainly that this keeps your flatmate out of your log and is not a security boundary. Then the welcome screen, which asks nothing at all. Read the headline, then say the line the whole product hangs off — *most fitness apps are built for people who already work out; this one is built for the rest of us* — and click **Open FitFlow**. Getting from a cold browser into a working app with a name and a password and nothing else is itself the argument.

Land on **Today** and say nothing for a second, because the point is what is *not* there. No feed, no grid of statistics, no streak counter. There is one enormous tile that says **Start here** with your plan on it and an animated figure doing the first movement of that plan, and there are three small tiles: Food, Meal plan, and Neha — who is a face rather than a button. That is the whole home screen. Worth naming the comparison directly: Strava's home screen is not badly built, it is built for somebody who already knows what they want, and a person who has not exercised in a fortnight opens that and closes it again.

Now use the energy row. Pick **Steady**, then **Full-send**. Everything goes from emerald to amber, the motion tightens, the aurora behind the page speeds up, and the exercise figure in the middle of the big tile visibly speeds up with it. One control, and the product's entire posture changes — colour, tempo, copy, animation speed and Neha's speaking rate all move together. This is the thing to linger on, because it is the tagline made literal: the app adapts to the day you are having, and it never asks you to rank yourself to do it.

Go to **Move**. There is no level to pick — one session for everybody, and three movements shown as three figures with nothing but their names. Point at one and it comes to life at whatever pace the energy is set to; take the pointer away and it holds where it got to instead of snapping back. Press **Pushups**. The character is frozen on frame one until you press Start, then moves in time with the countdown ring, and freezes again the instant you pause — the animation is driven by the timer, not looping beside it. Let the voice coach speak at least twice. Show the speed badge: at Steady the animation runs at 1.00×, at Full-send at 1.50×, and the coach's speaking rate moves with it.

Go to **Water** and log a glass. The Lottie replays from frame zero as a small celebration. Log a second one to show it replays every time rather than only once.

Go to **Scan a label** and scan any packet you have on the table — closer than feels natural, with the bars filling about a third of the width — or type `3017620422003` and press Look it up. Worth one sentence to the judges: the decoder is 200 lines of JavaScript in this repo, because the browser's native one does not exist on Windows, and it added nothing to the bundle. The line under the video counts frames as it examines them, so the page can prove it is looking rather than leaving you to wonder. The panel gives you per-100g figures, a portion you can actually add to today, and plain-language notes. Then say the quiet part out loud: **there is no letter grade and nothing is printed in red.** Open Food Facts hands us a Nutri-Score and the app deliberately throws it away, because a graded food becomes a graded person. Numbers inform; grades judge.

Go to **Neha** and ask her something a beginner would actually ask — *"I haven't worked out in two weeks, where do I even start?"* Turn on **Reading aloud** and let her answer out loud; it is the operating system's own voice, so nothing is uploaded to speak. Show the context panel on the right: this is exactly what she can see, nothing more. Then flip the tone from Warm & practical to Quiet & grounding and ask again.

Go to **Your sky**. On a fresh profile it is empty, and that is the demo, not a gap — the page says so itself and offers you a glass of water. Log it from that button and the first star appears while the judges are looking at the page. Every glass, every session, every jog and every check-in is a star, and the stars join into constellations. Hover one — it tells you which day it came from. Then point at what is missing: **no total, no rank, no level, nothing to compare.** The page says it itself: *a reward you can lose is a punishment on a timer.* The sky only ever gains stars, and because every one is derived from the logs rather than stored, it can never disagree with them. Nothing in this app ships with invented history.

Then **You**, and this is the answer to the question every judge asks about an app with no login. It prints the exact block of text FitFlow saved about you, names the key it saved it under, tells you how many kilobytes it is, and hands you a button that exports the lot as a file. Say the honest limits out loud — one browser, one machine, gone if you clear your browsing data — because volunteering them is what makes the rest credible.

Finish on **Your week**. The heading is "Your week, without a score." Any quiet days are simply visible, and instead of a broken-streak warning the screen offers a ten-minute walk or just logging a meal. That is the product's whole thesis in one screen, so end there and stop talking.

If the wifi is dead: everything above still works. Neha uses written fallbacks, food search uses a local pantry of fourteen foods, the barcode scanner still resolves the two demo codes from an offline copy, the movement library falls back to thirty local exercises, and the jog map shows your route without OpenStreetMap tiles behind it. Say so plainly if it happens — judges respect a graceful degradation story.

---

## When something breaks

**A blank white page.** Open DevTools with F12 and read the first red line in the Console. A blank page is almost always one failed import, and the console names the file.

**`'npm' is not recognized`.** Node is not installed, or VS Code was open before you installed it. Close VS Code completely and reopen it.

**Neha always says "Offline reply."** Three things to check, in order: the file is named `.env` and not `.env.txt` (Windows hides extensions — turn them on in Explorer's View menu); the variable is spelled `VITE_GROQ_API_KEY` exactly, because Vite only exposes variables beginning with `VITE_`; and you restarted the dev server after saving. If all three are right, open the Network tab and look at the request to `api.groq.com` — a 401 means the key is wrong, and a 429 means you have hit the free rate limit and should wait a minute.

**The exercise animation does not appear.** Check the filename against the table in section 5, then open `http://localhost:5173/lottie/pushup.json` directly in the browser. If you see JSON, the app can load it. If you see the app's HTML instead, the file is not where you think it is — it must be in `public/lottie/`, not `src/lottie/`.

**No voice.** Chrome will not speak until the tab has had a real user interaction, so click something first. Also check your system volume and that the voice toggle at the bottom of the sidebar is on. The app labels the state honestly if the browser has no speech support at all. Neha's voice is separate and **off by default** — turn on "Reading aloud" in the chat header. She never speaks the greeting and never speaks a restored thread when you open the page, which is deliberate.

**The voice is not the one you expected.** The Web Speech API has no gender field, so `src/services/voice.js` asks for an American woman *by name* and works down a list: Microsoft Aria, Jenny and Michelle (Edge's Online Natural voices, and the best of the lot), then Zira, then Google US English, then Samantha and Ava on macOS. Whichever it lands on is printed under "Stays on your machine" in the chat, so you can always see what is speaking. If you want a different one, install it in **Settings → Time & language → Speech** on Windows and restart the browser — the list comes from the operating system, not from us.

**The scanner camera does not start.** The page tells you why in one sentence; that sentence is the real answer. There are only two causes now: you dismissed or blocked the camera permission, which you fix in the padlock menu in the address bar, or the page is not on a secure origin, because `getUserMedia` needs HTTPS. `localhost` counts as secure, so `npm run dev` is fine, but a deployed HTTP URL or opening the page over your LAN IP is not. Browser no longer comes into it: Chrome and Edge on Windows have no `BarcodeDetector` at all, so the app ships its own decoder and uses it whenever the native one is missing. The pill above the camera says which engine is running — *Browser decoder* or *Built-in decoder*. And typed entry sits right there next to the camera in either case, where `3017620422003` and `5449000000996` resolve with no network at all.

**The camera is on but nothing is being read.** Look at the small line under the video: it counts the frames examined and shows the resolution your camera actually agreed to. If the count is climbing, the scanner is working and the picture is the problem. If the resolution says something like `640x480`, that camera cannot resolve a barcode at any sane distance — a barcode is 95 bars wide and the decoder needs about three pixels per bar, so 640 across only works with the packet almost touching the lens. The app asks for 1920 and takes what it gets. Framing is the other half: the bars want to fill roughly a third of the width, which is closer than most people try first, and after eight fruitless seconds the page says so itself. It reads the code upside down and sideways, so do not bother squaring it up, and it insists on the same number twice before accepting it, which is why a good read takes about a third of a second. Glare is the usual remaining culprit — tilt the packet away from the lamp. Failing all that, the number under the bars is thirteen keystrokes.

**A scanned barcode says it is not in the database.** Open Food Facts is crowd-sourced and genuinely does not have every product, particularly Indian regional brands. That is not a bug and the page says so without blaming you. Use one of the two demo codes for the actual demo.

**The map is grey with no tiles.** That is no internet. OpenStreetMap tiles come over the network. The route, the distance readout, the pace and the voice coach all still work — only the map imagery is missing.

**Tailwind classes stopped working after an npm command.** You probably upgraded Tailwind to v4. Run `npm i -D tailwindcss@3.4.17` to go back.

**A 3D page throws on load, or the console mentions `@react-three/fiber` and hooks.** You have `@react-three/fiber` v9, which requires React 19. Run `npm i @react-three/fiber@^8.17.10 @react-three/drei@^9.114.3` to go back to the pair that works with React 18.

**The welcome screen shows again after you had already clicked through it.** The store version changed, so the old saved state was discarded on purpose. Click **Open FitFlow** once more and it will not come back. If you *want* it back — to rehearse the opening — the sidebar's **Start fresh** clears everything, and so does **Forget everything** on the You page.

**Port 5173 already in use.** An old dev server is still running. Either use the new port Vite offers, or run `npx kill-port 5173`.

---

## One honest note

This project was written file by file and is checked by `npm run verify`: all 60 source files parse, 129 local imports resolve with every named binding present, 21 dispatched actions all have reducer cases, 12 routes match 12 nav entries with every `<Link>` resolving, 26 state keys plus 17 derived values cover every read, 102 lucide icons exist on disk, 818 Tailwind class strings map to real tokens, and all 177 hook calls sit inside functions. The last four checks are not static at all. One encodes real EAN-13 and EAN-8 symbols from the published bit tables, paints them into scanlines with blur, uneven lighting, sensor noise and printing jitter, and makes the decoder read them back — 84 reads in both directions at four sizes, 80% of deliberately marginal lines, and six pieces of rubbish it must refuse rather than guess at. The next exists because all of that passed cheerfully while the scanner was broken: the bug was one layer further out, in the frame handling rather than the decoding. So it builds whole camera frames at eight times camera resolution, blurs them by about a pixel, samples them down the way a sensor would, and pushes them through the real frame decoder — 7 of 7 read end to end, down to 2.2 pixels per module, none of them survive being downscaled to 640px the way the old code did, and the camera request is asserted to be at least 1280 wide. The third runs the Body Predictor against nine hand-built logs, proves all nine of its answers reachable including the five refusals, and pins the four invariants that matter: the scale outranks the food diary, a bigger deficit is never a longer wait, the energy sums match 7700 kcal/kg recomputed independently, and no user-facing sentence prints a raw float. The fourth creates real accounts against a stand-in `localStorage` and searches every stored byte for the password. Break any of it and a line of plain English tells you which file. The whole thing runs offline in a few seconds and passes clean.

Two of those checks were written after the code they check, and both immediately found something. The predictor's first version combined its two estimates by taking the earliest low and the latest high, which turned a tight, well-evidenced 12-to-21-week answer into 5-to-21 the moment a food diary showed up — widening a range with a *worse* measurement is not caution, it is throwing away information. And three collinear weigh-ins gave a standard error near zero and a confident four-week promise, which is why the scatter is now floored at half a kilo. Neither would have been visible by reading.

What static analysis cannot tell you is how it feels in a browser: whether the aurora is too bright, whether the timer ring is smooth on your laptop's GPU, whether your Lottie files read well at the size they are drawn. **Budget twenty minutes for a real run and do it well before the hackathon, not on the morning of.** If something does break, it will be a small mechanical thing and the console will name the file. Nothing here depends on cleverness that might not survive a real browser.
