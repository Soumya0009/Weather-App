import { useEffect, useState } from "react";

// The current time in the searched place, not on this device
function LocalClock({ timezone }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="local-clock">
      <time dateTime={now.toISOString()}>
        {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: timezone })}
      </time>
      <small>
        {now.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", timeZone: timezone })}
        {" · "}
        {timezone}
      </small>
    </div>
  );
}

export default LocalClock;
