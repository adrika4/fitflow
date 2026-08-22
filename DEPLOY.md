# Deploying FitFlow

Netlify drag-and-drop. Written for PowerShell on Windows. About three minutes.

FitFlow is a static site — React compiled to plain HTML, CSS and JavaScript,
with no backend of ours. So "deploying" just means handing someone the built
`dist` folder and letting them serve it over HTTPS.

---

## Step 0 — before you build

```powershell
npm run verify
npm run assets
```

Both should print `CLEAN`. Don't deploy over a failing verify; the whole point
of having it is that it tells you the build is coherent before a judge finds out
it isn't.

---

## Step 1 — build

```powershell
npm run build
```

Writes everything into `dist`. Takes a few seconds. Leave `.env` exactly where
it is — the Groq key gets compiled in, which is what makes Neha answer for real
on the live site and on your phone.

One thing to know rather than worry about: Vite inlines anything prefixed
`VITE_` into the JavaScript as literal text, because the code runs in a browser
and a browser can't read a `.env` file at runtime. So the key is readable by
anyone who opens devtools on the deployed site. For a hackathon prototype on a
free tier that's a reasonable trade, and it's the normal way client-side demos
ship. Just revoke it when you're done: <https://console.groq.com> → API Keys →
delete. Takes five seconds and costs you nothing.

---

## Step 2 — test the real build locally

```powershell
npm run preview
```

Opens on <http://localhost:4173> — this serves the actual built files, not the
dev server, so it catches anything that only breaks in a production build. Click
every route in the sidebar and ask Neha a question; she should answer live, with
the pill showing which model replied.

Stop it with `Ctrl+C` when you're happy.

---

## Step 3 — drop it on Netlify

1. Go to <https://app.netlify.com/drop>
2. Drag the **`dist` folder itself** onto the page — not its contents, and not
   the project folder.
3. Wait a few seconds. You get a live HTTPS URL like
   `https://sparkly-quokka-4f2c1b.netlify.app`.
4. Sign in (GitHub is quickest) to keep the site rather than letting it expire.
5. Site configuration → Change site name → `fitflow-solfinders`, so the URL is
   something you can read out loud.

To redeploy later: `npm run build` again, then drag the new `dist` onto the
site's **Deploys** tab.

---

## Step 4 — check the live site

- Open the HTTPS URL. **Refresh the page while on `/today`.** If you get a
  Netlify 404, `public/_redirects` didn't make it into the build — see below.
- Click into `/scan` and allow the camera. HTTPS is why this works at all;
  browsers only hand over a camera on a secure origin or on `localhost`.
- Ask Neha something and confirm she answers live rather than from fallbacks.
- **Make an account on the live site.** Accounts and data live in `localStorage`,
  which is per-origin, so the one you use on `localhost` does not exist here and
  nothing you logged locally comes with you. `/you` will be empty. That is
  expected, not a bug — but find it out now rather than on stage. If you want a
  populated demo on the live URL, export from `/you` on localhost and import the
  file after signing in there.
- One thing that quietly gets *better* on HTTPS: `crypto.subtle` exists on a
  secure origin, so passwords here are hashed with real PBKDF2 rather than the
  labelled fallback the sign-in screen warns about on a plain-http LAN address.

---

## Open it on your phone — do this before you present

Your laptop webcam is fixed-focus, wide-angle and pointed at your face, which is
close to the worst possible barcode scanner. Your phone has a rear camera with
autofocus.

The deployed URL is HTTPS, so the phone will grant camera access, and
`barcode.js` asks for `facingMode: 'environment'` whenever it detects a coarse
pointer — meaning on a phone you automatically get the **rear** camera. Same
code, dramatically better optics. Neha works there too, since the key shipped.

If the scanner is at all shaky on the laptop tomorrow, present that part from
your phone. Ten seconds of setup, and it turns your weakest demo moment into
your most convincing one.

---

## Why `public/_redirects` exists

React Router handles all thirteen routes inside the browser — there is only ever
one real file, `index.html`. Type `/today` straight into the address bar and a
normal static host looks for a file called `today`, doesn't find one, and serves
a 404, even though the app works fine when you navigate there by clicking.

`public/_redirects` contains one line:

```
/*  /index.html  200
```

Read as: whatever path is asked for, serve `index.html` and call it a success —
then let React Router work out what to show. Vite copies anything in `public/`
into `dist` untouched, so it ships automatically. If a deep-link refresh 404s,
check `dist\_redirects` exists.

---

## If something goes wrong

**Build fails on a Tailwind class.** Someone upgraded Tailwind to 4, which
ignores `tailwind.config.js` where the palette lives. `npm install -D
tailwindcss@3.4.17` and rebuild.

**Build fails after a fresh clone.** Use `npm ci` rather than `npm install` —
it installs the exact versions in `package-lock.json`, which is the point of
having pinned them.

**Neha works locally but not on the live site.** Vite only reads `.env` at build
time, so a key added after the build isn't in there. Rebuild and re-drop.

**Page loads blank, console says failed to load module.** Almost always a
subpath problem. This config assumes the site lives at the root of its domain,
which is what Netlify gives you. Only if you ever move it under a subfolder
would you need `base: '/subfolder/'` in `vite.config.js`.

**Camera won't start on the live site but works on localhost.** Check the URL is
`https://` and not `http://`. Then check the padlock menu in the address bar for
a blocked camera permission.

**The 3D background is missing.** The CSS fallback is doing its job — some
machines and browsers refuse WebGL. Nothing to fix, and nobody will notice.
