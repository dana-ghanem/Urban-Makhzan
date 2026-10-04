/**
 * Faint architectural line drawing: a Lebanese central-hall house with its
 * triple-arched window, red-tile roof and balcony. Used as quiet decoration
 * on cards and dark panels; colour comes from `currentColor`.
 */
export default function LineArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 320" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* roof */}
      <path d="M40 112 200 48l160 64" />
      <path d="M58 112h284" />
      {[...Array(9)].map((_, i) => (
        <path key={i} d={`M${200 - (i + 1) * 16} ${48 + (i + 1) * 6.4}h${(i + 1) * 32}`} opacity="0.5" />
      ))}
      {/* walls */}
      <path d="M62 112v196M338 112v196M40 308h320" />
      {/* triple arches */}
      {[150, 186, 222].map((x) => (
        <path key={x} d={`M${x} 236v-70a14 14 0 0 1 28 0v70`} />
      ))}
      <path d="M142 236h108M142 156h108" />
      {/* side windows */}
      {[84, 284].map((x) => (
        <g key={x}>
          <path d={`M${x} 226v-52a16 16 0 0 1 32 0v52z`} />
          <path d={`M${x + 16} 158v68M${x} 196h32`} opacity="0.6" />
        </g>
      ))}
      {/* balcony */}
      <path d="M132 244h136M132 260h136M132 244v16M268 244v16" />
      {[...Array(11)].map((_, i) => (
        <path key={i} d={`M${142 + i * 12} 244v16`} opacity="0.6" />
      ))}
      {/* door */}
      <path d="M182 308v-34a18 18 0 0 1 36 0v34" />
      {/* stone courses */}
      {[130, 150, 280, 296].map((y) => (
        <path key={y} d={`M62 ${y}h${y > 250 ? 112 : 70}M${y > 250 ? 226 : 268} ${y}h${y > 250 ? 112 : 70}`} opacity="0.35" />
      ))}
    </svg>
  );
}
