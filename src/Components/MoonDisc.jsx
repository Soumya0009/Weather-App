import { useId } from "react";

// Draws the lit part of the Moon over a dim full disc
function MoonDisc({ fraction, waxing, lat }) {
  const clip = useId();
  const r = 50;
  const rx = r * Math.abs(1 - 2 * fraction);
  const lit = `M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${rx} ${r} 0 0 ${fraction > 0.5 ? 1 : 0} 0 ${-r} Z`;
  const flip = waxing === lat >= 0 ? 1 : -1;

  return (
    <svg viewBox="-50 -50 100 100" width="100%" role="img" aria-label="moon">
      <defs>
        <clipPath id={clip}>
          <path d={lit} transform={`scale(${flip} 1)`} />
        </clipPath>
      </defs>
      <image href="/moon.png" x="-50" y="-50" width="100" height="100" opacity="0.2" />
      <image href="/moon.png" x="-50" y="-50" width="100" height="100" clipPath={`url(#${clip})`} />
    </svg>
  );
}

export default MoonDisc;
