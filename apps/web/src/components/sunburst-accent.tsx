/**
 * An original, generated radiating-fan shape, not a reproduction of any
 * third party's logo artwork. Echoes the "bold geometric accent" language
 * seen on teachforthailand.org without copying its actual mark.
 */
export function SunburstAccent({ className, rays = 14 }: { className?: string; rays?: number }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {Array.from({ length: rays }).map((_, i) => (
        <rect
          key={i}
          x="96"
          y="14"
          width="8"
          height="58"
          rx="4"
          fill="currentColor"
          transform={`rotate(${(360 / rays) * i} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="26" fill="currentColor" />
    </svg>
  );
}
