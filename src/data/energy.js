/**
 * THE SIGNATURE SYSTEM.
 *
 * The user names their energy once. That single choice drives four
 * separate things across the whole product:
 *   1. the accent colour + glow (CSS variables, set in AppState)
 *   2. the UI motion tempo   (Framer Motion duration multiplier)
 *   3. the Lottie playback speed of the exercise animation (setSpeed)
 *   4. the colour and rotation speed of the WebGL aurora
 *
 * That is what "meets you where you are" means mechanically, not just
 * as a tagline: on a quieter day the product itself slows down and cools off.
 *
 * Each accent is a different hue of the aurora, so the whole page changes
 * temperature with the choice — cool emerald on a slow day, hot amber on a
 * full-send day. Every one is a light, saturated colour because they all
 * have to sit on a near-black canvas and glow.
 *
 * accentInk is the *lighter* variant here, not a darker one: on dark
 * backgrounds emphasis reads as "brighter", never as "deeper".
 *
 * THREE levels, not four. There used to be a "Low-key" rung below Steady,
 * carrying the violet accent and a 1.35 tempo. It went because the label was
 * doing the product no favours. Steady is now the floor and the default, so
 * `getEnergy` falls back to ENERGY[0] — if you add a level, put it at the end
 * or fix that index, because the fallback is what a corrupt saved value lands
 * on.
 */
export const ENERGY = [
  {
    id: 'steady',
    label: 'Steady',
    hint: 'Normal sort of day',
    accent: '#34D399', // emerald — the product's home colour
    accentInk: '#6EE7B7',
    accentFg: '#04150E',
    rgb: '52, 211, 153',
    lottieSpeed: 1,
    tempo: 1,
  },
  {
    id: 'bright',
    label: 'Bright',
    hint: 'Got some spark today',
    accent: '#22D3EE', // cyan — cold, electric, awake
    accentInk: '#7DE9F7',
    accentFg: '#04150E',
    rgb: '34, 211, 238',
    lottieSpeed: 1.25,
    tempo: 0.85,
  },
  {
    id: 'fullsend',
    label: 'Full-send',
    hint: 'Give me the hard one',
    accent: '#FBBF24', // amber — the warmest thing in the palette
    accentInk: '#FCD34D',
    accentFg: '#1A1204',
    rgb: '251, 191, 36',
    lottieSpeed: 1.5,
    tempo: 0.72,
  },
]

/** True for a level the app still ships. Used to migrate away a removed id. */
export const isEnergy = (id) => ENERGY.some((e) => e.id === id)

export const getEnergy = (id) => ENERGY.find((e) => e.id === id) || ENERGY[0]
