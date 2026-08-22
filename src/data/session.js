/**
 * ONE SESSION, for everybody.
 *
 * This file used to be `plans.js` and it held three records — Beginner,
 * Intermediate and Advanced — with the person asked to pick one before they
 * were allowed to move. That was the last piece of ranking left in the app,
 * and it was the loudest: three cards across the top of the Move page, one of
 * them lit up, permanently telling you which shelf you are on. A product whose
 * whole argument is "we meet you where you are" cannot open by asking you to
 * rate yourself, and somebody who has not exercised in a month is not going to
 * click Advanced no matter how much they can actually do.
 *
 * So there is one session now. Its shape — how many movements, how many rounds,
 * how long the rests are — is still real data, because the Today tile quotes it
 * and the number needs to be true. What is gone is the label and the choice.
 *
 * Where the flexibility went instead:
 *
 *   ENERGY (steady / bright / full-send) sets the pace of every animation and
 *   the speed the coach talks. That is the honest version of "how much have I
 *   got today", because it is about right now, not about your identity.
 *
 *   EQUIPMENT filters which movements get offered, never how hard they are.
 *
 *   The timer's swap line offers an easier version of the exact movement you
 *   are already doing, at the moment you need it.
 *
 * The arithmetic, so nobody has to trust the `minutes` field: three movements
 * at 45 + 40 + 35 seconds is 2 minutes of work per round, twice over is 4, plus
 * five 45-second rests is another 3.75. Call it 8.
 */
export const SESSION = {
  rounds: 2,
  restSeconds: 45,
  minutes: 8,
  blurb:
    'Three movements, two rounds, unhurried rests. Short enough to finish on a bad day — and stopping after one still counts.',
  exercises: ['jumpingjacks', 'pushups', 'jumpingsquats'],
}
