// Serves /news-api on the live site. Set GNEWS_API_KEY in the Netlify environment variables.
export default async (req: Request) => {
  const q = new URL(req.url).searchParams.get("q")?.trim();
  const key = process.env.GNEWS_API_KEY;
  if (!key || !q || q.length > 200) return new Response("News search unavailable", { status: 400 });

  const params = new URLSearchParams({ q, lang: "en", max: "10", sortby: "publishedAt", apikey: key });
  const res = await fetch(`https://gnews.io/api/v4/search?${params}`, { signal: AbortSignal.timeout(8000) });
  return new Response(await res.text(), {
    status: res.status,
    headers: {
      "Content-Type": "application/json",
      // share one result per search for 30 minutes to save the daily allowance
      ...(res.ok && { "Netlify-CDN-Cache-Control": "public, durable, max-age=1800", "Netlify-Vary": "query=q" }),
    },
  });
};

export const config = { path: "/news-api", method: "GET" };
