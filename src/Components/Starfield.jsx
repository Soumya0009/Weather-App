import { useEffect, useRef } from "react";

// A Milky Way band with thousands of small stars, drawn once
function Starfield() {
  const ref = useRef(null);

  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // bell-shaped spread around zero
    const spread = () => (random() + random() + random() - 1.5) / 1.5;

    const glow = (x, y, r, colour) => {
      const fade = ctx.createRadialGradient(x, y, 0, x, y, r);
      fade.addColorStop(0, `rgba(${colour})`);
      fade.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fade;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const star = (x, y) => {
      const bright = random() ** 4;
      ctx.fillStyle = `hsla(${random() < 0.7 ? 215 : 35}, 80%, 88%, ${0.25 + bright * 0.75})`;
      ctx.beginPath();
      ctx.arc(x, y, 0.4 + bright * 1.6, 0, Math.PI * 2);
      ctx.fill();
    };

    ctx.fillStyle = "#02030a";
    ctx.fillRect(0, 0, 1600, 1000);
    for (let i = 0; i < 1800; i++) star(random() * 1600, random() * 1000);

    ctx.save();
    ctx.translate(800, 500);
    ctx.rotate(-0.5);
    for (let i = 0; i < 260; i++) {
      const x = spread() * 1300;
      glow(x, spread() * 190, 40 + random() * 110, Math.abs(x) < 320 ? "214,180,140,0.09" : "120,140,200,0.07");
    }
    for (let i = 0; i < 5000; i++) star(spread() * 1400, spread() * 220);
    // dark dust lanes along the middle
    for (let i = 0; i < 150; i++) glow(spread() * 1100, spread() * 60 + 10, 15 + random() * 45, "3,2,8,0.45");
    ctx.restore();
  }, []);

  return <canvas ref={ref} width="1600" height="1000" className="starfield" aria-hidden="true" />;
}

export default Starfield;
