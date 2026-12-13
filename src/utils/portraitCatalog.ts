export interface PortraitSpec {
  gender: 'm' | 'f';
  hairColor: string;
  skinTone: string;
  coatColor: string;
  accentColor: string;
  glasses?: boolean;
  beard?: boolean;
  hat?: boolean;
  hairStyle?: 'short' | 'parted' | 'bun' | 'bob' | 'waves' | 'receding';
}

/**
 * Generates cohesive 1994 Detective Noir editorial archival SVG portrait plates
 * (matching the Rembrandt charcoal/amber lighting of our studio portraits, 100% offline).
 */
export function createNoirPortrait(spec: PortraitSpec): string {
  const {
    gender,
    hairColor,
    skinTone,
    coatColor,
    accentColor,
    glasses = false,
    beard = false,
    hat = false,
    hairStyle = gender === 'f' ? 'bob' : 'parted',
  } = spec;

  const hairBack =
    hairStyle === 'bun'
      ? `<ellipse cx="256" cy="196" rx="92" ry="96" fill="${hairColor}"/><circle cx="328" cy="218" r="34" fill="${hairColor}"/>`
      : hairStyle === 'waves'
        ? `<path d="M162 206 C154 270 162 328 190 362 L322 362 C350 328 358 270 350 206 C344 128 308 98 256 98 C204 98 168 128 162 206 Z" fill="${hairColor}"/>`
        : hairStyle === 'bob'
          ? `<path d="M168 206 C164 260 174 306 202 324 L310 324 C338 306 348 260 344 206 C338 130 304 100 256 100 C208 100 174 130 168 206 Z" fill="${hairColor}"/>`
          : `<ellipse cx="256" cy="176" rx="76" ry="74" fill="${hairColor}"/>`;

  const hairFront =
    hairStyle === 'receding'
      ? `<path d="M192 198 C194 148 214 124 256 126 C298 124 318 148 320 198 C312 166 294 148 256 146 C218 148 200 166 192 198 Z" fill="${hairColor}"/>`
      : hairStyle === 'short'
        ? `<path d="M188 198 C188 134 216 106 256 106 C296 106 324 134 324 198 C314 156 292 138 256 138 C220 138 198 156 188 198 Z" fill="${hairColor}"/>`
        : `<path d="M184 212 C182 136 214 98 260 100 C306 102 332 140 326 212 C318 170 296 144 264 138 C236 134 212 154 194 192 Z" fill="${hairColor}"/>`;

  const hatSvg = hat
    ? `<path d="M148 148 Q256 124 364 148 Q256 164 148 148 Z" fill="#181a20" stroke="#353d4c" stroke-width="2"/><path d="M188 144 C194 94 218 76 256 76 C294 76 318 94 324 144 Z" fill="#1d2028"/><rect x="190" y="130" width="132" height="12" fill="${accentColor}" opacity="0.8"/>`
    : '';

  const glassesSvg = glasses
    ? `<g fill="none" stroke="#d9b577" stroke-width="3"><circle cx="226" cy="208" r="20" fill="rgba(255,245,220,0.06)"/><circle cx="286" cy="208" r="20" fill="rgba(255,245,220,0.06)"/><line x1="246" y1="208" x2="266" y2="208"/><line x1="194" y1="204" x2="206" y2="206"/><line x1="306" y1="206" x2="318" y2="204"/></g>`
    : '';

  const beardSvg = beard
    ? `<path d="M198 228 C202 276 226 308 256 312 C286 308 310 276 314 228 C306 254 286 270 256 270 C226 270 206 254 198 228 Z" fill="${hairColor}" opacity="0.88"/><path d="M230 256 Q256 246 282 256 Q256 264 230 256 Z" fill="${hairColor}"/>`
    : '';

  const collarSvg =
    gender === 'f'
      ? `<path d="M210 340 L256 396 L302 340 L284 328 L256 364 L228 328 Z" fill="#e8decb"/><circle cx="256" cy="368" r="6" fill="${accentColor}"/>`
      : `<path d="M214 338 L256 410 L298 338 L280 326 L256 366 L232 326 Z" fill="#e8decb"/><path d="M248 364 L264 364 L268 438 L256 456 L244 438 Z" fill="${accentColor}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="44%" cy="36%" r="68%">
      <stop offset="0%" stop-color="#2c241e"/>
      <stop offset="56%" stop-color="#151417"/>
      <stop offset="100%" stop-color="#0b0c0f"/>
    </radialGradient>
    <radialGradient id="v" cx="50%" cy="50%" r="55%">
      <stop offset="64%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.72)"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <ellipse cx="214" cy="204" rx="144" ry="158" fill="#c59b57" opacity="0.1"/>
  ${hairBack}
  <path d="M78 512 C94 406 146 354 210 340 L302 340 C366 354 418 406 434 512 Z" fill="${coatColor}"/>
  ${collarSvg}
  <path d="M230 290 L230 346 C244 360 268 360 282 346 L282 290 Z" fill="${skinTone}" opacity="0.88"/>
  <path d="M194 202 C194 138 220 112 256 112 C292 112 318 138 318 202 C318 256 290 304 256 308 C222 304 194 256 194 202 Z" fill="${skinTone}"/>
  <path d="M268 138 C300 156 316 190 310 238 C304 274 282 300 256 306 C284 290 296 250 294 205 C292 174 284 152 268 138 Z" fill="#1a120d" opacity="0.34"/>
  ${hairFront}
  ${hatSvg}
  <path d="M210 192 Q226 184 242 190" fill="none" stroke="#221712" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M270 190 Q286 184 302 192" fill="none" stroke="#221712" stroke-width="3.6" stroke-linecap="round"/>
  <ellipse cx="226" cy="208" rx="11" ry="6.2" fill="#efe4d4"/><circle cx="227" cy="208" r="4.8" fill="#231a15"/><circle cx="225" cy="206" r="1.6" fill="#fff"/>
  <ellipse cx="286" cy="208" rx="11" ry="6.2" fill="#e5d7c4"/><circle cx="285" cy="208" r="4.8" fill="#231a15"/><circle cx="283" cy="206" r="1.6" fill="#fff"/>
  <path d="M256 204 L252 242 Q256 248 264 242" fill="none" stroke="#5b3e2e" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M236 268 Q256 263 276 268 Q256 276 236 268 Z" fill="#7d4642"/>
  ${beardSvg}
  ${glassesSvg}
  <rect width="512" height="512" fill="url(#v)"/>
  <rect x="14" y="14" width="484" height="484" fill="none" stroke="#c59b57" stroke-width="1.5" opacity="0.26"/>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Shared portrait library for recurring and case-specific Ashford City characters */
export const PORTRAITS = {
  // Returning Case 01 photo portraits
  edward: '/images/portrait-edward.jpg',
  eleanor: '/images/portrait-eleanor.jpg',
  julian: '/images/portrait-julian.jpg',
  crane: '/images/portrait-crane.jpg',
  henry: '/images/portrait-henry.jpg',
  clara: '/images/portrait-clara.jpg',
  lucy: '/images/portrait-lucy.svg',
  mercer: '/images/portrait-mercer.jpg',

  // Key recurring Ashford City figures
  inspectorGray: createNoirPortrait({
    gender: 'm',
    hairColor: '#5c5854',
    skinTone: '#d3b293',
    coatColor: '#252a34',
    accentColor: '#7e262e',
    beard: true,
    hat: true,
    hairStyle: 'short',
  }),
  hargraves: createNoirPortrait({
    gender: 'm',
    hairColor: '#9b968f',
    skinTone: '#dbb99b',
    coatColor: '#1b2029',
    accentColor: '#82242e',
    glasses: true,
    hairStyle: 'receding',
  }),
  evelynRoss: createNoirPortrait({
    gender: 'f',
    hairColor: '#3b241c',
    skinTone: '#e0bfa3',
    coatColor: '#23312d',
    accentColor: '#c59b57',
    glasses: true,
    hairStyle: 'bun',
  }),

  // Distinct character portraits for Cases 02-12
  manFormalDark: createNoirPortrait({
    gender: 'm',
    hairColor: '#231b16',
    skinTone: '#d4b090',
    coatColor: '#1a1f28',
    accentColor: '#395749',
    hairStyle: 'parted',
  }),
  manBeardedWarm: createNoirPortrait({
    gender: 'm',
    hairColor: '#4c3222',
    skinTone: '#cba382',
    coatColor: '#2c221b',
    accentColor: '#a8803f',
    beard: true,
    hairStyle: 'short',
  }),
  manGlassesScholar: createNoirPortrait({
    gender: 'm',
    hairColor: '#504943',
    skinTone: '#dab898',
    coatColor: '#24292e',
    accentColor: '#7e262e',
    glasses: true,
    hairStyle: 'receding',
  }),
  manConductor: createNoirPortrait({
    gender: 'm',
    hairColor: '#6f6a64',
    skinTone: '#cfa989',
    coatColor: '#182436',
    accentColor: '#c59b57',
    hat: true,
    beard: true,
    hairStyle: 'short',
  }),
  manPrisoner: createNoirPortrait({
    gender: 'm',
    hairColor: '#4a433d',
    skinTone: '#c8a586',
    coatColor: '#2d3138',
    accentColor: '#4b5563',
    beard: true,
    hairStyle: 'receding',
  }),
  manAristocrat: createNoirPortrait({
    gender: 'm',
    hairColor: '#b7b2a9',
    skinTone: '#dec0a4',
    coatColor: '#1b161b',
    accentColor: '#9e2e39',
    glasses: true,
    beard: true,
    hairStyle: 'parted',
  }),
  womanSecretary: createNoirPortrait({
    gender: 'f',
    hairColor: '#2c1c16',
    skinTone: '#e2c3a8',
    coatColor: '#26232c',
    accentColor: '#c59b57',
    hairStyle: 'bob',
  }),
  womanJournalist: createNoirPortrait({
    gender: 'f',
    hairColor: '#693221',
    skinTone: '#e4c5aa',
    coatColor: '#2b241d',
    accentColor: '#82242e',
    hairStyle: 'waves',
  }),
  womanAristocrat: createNoirPortrait({
    gender: 'f',
    hairColor: '#8e867c',
    skinTone: '#e3c7ad',
    coatColor: '#361922',
    accentColor: '#d9b577',
    hairStyle: 'bun',
  }),
  womanArchivist: createNoirPortrait({
    gender: 'f',
    hairColor: '#483428',
    skinTone: '#d9b89c',
    coatColor: '#1d2b28',
    accentColor: '#a8803f',
    glasses: true,
    hairStyle: 'bun',
  }),
  womanSinger: createNoirPortrait({
    gender: 'f',
    hairColor: '#1e1615',
    skinTone: '#e3c3a6',
    coatColor: '#461520',
    accentColor: '#ead0a1',
    hairStyle: 'waves',
  }),
  womanWitness: createNoirPortrait({
    gender: 'f',
    hairColor: '#56392a',
    skinTone: '#dfbda1',
    coatColor: '#1e2531',
    accentColor: '#648d79',
    hairStyle: 'bob',
  }),
};
