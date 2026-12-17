import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Pataal — 2027, sky to the deepest detail",
        short_name: "Pataal",
        description: "Personal 2027 tracker: health, money and career, from the year view down to today.",
        theme_color: "#141413",
        background_color: "#141413",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
        ],
      },
      // /login and /logout are answered by the login gate (middleware.ts at the repo root), never by the cached app
      workbox: { navigateFallback: "/index.html", navigateFallbackDenylist: [/^\/login/, /^\/logout/], globPatterns: ["**/*.{js,css,html,svg,woff2}"] },
    }),
  ],
  build: { chunkSizeWarningLimit: 1200 },
});
