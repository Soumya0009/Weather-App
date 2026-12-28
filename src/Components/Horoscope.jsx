import { useEffect, useState } from "react";
import HoroscopeTranslator from "./HoroscopeTranslator";
import "./Extras.css";

// [Rashi, Hindi, sign name the service expects]
const RASHIS = [
  ["Mesha", "मेष", "aries"], ["Vrishabha", "वृषभ", "taurus"], ["Mithuna", "मिथुन", "gemini"],
  ["Karka", "कर्क", "cancer"], ["Simha", "सिंह", "leo"], ["Kanya", "कन्या", "virgo"],
  ["Tula", "तुला", "libra"], ["Vrishchika", "वृश्चिक", "scorpio"], ["Dhanu", "धनु", "sagittarius"],
  ["Makara", "मकर", "capricorn"], ["Kumbha", "कुंभ", "aquarius"], ["Meena", "मीन", "pisces"],
];
const KEY = "rashi";

function savedSign() {
  try {
    const value = localStorage.getItem(KEY);
    return RASHIS.some(([, , sign]) => sign === value) ? value : "aries";
  } catch {
    return "aries";
  }
}

function Horoscope() {
  const [sign, setSign] = useState(savedSign);
  const [result, setResult] = useState({ sign: "", text: "", date: "", failed: false });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://freehoroscopeapi.com/api/v1/get-horoscope/daily?sign=${sign}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then(({ data }) => setResult({ sign, text: data.horoscope, date: data.date, failed: false }))
      .catch((e) => {
        if (e.name !== "AbortError") setResult({ sign, text: "", date: "", failed: true });
      });
    return () => controller.abort();
  }, [sign]);

  const change = (value) => {
    setSign(value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // the choice just won't be remembered
    }
  };

  const ready = result.sign === sign;

  return (
    <section className="horoscope">
      <h3>Daily Rashifal</h3>
      <select className="form-select form-select-sm" aria-label="Choose your Rashi" value={sign}
        onChange={(e) => change(e.target.value)}>
        {RASHIS.map(([name, hindi, value]) => (
          <option key={value} value={value}>{name} ({hindi})</option>
        ))}
      </select>

      <div aria-live="polite" className="reading">
        {!ready && <p>Loading…</p>}
        {ready && result.failed && <p>Could not load the horoscope. Please try again later.</p>}
        {ready && !result.failed && (
          <>
            <small className="d-block mb-2">{result.date}</small>
            <HoroscopeTranslator text={result.text} />
          </>
        )}
      </div>
      <small>
        For fun only. Text by{" "}
        <a href="https://freehoroscopeapi.com/" target="_blank" rel="noreferrer">FreeHoroscopeAPI</a>, matched by
        sign name; it is not a Vedic Moon-sign reading.
      </small>
    </section>
  );
}

export default Horoscope;