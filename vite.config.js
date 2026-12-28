import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // forwards /news-rss to Google News (the live site uses netlify/functions/news-rss.mts)
  server: {
    proxy: {
      "/news-rss": {
        target: "https://news.google.com",
        changeOrigin: true,
        followRedirects: true,
        rewrite: (path) => path.replace("/news-rss", "/rss/search"),
      },
    },
  },
  plugins: [react()],
})
