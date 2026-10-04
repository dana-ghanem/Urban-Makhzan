/** Same proportions as the map images in public/home (600 × 766). */
const W = 300;
const H = 383;
import type { Locale } from "@/types/content";

const COLS = 3;
const ROWS = 4;
const cw = W / COLS;
const ch = H / ROWS;

/** Which way each shared edge's tab points: +1 down/right, -1 up/left. Fixed so the pieces always fit. */
const hTab = (r: number, c: number) => ((r * 5 + c * 3) % 2 ? 1 : -1);
const vTab = (r: number, c: number) => ((r * 3 + c * 7) % 2 ? 1 : -1);

type Pt = [number, number];

/** One edge from a to b, with a jigsaw knob bulging outward (bump 1), inward (-1) or flat (0). */
function edge(a: Pt, b: Pt, bump: number) {
  if (!bump) return `L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const out: Pt = [d[1], -d[0]]; // outward for a clockwise outline
  const p = (t: number, o: number) => {
    const x = a[0] + d[0] * L * t + out[0] * L * o * bump;
    const y = a[1] + d[1] * L * t + out[1] * L * o * bump;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  return `L${p(0.36, 0)}C${p(0.44, 0)} ${p(0.28, 0.26)} ${p(0.5, 0.26)}C${p(0.72, 0.26)} ${p(0.56, 0)} ${p(0.64, 0)}L${p(1, 0)}`;
}

function piecePath(r: number, c: number) {
  const x0 = c * cw;
  const y0 = r * ch;
  const x1 = x0 + cw;
  const y1 = y0 + ch;
  const top = r === 0 ? 0 : -hTab(r - 1, c);
  const right = c === COLS - 1 ? 0 : vTab(r, c);
  const bottom = r === ROWS - 1 ? 0 : hTab(r, c);
  const left = c === 0 ? 0 : -vTab(r, c - 1);
  return `M${x0} ${y0}${edge([x0, y0], [x1, y0], top)}${edge([x1, y0], [x1, y1], right)}${edge([x1, y1], [x0, y1], bottom)}${edge([x0, y1], [x0, y0], left)}Z`;
}

/**
 * The website's own map of Lebanon (OpenStreetMap data, Urban Makhzan style),
 * saved as an image in each language and shown through every piece.
 * Recreate the images after changing the map style.
 */
function MapArt({ locale }: { locale: Locale }) {
  return (
    <>
      <image href={`/home/lebanon-map-${locale}.webp`} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
      <text x={W - 6} y={H - 6} textAnchor="end" fontSize="7" fill="var(--color-muted)" style={{ fontFamily: "var(--font-sans)" }}>
        © OpenStreetMap
      </text>
    </>
  );
}

/**
 * Lebanon as a jigsaw: when the page opens, the pieces fly in from around the
 * box and lock together, then the seams fade and the cities appear.
 */
export default function PuzzleMap({ locale, className }: { locale: Locale; className?: string }) {
  const pieces = Array.from({ length: ROWS * COLS }, (_, i) => {
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    const cx = (c + 0.5) * cw;
    const cy = (r + 0.5) * ch;
    // Scatter outward from the centre, each piece a little turned.
    const dx = (cx - W / 2) * 1.1 + (c - 1) * 30;
    const dy = (cy - H / 2) * 0.9 + (r % 2 ? 24 : -24);
    const rot = ((i * 37) % 50) - 25;
    // Order: a loose spiral so the map fills from the middle out.
    const order = [4, 7, 5, 3, 1, 10, 8, 6, 0, 2, 9, 11].indexOf(i);
    return { i, r, c, d: piecePath(r, c), style: { "--dx": `${dx.toFixed(0)}px`, "--dy": `${dy.toFixed(0)}px`, "--r": `${rot}deg`, "--o": `${cx.toFixed(0)}px ${cy.toFixed(0)}px`, animationDelay: `${150 + order * 110}ms` } as React.CSSProperties };
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} direction="ltr" role="img" aria-label={locale === "ar" ? "خريطة لبنان" : "Map of Lebanon"}>
      <defs>
        <g id="pz-art">
          <MapArt locale={locale} />
        </g>
        {pieces.map((p) => (
          <clipPath key={p.i} id={`pz-${p.i}`}>
            <path d={p.d} />
          </clipPath>
        ))}
      </defs>
      {pieces.map((p) => (
        <g key={p.i} className="puzzle-piece" style={p.style}>
          <use href="#pz-art" clipPath={`url(#pz-${p.i})`} />
          <path d={p.d} fill="none" stroke="var(--color-ink)" strokeWidth="0.8" className="puzzle-seam" />
        </g>
      ))}
    </svg>
  );
}
