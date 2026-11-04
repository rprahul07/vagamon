/**
 * One wobbly closed ring. The sine terms are fixed, so every render matches.
 * Curving through the midpoints keeps it smooth at any scale with few points.
 */
function contourRing(cx: number, cy: number, radius: number, seed: number) {
  const count = 48;
  const points = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const wobble =
      1 +
      0.17 * Math.sin(3 * angle + seed) +
      0.09 * Math.sin(5 * angle + seed * 1.7) +
      0.04 * Math.sin(9 * angle + seed * 0.6);
    return [cx + radius * wobble * Math.cos(angle), cy + radius * wobble * 0.74 * Math.sin(angle)];
  });
  const midpoint = (i: number) => {
    const [ax, ay] = points[i % count];
    const [bx, by] = points[(i + 1) % count];
    return `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
  };
  let d = `M${midpoint(count - 1)} `;
  points.forEach(([x, y], i) => {
    d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${midpoint(i)} `;
  });
  return `${d}Z`;
}

const RINGS = [
  ...Array.from({ length: 11 }, (_, i) => contourRing(150, 90, 34 * (i + 1), 1.3)),
  ...Array.from({ length: 9 }, (_, i) => contourRing(330, 790, 42 * (i + 1), 4.1)),
  ...Array.from({ length: 8 }, (_, i) => contourRing(1040, 420, 38 * (i + 1), 2.6)),
];

/** Topographic lines. Set the colour with a stroke class in `className`. */
export function Contours({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1240 800"
      preserveAspectRatio="xMidYMid slice"
      className={`absolute inset-0 h-full w-full fill-none ${className}`}
    >
      {RINGS.map((d, i) => (
        // Every fourth ring is heavier, like the index lines on a survey map.
        <path key={i} d={d} strokeWidth={i % 4 === 3 ? 1.4 : 0.7} />
      ))}
    </svg>
  );
}
