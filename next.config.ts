import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site entièrement statique (dossier out/), hébergé chez OVH.
  // En-têtes de sécurité, cache et adresses propres : public/.htaccess
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
