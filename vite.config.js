import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const key = loadEnv(mode, process.cwd(), "").GNEWS_API_KEY ?? ""
  return {
  // forwards /news-rss to Google News (the live site uses netlify/functions/news-rss.mts)
  server: {
    proxy: {
      // the key is added here, so it never reaches the browser
      "/news-api": {
        target: "https://gnews.io",
        changeOrigin: true,
        rewrite: (path) => path.replace("/news-api", "/api/v4/search") + `&apikey=${key}`,
      },
      "/news-rss": {
        target: "https://news.google.com",
        changeOrigin: true,
        followRedirects: true,
        rewrite: (path) => path.replace("/news-rss", "/rss/search"),
      },
    },
  },
  plugins: [react()],
  }
})
