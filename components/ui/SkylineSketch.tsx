/**
 * Hand-drawn line illustration of a Lebanese town: mountains, central-hall
 * houses with triple arches and tiled roofs, a minaret, a bell tower, an
 * arcade and a cedar, with a small red sun. Lines use `currentColor`; the
 * sun uses the brand red.
 */
type House = { x: number; w: number; h: number };

function house({ x, w, h }: House, key: number) {
  const g = 330;
  const top = g - h;
  const mid = x + w / 2;
  const aw = Math.min(14, w / 7);
  const arches = [-1, 0, 1].map((i) => mid + i * (aw + 3) - aw / 2);
  return (
    <g key={key}>
      {/* walls and roof */}
      <path d={`M${x} ${g}V${top}h${w}V${g}`} />
      <path d={`M${x - 6} ${top}L${mid} ${top - h * 0.42}L${x + w + 6} ${top}`} />
      {[0.33, 0.66].map((t) => (
        <path key={t} d={`M${x - 6 + (mid - x + 6) * t} ${top - h * 0.42 * t}H${x + w + 6 - (x + w + 6 - mid) * t}`} opacity="0.45" />
      ))}
      {/* triple-arched window */}
      {arches.map((ax) => (
        <path key={ax} d={`M${ax} ${top + h * 0.62}v${-h * 0.2}a${aw / 2} ${aw / 2} 0 0 1 ${aw} 0v${h * 0.2}`} />
      ))}
      <path d={`M${arches[0] - 4} ${top + h * 0.62}H${arches[2] + aw + 4}`} opacity="0.6" />
      {/* side windows and door */}
      <path d={`M${x + 8} ${top + h * 0.6}v-${h * 0.18}h${aw}v${h * 0.18}zM${x + w - 8 - aw} ${top + h * 0.6}v-${h * 0.18}h${aw}v${h * 0.18}z`} opacity="0.7" />
      <path d={`M${mid - 7} ${g}v-${h * 0.2}a7 7 0 0 1 14 0v${h * 0.2}`} />
    </g>
  );
}

export default function SkylineSketch({ className }: { className?: string }) {
  const houses: House[] = [
    { x: 250, w: 96, h: 70 },
    { x: 520, w: 120, h: 92 },
    { x: 650, w: 84, h: 64 },
    { x: 880, w: 110, h: 84 },
    { x: 1000, w: 80, h: 58 },
  ];
  return (
    <svg viewBox="0 0 1200 340" preserveAspectRatio="xMaxYMax meet" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* sun */}
      <circle cx="820" cy="92" r="24" fill="var(--color-red)" stroke="none" style={{ opacity: "var(--sun-opacity, 1)" }} />
      {/* mountains, far and near */}
      <path d="M0 236 110 196l70 18 110-56 90 34 120-62 110 50 80-22 130 54 110-44 100 30 170-48" opacity="0.35" />
      <path d="M0 262 140 238l90 12 120-30 160 34 130-20 150 28 140-26 120 18 150-22" opacity="0.5" />
      {/* arcade */}
      <path d="M60 330V262h150v68" />
      {[70, 106, 142, 178].map((x) => (
        <path key={x} d={`M${x} 330v-34a12 12 0 0 1 24 0v34`} />
      ))}
      <path d="M56 262h158M56 270h158" opacity="0.6" />
      {/* houses */}
      {houses.map(house)}
      {/* bell tower */}
      <path d="M400 330V190h40v140M396 190h48M400 214h40" />
      <path d="M404 190 420 150l16 40M420 150v-16M414 140h12" />
      <path d="M410 206v-8a10 10 0 0 1 20 0v8" />
      <path d="M408 260h24M408 290h24" opacity="0.5" />
      {/* dome and minaret */}
      <path d="M750 330v-50h70v50M750 280a35 30 0 0 1 70 0M785 250v-10" />
      <path d="M836 330V150h18v180M832 200h26M830 196h30M834 150l11-38 11 38M845 112v-10" />
      <path d="M836 240h18M836 280h18" opacity="0.5" />
      {/* cedar */}
      <path d="M1130 330v-46" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${1100 + i * 6} ${300 - i * 20}q30 -${10 - i} ${60 - i * 12} 0`} />
      ))}
      <path d="M1124 228q6-10 12 0" />
      {/* ground, with a few strokes of texture */}
      <path d="M0 330h1200" />
      <path d="M30 338h90M300 338h140M620 338h70M940 338h120" opacity="0.4" />
    </svg>
  );
}
