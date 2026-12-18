import type { NextConfig } from "next";

// Turn the AI features on whenever a model key is present at build time.
const hasKey = Boolean(process.env.GEMINI_API_KEY || process.env.Gemini_API_Key_ASAP || process.env.ANTHROPIC_API_KEY);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_AI_ENABLED: process.env.NEXT_PUBLIC_AI_ENABLED || String(hasKey),
  },
  // The new design is a self-contained app served from /public.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/studio.html" },
        { source: "/studio", destination: "/studio.html" },
      ],
    };
  },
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
