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
      workbox: {
        cleanupOutdatedCaches: true,
        // The Excel export library (US17) is only for the admin; load it on demand.
        globIgnores: ["**/exceljs*.js"],
        clientsClaim: true,
        skipWaiting: true,
      },
      manifest: {
        name: "ThenFrame",
        short_name: "ThenFrame",
        description: "Wedding Photography Portfolio & Gallery Management",
        theme_color: "#4b0d0b",
        background_color: "#fff9f5",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/thenframe-icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/thenframe-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/thenframe-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});
