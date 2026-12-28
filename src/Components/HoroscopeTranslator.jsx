import { useEffect, useState } from "react";

// Usage: <HoroscopeTranslator text={horoscopeTextFromYourApi} />
// Translation: MyMemory free API. 500 bytes per request, about 5000 characters a day.
const LANGUAGES = [
  ["en", "English"], ["hi", "हिन्दी"], ["ta", "தமிழ்"],
  ["te", "తెలుగు"], ["bn", "বাংলা"], ["or", "ଓଡ଼ିଆ"],
];
const cache = new Map();
const bytes = (s) => new TextEncoder().encode(s).length;

// Cuts the text into pieces of at most 450 bytes, at sentence ends where possible
function chunks(text) {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .flatMap((s) => (bytes(s) > 450 ? s.split(/\s+/) : [s]));
  return parts.reduce((out, part) => {
    const last = out[out.length - 1];
    if (last && bytes(`${last} ${part}`) <= 450) out[out.length - 1] = `${last} ${part}`;
    else out.push(part);
    return out;
  }, []);
}

async function translate(text, lang) {
  const key = `${lang}|${text}`;
  if (cache.has(key)) return cache.get(key);
  const done = [];
  for (const piece of chunks(text)) {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(piece)}&langpair=en|${lang}`
    );
    const data = await res.json();
    if (!res.ok || Number(data.responseStatus) !== 200) throw new Error("translation failed");
    done.push(data.responseData.translatedText);
  }
  const result = done.join(" ");
  cache.set(key, result);
  return result;
}

function HoroscopeTranslator({ text }) {
  const [lang, setLang] = useState("en");
  const [result, setResult] = useState({ key: "", value: "", failed: false });
  const key = `${lang}|${text}`;

  useEffect(() => {
    if (lang === "en" || !text) return;
    let cancelled = false;
    translate(text, lang)
      .then((value) => !cancelled && setResult({ key, value, failed: false }))
      .catch(() => !cancelled && setResult({ key, value: "", failed: true }));
    return () => {
      cancelled = true;
    };
  }, [text, lang, key]);

  const ready = lang !== "en" && result.key === key;
  const shown = ready && !result.failed ? result.value : text;

  return (
    <div>
      <select className="form-select form-select-sm w-auto mb-2" aria-label="Horoscope language"
        value={lang} onChange={(e) => setLang(e.target.value)}>
        {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
      <p lang={ready && !result.failed ? lang : "en"}>{shown}</p>
      {lang !== "en" && !ready && <small>Translating…</small>}
      {ready && result.failed && <small>Translation is unavailable right now, showing English.</small>}
    </div>
  );
}

export default HoroscopeTranslator;