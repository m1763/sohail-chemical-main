/**
 * Original laboratory-inspired vector artwork.
 *
 * Used in place of stock photography so every section carries a consistent,
 * on-brand scientific visual language that stays crisp at any size, adds no
 * network weight and causes no layout shift. Drop-in photography can replace
 * these later without touching page structure.
 */

/** Molecular lattice — hexagonal ring network with bonded nodes. */
export function MoleculeLattice({
  className = "",
  opacity = 1,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <svg
      viewBox="0 0 480 360"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ opacity }}
    >
      <defs>
        <linearGradient id="ml-bond" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <g stroke="url(#ml-bond)" strokeWidth="1.5">
        {/* hexagon 1 */}
        <path d="M150 90 L200 62 L250 90 L250 146 L200 174 L150 146 Z" />
        {/* fused hexagon 2 */}
        <path d="M250 90 L300 62 L350 90 L350 146 L300 174 L250 146" />
        {/* pendant ring */}
        <path d="M200 174 L200 230 L150 258 L100 230 L100 174 L150 146" />
        {/* bonds out */}
        <path d="M100 174 L52 146" />
        <path d="M350 90 L398 62" />
        <path d="M300 174 L300 230" />
        <path d="M250 146 L250 202" strokeDasharray="5 5" />
      </g>
      <g fill="currentColor">
        {[
          [150, 90], [200, 62], [250, 90], [250, 146], [200, 174], [150, 146],
          [300, 62], [350, 90], [350, 146], [300, 174],
          [200, 230], [150, 258], [100, 230], [100, 174],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" />
        ))}
      </g>
      <g fill="currentColor" opacity="0.55">
        {[[52, 146], [398, 62], [300, 230], [250, 202]].map(([cx, cy]) => (
          <circle key={`t-${cx}-${cy}`} cx={cx} cy={cy} r="6" />
        ))}
      </g>
    </svg>
  );
}

/** Laboratory glassware group — flask, beaker, graduated cylinder. */
export function Glassware({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 260" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="gw-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.42" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Erlenmeyer flask */}
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M118 34 h44" />
        <path d="M126 34 v42 L84 190 a14 14 0 0 0 13 20 h86 a14 14 0 0 0 13 -20 L154 76 V34" />
      </g>
      <path
        d="M101 150 h78 l19 40 a14 14 0 0 1 -13 20 h-86 a14 14 0 0 1 -13 -20 z"
        fill="url(#gw-liquid)"
      />
      <g fill="currentColor" opacity="0.5">
        <circle cx="126" cy="176" r="4" />
        <circle cx="150" cy="164" r="2.8" />
        <circle cx="163" cy="184" r="3.4" />
      </g>

      {/* Beaker */}
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M206 84 h62 v112 a12 12 0 0 1 -12 12 h-38 a12 12 0 0 1 -12 -12 z" />
        <path d="M200 84 h74" />
        <path d="M252 110 h14M252 132 h14M252 154 h14" strokeWidth="2" opacity="0.6" />
      </g>
      <path
        d="M206 146 h62 v50 a12 12 0 0 1 -12 12 h-38 a12 12 0 0 1 -12 -12 z"
        fill="url(#gw-liquid)"
        opacity="0.75"
      />

      {/* Graduated cylinder */}
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M42 62 h34 v134 h-34 z" />
        <path d="M36 62 h46" />
        <path d="M30 208 h58" />
        <path d="M42 88 h12M42 108 h12M42 128 h12M42 148 h12M42 168 h12" strokeWidth="2" opacity="0.6" />
      </g>
      <path d="M42 140 h34 v56 h-34 z" fill="url(#gw-liquid)" opacity="0.65" />
    </svg>
  );
}

/** Concentric analytical rings — used as a decorative corner motif. */
export function AnalyticalRings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 300" fill="none" aria-hidden="true" className={className}>
      <g stroke="currentColor" fill="none">
        <circle cx="150" cy="150" r="140" strokeWidth="1" opacity="0.25" />
        <circle cx="150" cy="150" r="108" strokeWidth="1" opacity="0.35" strokeDasharray="3 7" />
        <circle cx="150" cy="150" r="76" strokeWidth="1.5" opacity="0.5" />
        <circle cx="150" cy="150" r="44" strokeWidth="1" opacity="0.4" strokeDasharray="2 6" />
        {/* orbiting electrons */}
        <ellipse cx="150" cy="150" rx="140" ry="54" strokeWidth="1.2" opacity="0.35" />
        <ellipse
          cx="150" cy="150" rx="140" ry="54" strokeWidth="1.2" opacity="0.35"
          transform="rotate(60 150 150)"
        />
        <ellipse
          cx="150" cy="150" rx="140" ry="54" strokeWidth="1.2" opacity="0.35"
          transform="rotate(120 150 150)"
        />
      </g>
      <g fill="currentColor">
        <circle cx="150" cy="150" r="7" />
        <circle cx="290" cy="150" r="5" opacity="0.7" />
        <circle cx="80" cy="271" r="5" opacity="0.55" />
        <circle cx="80" cy="29" r="5" opacity="0.55" />
      </g>
    </svg>
  );
}

/** Chromatogram trace — signal peaks, evoking HPLC analysis. */
export function Chromatogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 120" fill="none" aria-hidden="true" className={className}>
      <path
        d="M0 104 H44 c8 0 10 -46 18 -46 s10 46 18 46 h26 c9 0 11 -74 20 -74 s11 74 20 74 h30 c7 0 9 -30 16 -30 s9 30 16 30 h34 c8 0 10 -56 19 -56 s11 56 19 56 h44 c6 0 8 -22 14 -22 s8 22 14 22 h48"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M0 104 H400" stroke="currentColor" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

/**
 * Full hero visual — glassware over a molecular lattice inside a rounded
 * navy panel, with a chromatogram baseline.
 */
export function HeroVisual({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-hero shadow-navy ${className}`}
    >
      <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
      <MoleculeLattice
        className="absolute -right-10 -top-8 h-[62%] w-auto text-secondary"
        opacity={0.5}
      />
      <AnalyticalRings className="absolute -bottom-24 -left-24 h-72 w-72 text-white/25" />

      <div className="relative flex h-full flex-col justify-between p-7 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
              Since 1993
            </div>
            <div className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
              Laboratory &amp; Industrial Supply
            </div>
          </div>
        </div>

        <Glassware className="mx-auto my-6 h-40 w-auto text-white sm:h-52" />

        <div>
          <Chromatogram className="h-14 w-full text-secondary" />
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
            <span>HPLC Solvents</span>
            <span>Research Grade</span>
            <span>99.999% Metals</span>
          </div>
        </div>
      </div>
    </div>
  );
}
