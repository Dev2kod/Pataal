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
      includeAssets: ["icon.svg", "icon-maskable.svg", "icon-180.png", "icon-192.png", "icon-512.png"],
      manifest: {
        name: "Pataal — my 2027 plan",
        short_name: "Pataal",
        description: "Personal 2027 tracker: health, money and career, from the year view down to today.",
        theme_color: "#F6F3EC",
        background_color: "#F6F3EC",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml" },
          { src: "icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
        ],
      },
      // /login, /logout (middleware.ts) and /api (sync) are answered by the server, never by the cached app
      workbox: { navigateFallback: "/index.html", navigateFallbackDenylist: [/^\/login/, /^\/logout/, /^\/api\//], globPatterns: ["**/*.{js,css,html,svg,woff2}"] },
    }),
  ],
  build: { chunkSizeWarningLimit: 1200 },
});
