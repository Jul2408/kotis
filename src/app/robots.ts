import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://kotis.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/cgu", "/confidentialite", "/mentions-legales", "/connexion", "/inscription"],
        disallow: ["/api/", "/auth/", "/tableau-de-bord", "/parametres", "/depots-retraits", "/transactions"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
