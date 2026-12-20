import type { NextConfig } from "next";

// Catatan CSP / Permissions-Policy untuk Botpress Webchat ("Nexplore"):
// Bila CSP ditambahkan nanti, izinkan domain berikut:
// - script-src, style-src, connect-src (termasuk wss://): vdk-viber-runtime-prod.bot.botpress.host
// - img-src: files.bpcontent.cloud
// - Permissions-Policy: microphone=(self) jika fitur suara/panggilan bot diaktifkan.

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
