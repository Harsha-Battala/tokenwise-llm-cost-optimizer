import type { MetadataRoute } from "next";

const SITE = "https://tokenwise-llm.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/new`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
