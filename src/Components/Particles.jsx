// Spread particles evenly without Math.random, so they don't jump on re-render
const spread = (i, step) => (i * step) % 100;

// Rain drops, snow flakes or stars
function Particles({ count, type }) {
  return Array.from({ length: count }, (_, i) => (
    <span
      key={i}
      className={type}
      style={{
        left: `${spread(i, 37.7)}%`,
        top: type === "star" ? `${spread(i, 61.3)}%` : undefined,
        animationDelay: `${-spread(i, 13.9) / 10}s`,
        animationDuration:
          type === "drop" ? `${0.7 + (i % 5) * 0.1}s` : type === "flake" ? `${6 + (i % 6)}s` : `${2 + (i % 4)}s`,
      }}
    />
  ));
}

export default Particles;
