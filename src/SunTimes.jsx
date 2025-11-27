import React, { useEffect, useState } from "react";
import SunCalc from "suncalc";

function SunEarthMoon({ lat, lon }) {
  const [data, setData] = useState({
    sunrise: null,
    sunset: null,
    sunAlt: 0,
    sunAzi: 0,
    moonPhase: 0,
    progress: 0,
  });

  useEffect(() => {
    const update = () => {
      const now = new Date();

      // Sun
      const times = SunCalc.getTimes(now, lat, lon);
      const pos = SunCalc.getPosition(now, lat, lon);

      const sunrise = times.sunrise.getTime();
      const sunset = times.sunset.getTime();
      const current = now.getTime();
      const dayLength = sunset - sunrise;

      let progress = (current - sunrise) / dayLength;
      progress = Math.max(0, Math.min(1, progress));

      // Moon
      const moon = SunCalc.getMoonIllumination(now);

      setData({
        sunrise: times.sunrise,
        sunset: times.sunset,
        sunAlt: pos.altitude * (180 / Math.PI),
        sunAzi: pos.azimuth * (180 / Math.PI),
        moonPhase: moon.fraction,
        progress,
      });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [lat, lon]);

  // Sun position (percentage in container)
  const sunX = data.progress * 70 + 15;
  const sunY = 40 - data.sunAlt * 0.2;

  // Moon opposite sun
  const moonX = 100 - sunX;
  const moonY = 100 - sunY;

  // Earth rotation (based on azimuth)
  const earthRotation = data.sunAzi * 2;

  // Moon shading (phase)
  const moonShade = 1 - data.moonPhase;

  const fmt = (t) =>
    t ? t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--";

  return (
    <div
      style={{
        width: "100%",
        aspectRatio: "16/9",
        position: "relative",
        borderRadius: "16px",
        overflow: "hidden",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* TOP LEFT Sunrise & Sunset */}
      <div
        style={{
          position: "absolute",
          top: "12px",
          left: "12px",
          background: "rgba(0,0,0,0.45)",
          padding: "8px 12px",
          borderRadius: "10px",
          color: "white",
          fontSize: "15px",
          backdropFilter: "blur(4px)",
        }}
      >
        🌅 {fmt(data.sunrise)} <br />
        🌇 {fmt(data.sunset)}
      </div>

      {/* EARTH — no shading */}
      <img
        src="/earth.png"
        alt="earth"
        style={{
          position: "absolute",
          width: "42%",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) rotate(${earthRotation}deg)`,
        }}
      />

      {/* SUN */}
      <img
        src="/sun.png"
        alt="sun"
        style={{
          position: "absolute",
          width: "18%",
          left: `${sunX}%`,
          top: `${sunY}%`,
          transform: "translate(-50%, -50%)",
          filter: "drop-shadow(0 0 25px #ff0)",
        }}
      />

      {/* MOON + phase shading */}
      <div
        style={{
          position: "absolute",
          width: "12%",
          left: `${moonX}%`,
          top: `${moonY}%`,
          transform: "translate(-50%, -50%)",
        }}
      >
        <img
          src="/moon.png"
          alt="moon"
          style={{ width: "100%", filter: "drop-shadow(0 0 8px #aaa)" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            backgroundColor: "black",
            opacity: moonShade,
          }}
        />
      </div>

      {/* TOP RIGHT INFO */}
      <div
        style={{
          position: "absolute",
          right: "12px",
          top: "12px",
          background: "rgba(0,0,0,0.45)",
          padding: "10px 16px",
          borderRadius: "10px",
          color: "white",
          fontSize: "14px",
          backdropFilter: "blur(4px)",
        }}
      >
        Sun Alt: {data.sunAlt.toFixed(1)}° <br />
        Sun Azi: {data.sunAzi.toFixed(1)}° <br />
        Moon: {(data.moonPhase * 100).toFixed(0)}%
      </div>
    </div>
  );
}

export default SunEarthMoon;
