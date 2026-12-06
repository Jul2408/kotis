import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          {
            key: "Content-Security-Policy",
            value:
              process.env.NODE_ENV === "production"
                ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co;"
                : "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co;",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/dashboard", destination: "/tableau-de-bord", permanent: true },
      { source: "/dossier", destination: "/dossiers", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/login", destination: "/connexion", permanent: true },
      { source: "/register", destination: "/inscription", permanent: true },
      { source: "/settings", destination: "/parametres", permanent: true },
      { source: "/epargne", destination: "/epargne-groupe", permanent: false },
      { source: "/depot", destination: "/depots-retraits", permanent: false },
      { source: "/depots-retraits/simulation-ussd", destination: "/depots-retraits", permanent: true },
      { source: "/depots-retraits/validation", destination: "/transactions", permanent: true },
      { source: "/dossiers/projet-maison", destination: "/dossiers", permanent: true },
      { source: "/dossiers/projet-maison/fondations", destination: "/dossiers", permanent: true },
      { source: "/epargne-groupe/adhesion", destination: "/epargne-groupe", permanent: true },
      { source: "/epargne-groupe/deblocage", destination: "/epargne-groupe", permanent: true },
      { source: "/epargne-groupe/invitation", destination: "/epargne-groupe", permanent: true },
      { source: "/epargne-groupe/recu-sms", destination: "/epargne-groupe", permanent: true },
      { source: "/epargne-groupe/refus", destination: "/epargne-groupe", permanent: true },
      { source: "/epargne-groupe/vote", destination: "/epargne-groupe", permanent: true },
    ];
  },
};

export default nextConfig;
