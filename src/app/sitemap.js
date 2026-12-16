import { APP_CONFIG } from "@/config/app";

export default function sitemap() {
  return [
    {
      url: APP_CONFIG.url,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${APP_CONFIG.url}/dashboard`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
