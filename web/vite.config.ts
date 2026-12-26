/// <reference types="vitest/config" />
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const fonts = (host: string, cacheName: string) => ({
  urlPattern: new RegExp(`^https://${host}/.*`, "i"),
  handler: "CacheFirst" as const,
  options: { cacheName, expiration: { maxEntries: 10, maxAgeSeconds: 31536000 }, cacheableResponse: { statuses: [0, 200] } },
});

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        // Moves copies that are still open on to a new version
        importScripts: ["/refresh.js"],
        globPatterns: ["**/*.{js,css,html,png,jpg,bin,svg,ico,woff2,json}"],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        runtimeCaching: [fonts("fonts\\.googleapis\\.com", "google-fonts"), fonts("fonts\\.gstatic\\.com", "gstatic-fonts")],
      },
      manifest: {
        name: "K-pop-World",
        short_name: "K-pop-World",
        description: "Run your own K-pop company and make your groups stars.",
        start_url: "/",
        display: "standalone",
        background_color: "#fff8fc",
        theme_color: "#ffb5d6",
        orientation: "any",
        // A FreeGameStore field, so the type is widened below
        min_viewport_width: 320,
        // Written out in full, since the store check reads this file as text
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      } as Record<string, unknown>,
    }),
  ],
  test: { environment: "jsdom", globals: true, setupFiles: "./src/test/setup.ts", include: ["src/App.test.tsx", "src/test/*.test.ts"] },
});
