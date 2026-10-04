import type { ContentTable } from "@/types/content";

/**
 * Faint pencil-style drawings for the dashboard's content cards, one per kind:
 * a folded map for sites, pages and a pen for articles, books for
 * publications, a building under a crane for projects. Colour comes from
 * `currentColor`.
 */
const common = { viewBox: "0 0 160 120", fill: "none", stroke: "currentColor", strokeWidth: 1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

function Sites({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      {/* folded map */}
      <path d="M18 34 58 22l44 12 40-12v72l-40 12-44-12-40 12z" />
      <path d="M58 22v72M102 34v72" opacity="0.6" />
      {/* contour lines */}
      <path d="M26 62c10-8 22-10 30-4s18 8 26 2 20-10 30-4 18 6 24 2" opacity="0.5" />
      <path d="M30 76c10-6 20-6 28-1s18 6 26 1 20-6 28-1 14 4 20 1" opacity="0.4" />
      <path d="M70 48c6-4 14-4 18 0s10 6 16 2" opacity="0.4" />
      {/* route */}
      <path d="M32 92c12-6 18-18 32-20s22 6 30-4" strokeDasharray="2 4" />
      {/* pin */}
      <path d="M112 66c0-9-6-15-13-15s-13 6-13 15c0 10 13 22 13 22s13-12 13-22Z" />
      <circle cx="99" cy="65" r="4.5" />
    </svg>
  );
}

function Articles({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      {/* two pages, like the bilingual spread */}
      <path d="M22 26h52v80H22zM80 26h52v80H80z" />
      <path d="M74 26c2 2 4 2 6 0M74 106c2-2 4-2 6 0" opacity="0.5" />
      {[38, 46, 54, 62, 70, 78, 86].map((y) => (
        <path key={y} d={`M30 ${y}h${y === 86 ? 22 : 36}`} opacity="0.5" />
      ))}
      {[38, 46, 54, 62, 70, 78, 86].map((y) => (
        <path key={`r${y}`} d={`M${y === 86 ? 102 : 88} ${y}h${y === 86 ? 22 : 36}`} opacity="0.5" />
      ))}
      {/* pen */}
      <path d="m146 14-38 52-4 12 10-8 38-52z" />
      <path d="m142 20 6 4M108 66l6 4" opacity="0.6" />
    </svg>
  );
}

function Publications({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      {/* stack of books */}
      <path d="M26 100h96v10H26zM30 88h88v12H30zM22 76h92v12H22z" />
      <path d="M34 100v10M42 88v12M30 76v12" opacity="0.6" />
      {/* standing books */}
      <path d="M44 76V30h14v46M58 76V22h12v54M70 76V36h16v40" />
      <path d="M48 38h6M48 44h6M61 30h6M61 36h6M74 44h8" opacity="0.6" />
      {/* leaning book */}
      <path d="m88 76 14-46 13 4-14 46" />
      {/* open book on top */}
      <path d="M100 76c8-4 16-4 24 0 8-4 16-4 24 0v-24c-8-4-16-4-24 0-8-4-16-4-24 0z" opacity="0.8" />
      <path d="M124 52v24" opacity="0.6" />
    </svg>
  );
}

function Projects({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      {/* crane */}
      <path d="M118 108V16M112 108V16M112 16h6M112 22h-80l86-6" />
      {[30, 44, 58, 72, 86, 100].map((y) => (
        <path key={y} d={`M112 ${y}l6 6M118 ${y}l-6 6`} opacity="0.5" />
      ))}
      <path d="M118 22h22v8h-22" />
      <path d="M48 22v26" strokeDasharray="2 3" />
      <path d="M43 48h10v6H43z" />
      {/* building with arches under scaffolding */}
      <path d="M20 108V64h72v44" />
      <path d="M16 64h80" />
      {[30, 50, 70].map((x) => (
        <path key={x} d={`M${x} 98V84a6 6 0 0 1 12 0v14`} />
      ))}
      <path d="M20 76h72" opacity="0.4" />
      <path d="M14 108V58M98 108V58M14 58h84M14 84h6M92 84h6" opacity="0.5" />
      <path d="M8 108h136" />
    </svg>
  );
}

const sketches: Record<ContentTable, (p: { className?: string }) => React.ReactElement> = { sites: Sites, articles: Articles, publications: Publications, projects: Projects };

export default function CardSketch({ table, className }: { table: ContentTable; className?: string }) {
  const Sketch = sketches[table];
  return <Sketch className={className} />;
}
