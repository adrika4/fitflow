/**
 * What the person actually has to train with.
 *
 * This exists to solve a specific way fitness apps make beginners feel
 * stupid: showing them a cable row when they are standing in a bedroom.
 *
 * Read carefully what this does NOT do. It does not gate anything behind
 * "advanced", it does not reward you for owning more gear, and having no
 * equipment is not presented as a lesser option — the copy for 'none' is
 * the most encouraging of the three, because that is the person most
 * likely to quit.
 *
 * Each level is cumulative: 'some' can also do everything 'none' can, and
 * 'gym' can do everything. See allows() below.
 */
export const EQUIPMENT = [
  {
    id: 'none',
    label: 'Nothing at all',
    hint: 'Just me and some floor',
    blurb:
      'Which is genuinely enough. Everything in the timer works with no equipment, and always will.',
  },
  {
    id: 'some',
    label: 'A few things',
    hint: 'Dumbbells, a band, a mat',
    blurb:
      'We will mix in a few movements that use them, and never require them.',
  },
  {
    id: 'gym',
    label: 'A full gym',
    hint: 'Machines and racks',
    blurb:
      'The library opens up. The session stays the same length — more options, not more obligation.',
  },
]

export const getEquipment = (id) =>
  EQUIPMENT.find((e) => e.id === id) || EQUIPMENT[0]

/** Rank, so the check is a comparison rather than a pile of if-statements. */
const RANK = { none: 0, some: 1, gym: 2 }

/**
 * Can somebody with `owned` equipment do a movement that needs `needs`?
 * Unknown values fall back to yes — an unrecognised tag from the wger API
 * should never cause a movement to silently vanish from the list.
 */
export const allows = (owned, needs) => {
  const have = RANK[owned]
  const want = RANK[needs]
  if (have === undefined || want === undefined) return true
  return have >= want
}
