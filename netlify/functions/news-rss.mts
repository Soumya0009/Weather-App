// Serves /news-rss on the live site by fetching the Google News feed, which
// browsers can't read directly (CORS). Locally, vite.config.js proxies the same path.
export default async (req: Request) => {
  const q = new URL(req.url).searchParams.get("q")?.trim();
  if (!q || q.length > 200) return new Response("Missing or invalid search", { status: 400 });

  const params = new URLSearchParams({ q, hl: "en-US", gl: "US", ceid: "US:en" });
  try {
    const res = await fetch(`https://news.google.com/rss/search?${params}`, {
      signal: AbortSignal.timeout(8000),
    });
    const body = await res.text();
    if (!res.ok || !body.includes("<rss")) throw new Error(`Google News answered ${res.status}`);
    return new Response(body, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        // share one result per search for 30 minutes, then refresh in the background
        "Netlify-CDN-Cache-Control": "public, durable, max-age=1800, stale-while-revalidate=86400",
        "Netlify-Vary": "query=q",
      },
    });
  } catch (error) {
    console.error("News feed failed:", error);
    return new Response("News feed unavailable", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
};

export const config = { path: "/news-rss", method: "GET" };
