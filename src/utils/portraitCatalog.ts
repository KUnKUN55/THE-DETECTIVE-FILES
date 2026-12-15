/**
 * Shared 1994 Detective Noir portrait library for all Case 01–12 characters.
 *
 * Rules (enforced in services/__tests__/caseEngine.test.ts):
 * - No two characters inside the same case share a portrait.
 * - A recurring character (same englishName) keeps one portrait in every case.
 * - SIGNATURE portraits belong to one named person only and are never reused
 *   for anybody else.
 * - The GENERIC pool is reused across different cases, because the project has
 *   fewer photos than roles. Add new photos here to reduce that reuse.
 */
export const SIGNATURE_PORTRAITS = {
  // Case 01 cast
  edward: '/images/portrait-edward.jpg',
  eleanor: '/images/portrait-eleanor.jpg',
  julian: '/images/portrait-julian.jpg',
  crane: '/images/portrait-crane.jpg',
  henry: '/images/portrait-henry.jpg',
  clara: '/images/portrait-clara.jpg',
  lucy: '/images/portrait-lucy.jpg',
  mercer: '/images/portrait-mercer.jpg',

  // Key recurring Ashford City figures
  inspectorGray: '/images/portrait-inspector-gray.jpg',
  hargraves: '/images/portrait-hargraves.jpg',
  evelynRoss: '/images/portrait-evelyn-ross.jpg',
} as const;

export const GENERIC_PORTRAITS = {
  manFormalDark: '/images/portrait-man-formal-dark.jpg',
  manBeardedWarm: '/images/portrait-man-bearded-warm.jpg',
  manGlassesScholar: '/images/portrait-man-glasses-scholar.jpg',
  manConductor: '/images/portrait-man-conductor.jpg',
  manPrisoner: '/images/portrait-man-prisoner.jpg',
  womanSecretary: '/images/portrait-woman-secretary.jpg',
  womanAristocrat: '/images/portrait-woman-aristocrat.jpg',
  womanArchivist: '/images/portrait-woman-archivist.jpg',
  womanWitness: '/images/portrait-woman-witness.jpg',
} as const;

export const PORTRAITS = { ...SIGNATURE_PORTRAITS, ...GENERIC_PORTRAITS } as const;
