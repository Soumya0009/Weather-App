import { useEffect, useState } from "react";

// Short description of the place from Wikipedia (no key needed)
async function lookUp(town, signal) {
  const [city, state] = town.split(",").map((part) => part.trim());
  for (const title of [city, state && `${city}, ${state}`].filter(Boolean)) {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, { signal });
    if (!res.ok) continue;
    const page = await res.json();
    if (page.type === "standard") return page;
  }
  return null;
}

function PlaceInfo({ town }) {
  const [result, setResult] = useState({ town: "", page: null });

  useEffect(() => {
    const controller = new AbortController();
    lookUp(town, controller.signal)
      .then((page) => setResult({ town, page }))
      .catch((e) => e.name !== "AbortError" && setResult({ town, page: null }));
    return () => controller.abort();
  }, [town]);

  const page = result.town === town ? result.page : null;
  if (!page) return null;

  return (
    <>
      <h4>About {page.title}</h4>
      {page.thumbnail && (
        <img src={page.originalimage?.source ?? page.thumbnail.source} alt={page.title}
          style={{ width: "100%", maxHeight: 360, objectFit: "cover", borderRadius: 12, marginBottom: "0.75rem" }} />
      )}
      <p>{page.extract}</p>
      <p><a href={page.content_urls.desktop.page} target="_blank" rel="noreferrer">Read more on Wikipedia</a></p>
    </>
  );
}

export default PlaceInfo;
