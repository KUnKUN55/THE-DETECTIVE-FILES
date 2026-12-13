import React from 'react';

interface Props {
  variant?: 'hero' | 'header' | 'seal';
  className?: string;
}

/**
 * Official Brand Crest & Editorial Wordmark for THE DETECTIVE FILES.
 * Uses our bespoke Victorian brass magnifying-glass & keyhole SVG crest paired with
 * Cormorant Garamond & IBM Plex Mono archival typography.
 */
export const GameLogo: React.FC<Props> = ({ variant = 'hero', className = '' }) => {
  if (variant === 'seal') {
    return (
      <div className={`inline-flex flex-col items-center gap-3 ${className}`}>
        <div className="relative">
          <div className="absolute -inset-2 rounded-full bg-brass-500/15 blur-md pointer-events-none" />
          <img
            src="/images/logo-emblem.svg"
            alt="THE DETECTIVE FILES Emblem"
            className="relative w-24 h-24 rounded-full shadow-dossier select-none"
          />
        </div>
        <div className="text-center">
          <div className="font-mono text-[10px] tracking-[0.28em] text-brass-400 uppercase">
            ASHFORD PRIVATE INVESTIGATIONS • EST. 1991
          </div>
          <div className="font-serif text-3xl font-bold tracking-[0.12em] text-parchment-50 mt-0.5">
            THE DETECTIVE <span className="text-brass-400">FILES</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <img
          src="/images/logo-emblem.svg"
          alt="THE DETECTIVE FILES"
          className="w-9 h-9 rounded-full shadow-md border border-brass-500/40 shrink-0"
        />
        <div className="leading-none">
          <div className="font-serif text-base sm:text-lg font-bold tracking-[0.1em] text-parchment-50">
            THE DETECTIVE <span className="text-brass-400">FILES</span>
          </div>
          <div className="font-mono text-[9px] tracking-[0.22em] text-brass-400/80 uppercase mt-0.5">
            THE ASHFORD FILES
          </div>
        </div>
      </div>
    );
  }

  // Hero variant for Main Menu
  return (
    <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-5 select-none ${className}`}>
      <div className="relative shrink-0">
        <div className="absolute -inset-3 rounded-full bg-brass-500/20 blur-xl pointer-events-none" />
        <img
          src="/images/logo-emblem.svg"
          alt="THE DETECTIVE FILES Crest Logo"
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full shadow-dossier"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.28em] text-brass-400 uppercase">
          <span className="w-6 h-px bg-brass-500/70" />
          <span>ASHFORD PRIVATE INVESTIGATIONS</span>
          <span className="w-6 h-px bg-brass-500/70" />
        </div>

        <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-[0.08em] text-parchment-50 drop-shadow-lg leading-[0.95]">
          THE DETECTIVE
          <span className="block text-brass-400 mt-1 tracking-[0.18em]">FILES</span>
        </h1>

        <p className="font-serif italic text-lg sm:text-xl text-parchment-300 pt-0.5">
          “Two Minds. Countless Clues. One Truth.”
        </p>
      </div>
    </div>
  );
};
