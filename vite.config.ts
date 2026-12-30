import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "لَمّة ألعاب",
        short_name: "لَمّة",
        description: "ألعاب تفاعل اجتماعي وجمعات للعب مع الأصدقاء بدون تسجيل دخول",
        lang: "ar",
        dir: "rtl",
        theme_color: "#fffdf7",
        background_color: "#fffdf7",
        display: "standalone",
        orientation: "portrait",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ],
  server: {
    host: "0.0.0.0",
    proxy: {
      "/game-ws": {
        target: "ws://127.0.0.1:3001",
        ws: true,
      },
    },
  },
});
